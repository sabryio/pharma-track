import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { InvoiceService } from "../src/application/InvoiceService";
import type { ProductReader } from "../src/application/ports";
import type { AppEvents, InvoiceSnapshot, Notice } from "../src/application/types";
import { InvoiceLine } from "../src/domain/InvoiceLine";
import type { Product } from "../src/domain/Product";
import { HomeDeliveryPricing } from "../src/domain/pricing/HomeDeliveryPricing";
import type { PricingPolicy } from "../src/domain/pricing/PricingPolicy";
import { StandardPricing } from "../src/domain/pricing/StandardPricing";
import { INVOICE_SEED, PRODUCTS } from "../src/infrastructure/seed";
import { InMemoryProductRepository } from "../src/infrastructure/InMemoryProductRepository";
import { DomainError } from "../src/shared/errors";
import { GRID_COLUMNS, GRID_WIDTH } from "../src/ui/gridColumns";
import { EventBus } from "../src/shared/EventBus";

const aspirin = PRODUCTS[0] as Product;

describe("InvoiceLine", () => {
  it("computes gross, net and profit percentage", () => {
    const line = new InvoiceLine(aspirin, 2, 1, 10);
    assert.equal(line.gross, 124.04);
    assert.ok(Math.abs(line.net - (124.04 - 1 - 12.404)) < 1e-9);
    assert.ok(Math.abs(new InvoiceLine(aspirin).profitPct - 4.76) < 0.01);
  });

  it("rejects a quantity of zero or less", () => {
    assert.throws(() => new InvoiceLine(aspirin, 0), (e: unknown) => e instanceof DomainError && e.code === "BAD_QTY");
  });
});

describe("pricing policies are substitutable", () => {
  const lines = [new InvoiceLine(aspirin, 3)];
  const policies: PricingPolicy[] = [new StandardPricing(), new HomeDeliveryPricing(15)];

  it("all return the same shape and consistent core totals", () => {
    const [standard, delivery] = policies.map((p) => p.totals(lines));
    assert.equal(standard?.count, 3);
    assert.equal(standard?.gross, delivery?.gross);
    assert.equal(standard?.delivery, 0);
    assert.equal(delivery?.delivery, 15);
  });
});

describe("InvoiceService", () => {
  function setup() {
    const bus = new EventBus<AppEvents>();
    const notices: Notice[] = [];
    let last: InvoiceSnapshot | undefined;
    bus.on("notice", (n) => notices.push(n));
    bus.on("invoice:changed", (s) => (last = s));
    const reader: ProductReader = new InMemoryProductRepository(PRODUCTS);
    const service = new InvoiceService(reader, bus, INVOICE_SEED);
    return { service, notices, snapshot: () => last };
  }

  it("adds a product and merges repeated codes into one line", async () => {
    const { service, snapshot } = setup();
    await service.addByCode("63987");
    await service.addByCode(" 63987 ");
    assert.equal(snapshot()?.lines.length, 1);
    assert.equal(snapshot()?.totals.count, 2);
  });

  it("reports an unknown code and throws NOT_FOUND", async () => {
    const { service, notices } = setup();
    await assert.rejects(service.addByCode("00000"), (e: unknown) => e instanceof DomainError && e.code === "NOT_FOUND");
    assert.equal(notices.at(-1)?.kind, "error");
  });

  it("refuses to save an empty invoice", () => {
    const { service, notices } = setup();
    service.save();
    assert.equal(notices.at(-1)?.kind, "error");
  });

  it("removes the selected line", async () => {
    const { service, snapshot } = setup();
    await service.addByCode("63987");
    service.select(0);
    service.removeSelected();
    assert.equal(snapshot()?.lines.length, 0);
  });
});

describe("grid columns", () => {
  it("are the reference screen's nineteen, in its order, at its widths", () => {
    assert.deepEqual(
      GRID_COLUMNS.map((c) => c.label),
      [
        "م.الصنف", "أسم الصنف", "الوحدة", "ن.الصلاحية", "الكمية", "س.البيع", "الرصيد",
        "حد الطلب", "قيمة ب", "قيمة ج", "خصم %", "خصم ف", "م.الربح", "التكلفة", "ضريبة",
        "ت.ربح ف", "مكان الصنف", "الشركة", "ملاحظات",
      ],
    );
    assert.equal(GRID_WIDTH, 1185);
  });

  it("print each column's audited decimals", () => {
    const line = new InvoiceLine(aspirin, 1, 0, 0);
    const cell = (id: string): string => {
      const column = GRID_COLUMNS.find((c) => c.id === id);
      assert.ok(column?.get, `no column ${id}`);
      return column.get(line);
    };
    assert.equal(cell("price"), "62.02");
    assert.equal(cell("balance"), "25.00");
    assert.equal(cell("reorder"), "2.00");
    assert.equal(cell("gross"), "62.02");
    assert.equal(cell("net"), "62.02");
    assert.equal(cell("cost"), "59.068");
    assert.equal(cell("margin"), "24.271");
    assert.equal(cell("discPct"), "0.00");
    assert.equal(cell("discVal"), ".00");
    assert.equal(cell("profit"), "4.76");
  });
});

describe("opening state", () => {
  it("comes from the seed, not from the composition root", async () => {
    const invoice = new InvoiceService(
      new InMemoryProductRepository(PRODUCTS),
      new EventBus<AppEvents>(),
      { ...INVOICE_SEED, openingLines: ["63987", "10452"] },
    );
    await invoice.openFromSeed();
    assert.deepEqual(invoice.snapshot().lines.map((l) => l.product.code), ["63987", "10452"]);
  });
});
