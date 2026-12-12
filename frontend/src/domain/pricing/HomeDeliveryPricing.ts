import type { InvoiceLine } from "../InvoiceLine";
import type { Totals } from "./PricingPolicy";
import { StandardPricing } from "./StandardPricing";

/** Standard totals plus a delivery fee shown in the "م.التو.." column. */
export class HomeDeliveryPricing extends StandardPricing {
  constructor(private readonly fee: number = 0) {
    super();
  }

  override totals(lines: readonly InvoiceLine[]): Totals {
    return { ...super.totals(lines), delivery: this.fee };
  }
}
