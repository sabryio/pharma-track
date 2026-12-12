import { findInvoiceType, type InvoiceTypeKey } from "../domain/InvoiceTypes";
import { InvoiceLine } from "../domain/InvoiceLine";
import type { EventPublisher } from "../shared/EventBus";
import { DomainError } from "../shared/errors";
import type {
  InvoiceLifecycleCommands,
  InvoiceQueries,
  InvoiceTypeCommands,
  LineCommands,
  ProductReader,
} from "./ports";
import type { AppEvents, InvoiceSeed, InvoiceSnapshot } from "./types";

interface MutableState {
  type: InvoiceTypeKey;
  lines: InvoiceLine[];
  selected: number;
}

/**
 * Use cases for one open invoice.
 * Depends on abstractions only: a ProductReader and an EventPublisher.
 */
export class InvoiceService
  implements InvoiceQueries, LineCommands, InvoiceTypeCommands, InvoiceLifecycleCommands
{
  readonly #state: MutableState = { type: "delivery", lines: [], selected: -1 };

  constructor(
    private readonly products: ProductReader,
    private readonly events: EventPublisher<AppEvents>,
    private readonly seed: InvoiceSeed,
  ) {}

  /**
   * Opens the invoice on the state the seed describes: the lines it names, in
   * order. The composition root calls this instead of hard-coding an item code,
   * so the screen opens from data.
   */
  async openFromSeed(): Promise<void> {
    for (const code of this.seed.openingLines ?? []) await this.addByCode(code);
  }

  snapshot(): InvoiceSnapshot {
    const { type, lines, selected } = this.#state;
    return Object.freeze({
      type,
      customer: this.seed.customer,
      addresses: this.seed.addresses,
      lines: [...lines],
      selected,
      totals: findInvoiceType(type).pricing().totals(lines),
    });
  }

  async addByCode(code: string): Promise<void> {
    const clean = code.trim();
    if (clean === "") return;

    const product = await this.products.findByCode(clean);
    if (!product) {
      this.notify(`الصنف غير موجود: ${clean}`, "error");
      throw new DomainError(`Product not found: ${clean}`, "NOT_FOUND");
    }

    const index = this.#state.lines.findIndex((l) => l.product.code === product.code);
    const existing = this.#state.lines[index];
    if (existing) this.#state.lines[index] = existing.withQty(existing.qty + 1);
    else this.#state.lines.push(new InvoiceLine(product, 1));
    this.changed();
  }

  setQty(index: number, qty: number): void {
    const line = this.#state.lines[index];
    if (!line) return;
    try {
      this.#state.lines[index] = line.withQty(qty);
    } catch (error) {
      if (!(error instanceof DomainError)) throw error;
      this.notify(error.message, "error");
    }
    this.changed();
  }

  select(index: number): void {
    this.#state.selected = index;
    this.changed();
  }

  removeSelected(): void {
    const { selected, lines } = this.#state;
    if (!lines[selected]) {
      this.notify("اختر صنفا لحذفه", "error");
      return;
    }
    lines.splice(selected, 1);
    this.#state.selected = -1;
    this.changed();
  }

  setType(key: InvoiceTypeKey): void {
    findInvoiceType(key); // throws on an unknown key
    this.#state.type = key;
    this.changed();
  }

  reset(): void {
    this.#state.lines = [];
    this.#state.selected = -1;
    this.changed();
    this.notify("فاتورة جديدة", "info");
  }

  save(): void {
    if (this.#state.lines.length === 0) {
      this.notify("لا يمكن حفظ فاتورة بدون أصناف", "error");
      return;
    }
    this.notify("تم حفظ الفاتورة", "info");
  }

  private changed(): void {
    this.events.emit("invoice:changed", this.snapshot());
  }

  private notify(text: string, kind: "info" | "error"): void {
    this.events.emit("notice", { text, kind });
  }
}
