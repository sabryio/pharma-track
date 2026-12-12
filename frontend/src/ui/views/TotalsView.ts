import type { InvoiceSnapshot } from "../../application/types";
import type { Totals } from "../../domain/pricing/PricingPolicy";
import { h } from "../../shared/dom";
import { fmt } from "../../shared/format";
import { ReactiveView } from "../View";

interface TotalsColumn {
  readonly label: string;
  /** Column width in px, measured off the reference strip's own separators. */
  readonly width: number;
  readonly cls: string;
  readonly text: (totals: Totals) => string;
}

/** Columns are data, right to left. */
const COLUMNS: readonly TotalsColumn[] = [
  { label: "العدد", width: 36, cls: "count", text: (t) => String(t.count) },
  { label: "الإجمالي", width: 47, cls: "blue", text: (t) => fmt(t.gross) },
  { label: "بعد الخصم", width: 53, cls: "red", text: (t) => fmt(t.net) },
  { label: "خصم ق", width: 43, cls: "", text: (t) => fmt(t.discountValue) },
  { label: "خصم %", width: 44, cls: "", text: (t) => String(Math.round(t.discountPct)) },
  { label: "م.التو..", width: 47, cls: "", text: (t) => fmt(t.delivery) },
  { label: "ملاحظات", width: 200, cls: "notes", text: () => "" },
  { label: "الضريبة", width: 47, cls: "blue", text: (t) => String(Math.round(t.tax)) },
  { label: "", width: 17, cls: "arrow", text: () => "◄" },
];

export class TotalsView extends ReactiveView {
  private cells: HTMLElement[] = [];

  protected build(): HTMLElement {
    this.cells = COLUMNS.map((c) => h("td", { class: c.cls }));
    return h("div", { class: "totals" },
      h("table", null,
        h("colgroup", null, ...COLUMNS.map((c) => h("col", { style: `width:${c.width}px` }))),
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
