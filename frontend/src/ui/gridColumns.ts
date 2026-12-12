import type { InvoiceLine } from "../domain/InvoiceLine";
import { fmt, fmtShort } from "../shared/format";

export interface GridColumn {
  readonly id: string;
  readonly label: string;
  readonly width: number;
  /** css classes: n = number (ltr, right aligned), t = text (ltr), c = centred, b = bold, green/blue = colour */
  readonly cls: string;
  /** Text shown for a line. Omitted for the editable quantity column. */
  readonly get?: (line: InvoiceLine) => string;
  readonly editableQty?: true;
  /** Shown in the blue "new line" row. Defaults to 0 for number columns. */
  readonly draftText?: string;
}

/**
 * Columns are data: adding one never touches the grid view (Open/Closed).
 * Order is right to left. Widths and labels are the reference screen's own,
 * read off its header separators and header ink: 1185px from the first
 * separator (x81) to the last (x1266), in these widths.
 */
export const GRID_COLUMNS: readonly GridColumn[] = [
  { id: "code", label: "م.الصنف", width: 88, cls: "c", get: (l) => l.product.code },
  { id: "name", label: "أسم الصنف", width: 128, cls: "t b", get: (l) => l.product.name },
  { id: "unit", label: "الوحدة", width: 46, cls: "c", get: (l) => l.product.unit },
  { id: "expiry", label: "ن.الصلاحية", width: 58, cls: "c", get: (l) => l.product.expiry, draftText: "" },
  { id: "qty", label: "الكمية", width: 32, cls: "n", editableQty: true },
  { id: "price", label: "س.البيع", width: 39, cls: "n b green", get: (l) => fmt(l.product.price) },
  { id: "balance", label: "الرصيد", width: 40, cls: "n", get: (l) => fmt(l.product.balance) },
  { id: "reorder", label: "حد الطلب", width: 40, cls: "n", get: (l) => fmt(l.product.reorderLevel) },
  { id: "gross", label: "قيمة ب", width: 47, cls: "n blue", get: (l) => fmt(l.gross) },
  { id: "net", label: "قيمة ج", width: 47, cls: "n blue", get: (l) => fmt(l.net) },
  { id: "discPct", label: "خصم %", width: 38, cls: "n", get: (l) => fmt(l.discountPct) },
  { id: "discVal", label: "خصم ف", width: 36, cls: "n", get: (l) => fmtShort(l.discountValue) },
  { id: "margin", label: "م.الربح", width: 44, cls: "n", get: (l) => fmt(l.product.netMargin, 3) },
  { id: "cost", label: "التكلفة", width: 45, cls: "n", get: (l) => fmt(l.product.cost, 3) },
  { id: "tax", label: "ضريبة", width: 46, cls: "n", get: (l) => fmt(l.product.tax) },
  { id: "profit", label: "ت.ربح ف", width: 38, cls: "n", get: (l) => fmt(l.profitPct), draftText: "" },
  { id: "location", label: "مكان الصنف", width: 192, cls: "c", get: (l) => l.product.location },
  { id: "company", label: "الشركة", width: 55, cls: "c", get: (l) => l.product.company },
  { id: "notes", label: "ملاحظات", width: 126, cls: "", get: () => "" },
];

/** The width the table occupies: the reference's grid spans exactly this. */
export const GRID_WIDTH = GRID_COLUMNS.reduce((sum, column) => sum + column.width, 0);
