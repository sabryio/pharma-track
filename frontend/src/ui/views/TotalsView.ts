import type { InvoiceSnapshot } from "../../application/types";
import type { Totals } from "../../domain/pricing/PricingPolicy";
import { h } from "../../shared/dom";
import { fmt } from "../../shared/format";
import { ReactiveView } from "../View";

interface TotalsColumn {
  readonly label: string;
  readonly cls: string;
  readonly text: (totals: Totals) => string;
}

/** Columns are data, right to left. */
const COLUMNS: readonly TotalsColumn[] = [
  { label: "العدد", cls: "count", text: (t) => String(t.count) },
  { label: "الإجمالي", cls: "blue", text: (t) => fmt(t.gross) },
  { label: "بعد الخصم", cls: "red", text: (t) => fmt(t.net) },
  { label: "خصم ق", cls: "", text: (t) => String(Math.round(t.discountValue)) },
  { label: "خصم %", cls: "", text: (t) => String(Math.round(t.discountPct)) },
  { label: "م.التو..", cls: "", text: (t) => fmt(t.delivery) },
  { label: "ملاحظات", cls: "notes", text: () => "" },
  { label: "الضريبة", cls: "blue", text: (t) => String(Math.round(t.tax)) },
];

export class TotalsView extends ReactiveView {
  private cells: HTMLElement[] = [];

  protected build(): HTMLElement {
    this.cells = COLUMNS.map((c) => h("td", { class: c.cls }));
    return h("div", { class: "totals" },
      h("table", null,
        h("thead", null, h("tr", null, ...COLUMNS.map((c) => h("th", { text: c.label })))),
        h("tbody", null, h("tr", null, ...this.cells))));
  }

  update({ totals }: InvoiceSnapshot): void {
    COLUMNS.forEach((column, i) => {
      const cell = this.cells[i];
      if (cell) cell.textContent = column.text(totals);
    });
  }
}
