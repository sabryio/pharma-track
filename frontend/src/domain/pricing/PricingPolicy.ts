import type { InvoiceLine } from "../InvoiceLine";

export interface Totals {
  readonly count: number;
  readonly gross: number;
  readonly net: number;
  readonly discountValue: number;
  readonly discountPct: number;
  readonly delivery: number;
  readonly tax: number;
}

/**
 * Contract for turning lines into totals.
 * Every implementation must be pure and must return net <= gross when no fee applies,
 * so callers can swap policies without checking which one they have (Liskov).
 */
export interface PricingPolicy {
  totals(lines: readonly InvoiceLine[]): Totals;
}
