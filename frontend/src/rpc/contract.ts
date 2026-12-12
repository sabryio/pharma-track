/**
 * oRPC contract — mirrors pharma_track.models key for key.
 *
 * Procedure names are snake_case and match the pywebview.api methods 1:1
 * (orpc.screen_config() -> window.pywebview.api.screen_config()), so the link
 * resolves them by the last path segment alone. Outputs use the Python models'
 * model_dump() keys.
 */

import { asyncIteratorObject, oc } from "@orpc/contract";
import { z } from "zod";

// ─── Shared shapes ────────────────────────────────────────────────────────────

const Tone = z.enum(["plain", "alert", "ok"]);
const Align = z.enum(["start", "center", "end"]);
const ColumnKind = z.enum(["text", "int", "money", "percent", "date"]);
const InvoiceType = z.enum(["cash", "credit", "visa", "home_delivery"]);
const MatchKind = z.enum(["none", "code", "barcode", "name"]);

export const MenuModuleSchema = z.object({
  id: z.string(),
  label: z.string(),
});

export const ToolbarActionSchema = z.object({
  id: z.string(),
  label: z.string(),
  icon: z.string(),
  shortcut: z.string(),
  group: z.number().int(),
  implemented: z.boolean(),
});

export const GridColumnSchema = z.object({
  key: z.string(),
  label: z.string(),
  width: z.number().int(),
  align: Align,
  kind: ColumnKind,
  editable: z.boolean(),
  decimals: z.number().int(),
  tone: z.enum(["plain", "price", "alert"]),
});

export const InvoiceTypeOptionSchema = z.object({
  value: InvoiceType,
  label: z.string(),
});

export const TickerSegmentSchema = z.object({
  text: z.string(),
  tone: Tone,
});

export const AddressRowSchema = z.object({
  address: z.string(),
  receiver: z.string(),
  phone: z.string(),
});

export const SessionInfoSchema = z.object({
  user_code: z.string(),
  user_name: z.string(),
  cashier: z.string(),
  terminal: z.string(),
  branch_note: z.string(),
  clock: z.string(),
  b2b_line: z.string(),
  session_note: z.string(),
  hotline: z.string(),
  offers_line: z.string(),
});

export const ScreenConfigSchema = z.object({
  title: z.string(),
  window_title: z.string(),
  modules: z.array(MenuModuleSchema),
  toolbar: z.array(ToolbarActionSchema),
  columns: z.array(GridColumnSchema),
  invoice_types: z.array(InvoiceTypeOptionSchema),
  warehouse: z.string(),
  pharmacy: z.string(),
  pharmacy_stock: z.number(),
  customer_code: z.string(),
  customer_name: z.string(),
  customer_balance: z.number(),
  delegate: z.string(),
  price_list: z.string(),
  price_lists: z.array(z.string()),
  addresses: z.array(AddressRowSchema),
  ticker: z.array(TickerSegmentSchema),
  session: SessionInfoSchema,
  stock_line: z.string(),
});

export const BatchSchema = z.object({
  batch_no: z.string(),
  expiry: z.string(),
  quantity: z.number().int(),
  price: z.number(),
});

export const ItemHitSchema = z.object({
  code: z.string(),
  barcode: z.string(),
  name: z.string(),
  arabic_name: z.string(),
  unit: z.string(),
  company: z.string(),
  place: z.string(),
  price: z.number(),
  cost: z.number(),
  tax_rate: z.number(),
  stock: z.number().int(),
  order_limit: z.number(),
  tier_price_a: z.number(),
  tier_price_b: z.number(),
  tier_price_c: z.number(),
  batches: z.array(BatchSchema),
});

export const SearchResultSchema = z.object({
  query: z.string(),
  matched_on: MatchKind,
  items: z.array(ItemHitSchema),
});

export const SaleLineSchema = z.object({
  line_no: z.number().int(),
  code: z.string(),
  name: z.string(),
  unit: z.string(),
  batch_expiry: z.string(),
  quantity: z.number(),
  price: z.number(),
  stock: z.number().int(),
  order_limit: z.number(),
  value_a: z.number(),
  value_b: z.number(),
  value_c: z.number(),
  discount_a: z.number(),
  discount_b: z.number(),
  discount_c: z.number(),
  discount_percent: z.number(),
  profit_margin: z.number(),
  cost: z.number(),
  tax_rate: z.number(),
  tax_date: z.string(),
  place: z.string(),
  company: z.string(),
  notes: z.string(),
  line_total: z.number(),
});

