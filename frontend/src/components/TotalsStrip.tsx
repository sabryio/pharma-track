/** The invoice totals strip under the header. */

import type { SaleState } from "../rpc/contract";
import { money } from "../format";

interface TotalsColumn {
  key: string;
  label: string;
  width: number;
}

/** Column set and widths as measured off the reference. */
const COLUMNS: TotalsColumn[] = [
  { key: "arrow", label: "", width: 14 },
  { key: "count", label: "العدد", width: 34 },
  { key: "gross", label: "الإجمالي", width: 56 },
  { key: "after", label: "بعد الخصم", width: 66 },
  { key: "discount_percent", label: "خصم %", width: 40 },
  { key: "discount_amount", label: "خصم ق", width: 44 },
  { key: "rate", label: "م.النو...", width: 56 },
  { key: "notes", label: "ملاحظات", width: 190 },
  { key: "tax", label: "الضريبة", width: 56 },
];

export function TotalsStrip({ sale }: { sale: SaleState }) {
  const { totals } = sale;
  const cells: Record<string, string> = {
    arrow: "◀",
    count: String(totals.count),
    gross: money(totals.gross),
    after: money(totals.net),
    discount_percent: String(totals.discount_percent),
    discount_amount: String(totals.discount_amount),
    rate: money(sale.tax),
    notes: sale.notes,
    tax: String(totals.tax),
  };

  return (
    <div className="totals">
      <table className="totals__table">
        <colgroup>
          {COLUMNS.map((column) => (
            <col key={column.key} style={{ width: column.width }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {COLUMNS.map((column) => (
              <th key={column.key}>{column.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            {COLUMNS.map((column) => {
              const modifier =
                column.key === "count"
                  ? " totals__count"
                  : column.key === "after"
                    ? " totals__after"
                    : column.key === "arrow"
                      ? " totals__arrow"
                      : "";
              return (
                <td key={column.key} className={`totals__cell${modifier}`}>
                  {cells[column.key] ?? ""}
                </td>
              );
            })}
          </tr>
        </tbody>
      </table>
      <div className="totals__address" />
    </div>
  );
}
