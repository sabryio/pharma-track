import type { PricingPolicy } from "./pricing/PricingPolicy";
import { HomeDeliveryPricing } from "./pricing/HomeDeliveryPricing";
import { StandardPricing } from "./pricing/StandardPricing";

export type InvoiceTypeKey = "cash" | "credit" | "visa" | "delivery";

export interface InvoiceTypeDefinition {
  readonly key: InvoiceTypeKey;
  readonly label: string;
  readonly pricing: () => PricingPolicy;
}

/**
 * Registry of invoice types. A new type is one more entry here:
 * no existing class or view changes (Open/Closed).
 */
export const INVOICE_TYPES: readonly InvoiceTypeDefinition[] = [
  { key: "cash", label: "كاش", pricing: () => new StandardPricing() },
  { key: "credit", label: "آجل", pricing: () => new StandardPricing() },
  { key: "visa", label: "فيزا", pricing: () => new StandardPricing() },
  { key: "delivery", label: "توصيل منزلي", pricing: () => new HomeDeliveryPricing(0) },
];

export function findInvoiceType(key: InvoiceTypeKey): InvoiceTypeDefinition {
  const found = INVOICE_TYPES.find((t) => t.key === key);
  if (!found) throw new Error(`Unknown invoice type: ${key}`);
  return found;
}
