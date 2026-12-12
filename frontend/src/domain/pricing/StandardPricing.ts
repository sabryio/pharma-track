import type { InvoiceLine } from "../InvoiceLine";
import type { PricingPolicy, Totals } from "./PricingPolicy";

export class StandardPricing implements PricingPolicy {
  totals(lines: readonly InvoiceLine[]): Totals {
    const sum = (pick: (line: InvoiceLine) => number): number =>
      lines.reduce((acc, line) => acc + pick(line), 0);

    const gross = sum((l) => l.gross);
    const net = sum((l) => l.net);

    return {
      count: sum((l) => l.qty),
      gross,
      net,
      discountValue: sum((l) => l.discountValue),
      discountPct: gross === 0 ? 0 : ((gross - net) / gross) * 100,
      delivery: 0,
      tax: sum((l) => l.product.tax * l.qty),
    };
  }
}
