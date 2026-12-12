/**
 * Cell formatting for the item grid.
 *
 * The grid shows what the pharmacy's own screen shows: money to the column's
 * decimal count, integers bare, text as it is. Nothing is localised with
 * Intl: the reference uses plain Latin digits with a dot separator.
 */

import type { GridColumn, SaleLine } from "./rpc/contract";

/** One row's cell values, keyed by column key. */
export type CellValues = Record<string, string | number>;

/** Flattens a line into the values the grid's columns read. */
export function lineValues(line: SaleLine): CellValues {
  return {
    code: line.code,
    name: line.name,
    unit: line.unit,
    batch_expiry: line.batch_expiry,
    quantity: line.quantity,
    price: line.price,
    stock: line.stock,
    order_limit: line.order_limit,
    value_a: line.value_a,
    value_b: line.value_b,
    value_c: line.value_c,
    discount_a: line.discount_a,
    discount_b: line.discount_b,
    discount_c: line.discount_c,
    discount_percent: line.discount_percent,
    profit_margin: line.profit_margin,
    cost: line.cost,
    tax_rate: line.tax_rate,
    tax_date: line.tax_date,
    place: line.place,
    company: line.company,
    notes: line.notes,
  };
}

/** The value a blank row shows for a column: zeros for numbers, nothing else. */
export function blankValue(column: GridColumn): string {
  if (column.kind === "text" || column.kind === "date") return "";
  if (column.kind === "int") return "0";
  return (0).toFixed(column.decimals);
}

/** Formats one cell value the way its column asks for. */
export function formatCell(column: GridColumn, value: string | number | undefined): string {
  if (value === undefined || value === null) return blankValue(column);
  if (typeof value === "string") return value;
  if (column.kind === "int") {
    return Number.isInteger(value) ? String(value) : value.toFixed(column.decimals);
  }
  if (column.kind === "text" || column.kind === "date") return String(value);
  return value.toFixed(column.decimals);
}

/** Formats a money amount with a fixed two decimals, for the totals strip. */
export function money(value: number): string {
  return value.toFixed(2);
}
