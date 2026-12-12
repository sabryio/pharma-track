import { DomainError } from "../shared/errors";
import type { Product } from "./Product";

/** One product on the invoice. Immutable: changing the quantity returns a new line. */
export class InvoiceLine {
  constructor(
    readonly product: Product,
    readonly qty: number = 1,
    readonly discountValue: number = 0,
    readonly discountPct: number = 0,
  ) {
    if (!Number.isFinite(qty) || qty <= 0) {
      throw new DomainError("الكمية يجب أن تكون أكبر من صفر", "BAD_QTY");
    }
  }

  /** Value before discount. */
  get gross(): number {
    return this.qty * this.product.price;
  }

  /** Value after discount. */
  get net(): number {
    return this.gross - this.discountValue - (this.gross * this.discountPct) / 100;
  }

  get profitPct(): number {
    const { price, cost } = this.product;
    return price === 0 ? 0 : ((price - cost) / price) * 100;
  }

  withQty(qty: number): InvoiceLine {
    return new InvoiceLine(this.product, qty, this.discountValue, this.discountPct);
  }
}
