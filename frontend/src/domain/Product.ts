export interface Product {
  readonly code: string;
  readonly name: string;
  readonly unit: string;
  readonly expiry: string;
  readonly price: number;
  readonly cost: number;
  readonly balance: number;
  readonly reorderLevel: number;
  readonly tax: number;
  readonly netMargin: number;
  readonly location: string;
  readonly company: string;
}