export const SaleTotalsSchema = z.object({
  count: z.number().int(),
  gross: z.number(),
  discount_percent: z.number(),
  discount_amount: z.number(),
  net: z.number(),
  tax: z.number(),
  payable: z.number(),
});

export const SaleStateSchema = z.object({
  invoice_no: z.string(),
  customer_code: z.string(),
  customer_name: z.string(),
  customer_balance: z.number(),
  delegate: z.string(),
  invoice_type: InvoiceType,
  date: z.string(),
  notes: z.string(),
  tax: z.number(),
  lines: z.array(SaleLineSchema),
  totals: SaleTotalsSchema,
  stock_line: z.string(),
  message: z.string(),
});

export const AddItemResultSchema = z.object({
  sale: SaleStateSchema,
  message: z.string(),
});

export const CompletedSaleSchema = z.object({
  invoice_no: z.string(),
  total: z.number(),
  line_count: z.number().int(),
  saved_at: z.string(),
  next_invoice_no: z.string(),
});

export const ActionResultSchema = z.object({
  action_id: z.string(),
  implemented: z.boolean(),
  message: z.string(),
});

// ─── Procedures ──────────────────────────────────────────────────────────────

/** Static definition of the screen: labels, columns, shortcuts, fixed strings. */
const screen_config = oc.output(ScreenConfigSchema);

/** The invoice as it stands. */
const sale_state = oc.output(SaleStateSchema);

/** Catalogue search by name, item code or barcode. */
const search_items = oc
  .input(z.object({ query: z.string() }))
  .output(SearchResultSchema);

/** Add one line by item code or barcode. */
const add_item = oc
  .input(z.object({ code: z.string(), quantity: z.number() }))
  .output(AddItemResultSchema);

/** Remove one line. */
const remove_line = oc
  .input(z.object({ line_no: z.number().int() }))
  .output(SaleStateSchema);

/** Set one editable cell of one line. */
const set_line = oc
  .input(z.object({ line_no: z.number().int(), field: z.string(), value: z.string() }))
  .output(SaleStateSchema);

/** Switch the invoice's payment kind. */
const set_invoice_type = oc
  .input(z.object({ invoice_type: InvoiceType }))
  .output(SaleStateSchema);

/** Set the invoice note. */
const set_notes = oc.input(z.object({ notes: z.string() })).output(SaleStateSchema);

/** Start a new invoice. */
const new_invoice = oc.output(SaleStateSchema);

/** Save the invoice and start the next one. */
const complete_sale = oc.output(CompletedSaleSchema);

/** Fire a toolbar action by id, so an F-key and a click share one path. */
const invoke_action = oc
  .input(z.object({ action_id: z.string() }))
  .output(ActionResultSchema);

/** The invoice on every change. Python answers with a subscription
 * descriptor; the link turns it into an AsyncIterator<SaleState>. */
const watch_sale = oc.output(asyncIteratorObject(SaleStateSchema));

// ─── Contract ────────────────────────────────────────────────────────────────

export const contract = {
  screen_config,
  sale_state,
  search_items,
  add_item,
  remove_line,
  set_line,
  set_invoice_type,
  set_notes,
  new_invoice,
  complete_sale,
  invoke_action,
  watch_sale,
};

export type ScreenConfig = z.infer<typeof ScreenConfigSchema>;
export type ToolbarAction = z.infer<typeof ToolbarActionSchema>;
export type GridColumn = z.infer<typeof GridColumnSchema>;
export type InvoiceTypeValue = z.infer<typeof InvoiceType>;
export type SaleLine = z.infer<typeof SaleLineSchema>;
export type SaleState = z.infer<typeof SaleStateSchema>;
export type SaleTotals = z.infer<typeof SaleTotalsSchema>;
export type ItemHit = z.infer<typeof ItemHitSchema>;
export type AddressRow = z.infer<typeof AddressRowSchema>;
export type SessionInfo = z.infer<typeof SessionInfoSchema>;
export type CompletedSale = z.infer<typeof CompletedSaleSchema>;
export type ActionResult = z.infer<typeof ActionResultSchema>;
