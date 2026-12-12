import type { ProductReader } from "../application/ports";
import type { Product } from "../domain/Product";

/** Swap for an HTTP or SQL adapter by implementing the same ProductReader. */
export class InMemoryProductRepository implements ProductReader {
  readonly #byCode: ReadonlyMap<string, Product>;

  constructor(products: readonly Product[]) {
    this.#byCode = new Map(products.map((p) => [p.code, p]));
  }

  async findByCode(code: string): Promise<Product | null> {
    return this.#byCode.get(code) ?? null;
  }
}
