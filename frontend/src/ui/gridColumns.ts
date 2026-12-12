import type { InvoiceLine } from "../domain/InvoiceLine";
import { fmt, fmtShort } from "../shared/format";

export interface GridColumn {
  readonly id: string;
  readonly label: string;
  readonly width: number;
  /** css classes: n = number, t = text (ltr), b = bold, green/blue = colour */
  readonly cls: string;
  /** Text shown for a line. Omitted for the editable quantity column. */
  readonly get?: (line: InvoiceLine) => string;
  readonly editableQty?: true;
  /** Shown in the blue "new line" row. Defaults to 0 for number columns. */
  readonly draftText?: string;
}

/** Columns are data: adding one never touches the grid view (Open/Closed). Order is right to left. */
export const GRID_COLUMNS: readonly GridColumn[] = [
  { id: "code", label: "ك.الصنف", width: 130, cls: "t", get: (l) => l.product.code },
  { id: "name", label: "أسم الصنف", width: 190, cls: "t b", get: (l) => l.product.name },
  { id: "unit", label: "الوحدة", width: 70, cls: "c", get: (l) => l.product.unit },
  { id: "expiry", label: "ت.الصلاحية", width: 88, cls: "n", get: (l) => l.product.expiry, draftText: "" },
  { id: "qty", label: "الكمية", width: 48, cls: "n", editableQty: true },
  { id: "price", label: "س.البيع", width: 58, cls: "n green", get: (l) => fmt(l.product.price) },
  { id: "balance", label: "الرصيد", width: 56, cls: "n b", get: (l) => fmt(l.product.balance) },
  { id: "reorder", label: "حد الطلب", width: 58, cls: "n b", get: (l) => fmt(l.product.reorderLevel) },
  { id: "gross", label: "قيمة ق خ", width: 70, cls: "n blue", get: (l) => fmt(l.gross) },
  { id: "net", label: "قيمة ب خ", width: 70, cls: "n blue", get: (l) => fmt(l.net) },
  { id: "discPct", label: "خصم %", width: 56, cls: "n", get: (l) => fmt(l.discountPct) },
  { id: "discVal", label: "خصم ق", width: 56, cls: "n", get: (l) => fmtShort(l.discountValue) },
  { id: "margin", label: "م.ن.الربح", width: 70, cls: "n b", get: (l) => fmt(l.product.netMargin, 3) },
  { id: "cost", label: "التكلفة", width: 68, cls: "n", get: (l) => fmt(l.product.cost, 3) },
  { id: "tax", label: "ضريبة", width: 66, cls: "n", get: (l) => String(l.product.tax) },
  { id: "profit", label: "ن.ربح ف", width: 56, cls: "n b", get: (l) => fmt(l.profitPct), draftText: "" },
  { id: "location", label: "مكان الصنف", width: 288, cls: "", get: (l) => l.product.location },
  { id: "company", label: "الشركة", width: 82, cls: "", get: (l) => l.product.company },
  { id: "notes", label: "ملاحظات", width: 190, cls: "", get: () => "" },
];
