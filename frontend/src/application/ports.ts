import type { InvoiceTypeKey } from "../domain/InvoiceTypes";
import type { Product } from "../domain/Product";
import type { InvoiceSnapshot } from "./types";

/** Outbound port: where products come from (memory, HTTP, SQL...). */
export interface ProductReader {
  findByCode(code: string): Promise<Product | null>;
}

/** Outbound port: the time source. */
export interface Clock {
  now(): Date;
}

/** Inbound port, read side. Totals, header and address views only need this. */
export interface InvoiceQueries {
  snapshot(): InvoiceSnapshot;
}

/** Inbound port, write side. Split per use so a view asks for exactly what it calls. */
export interface LineCommands {
  addByCode(code: string): Promise<void>;
  setQty(index: number, qty: number): void;
  select(index: number): void;
  removeSelected(): void;
}

export interface InvoiceTypeCommands {
  setType(key: InvoiceTypeKey): void;
}

export interface InvoiceLifecycleCommands {
  reset(): void;
  save(): void;
}
