import type { InvoiceLine } from "../domain/InvoiceLine";
import type { InvoiceTypeKey } from "../domain/InvoiceTypes";
import type { Totals } from "../domain/pricing/PricingPolicy";

export interface Customer {
  readonly id: number;
  readonly name: string;
  readonly balance: number;
}

export interface Address {
  readonly recipient: string;
  readonly phone: string;
  readonly address: string;
}

export interface InvoiceSeed {
  readonly customer: Customer;
  readonly addresses: readonly Address[];
  /** Item codes the invoice opens with, in order. */
  readonly openingLines?: readonly string[];
}

/** Read-only picture of the invoice at one moment. Views never touch the live state. */
export interface InvoiceSnapshot {
  readonly type: InvoiceTypeKey;
  readonly customer: Customer;
  readonly addresses: readonly Address[];
  readonly lines: readonly InvoiceLine[];
  readonly selected: number;
  readonly totals: Totals;
}

export interface Notice {
  readonly text: string;
  readonly kind: "info" | "error";
}

export interface AppEvents {
  "invoice:changed": InvoiceSnapshot;
  notice: Notice;
}
