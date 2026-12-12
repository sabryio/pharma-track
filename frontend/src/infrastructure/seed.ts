import type { InvoiceSeed } from "../application/types";
import type { Product } from "../domain/Product";

/** Example data. Replace with your real catalogue through a ProductReader adapter. */
export const PRODUCTS: readonly Product[] = [
  { code: "63987", name: "ASPIRIN PROTECT 100 MG 30 TAB", unit: "علبة", expiry: "08/2028", price: 62.02, cost: 59.068, balance: 25, reorderLevel: 2, tax: 0, netMargin: 24.271, location: "بان", company: "باير" },
  { code: "10452", name: "PANADOL EXTRA 24 TAB", unit: "علبة", expiry: "03/2028", price: 36.0, cost: 31.5, balance: 40, reorderLevel: 6, tax: 0, netMargin: 18.5, location: "رف 2", company: "جلاكسو" },
  { code: "20871", name: "AUGMENTIN 1 GM 14 TAB", unit: "علبة", expiry: "11/2027", price: 163.0, cost: 142.3, balance: 8, reorderLevel: 3, tax: 0, netMargin: 55.2, location: "ثلاجة", company: "جلاكسو" },
];

export const INVOICE_SEED: InvoiceSeed = {
  customer: { id: 1, name: "د صبري", balance: 0 },
  addresses: [{ recipient: "د صبري", phone: "01030320366", address: "المدير" }],
  /** Lines the invoice opens with, by item code. The screen opens on a sale in
   *  progress, not on an empty form, so the opening state belongs here with the
   *  rest of the data rather than in the composition root. */
  openingLines: ["63987"],
};
