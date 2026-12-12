import type { InvoiceSnapshot } from "../application/types";

/**
 * Every view can be mounted. Only views that follow the invoice implement `update`,
 * so a static view is never forced to carry a method it does not use (ISP),
 * and any ReactiveView can stand in for another (LSP).
 */
export abstract class View {
  protected root!: HTMLElement;

  protected abstract build(): HTMLElement;

  mount(parent: HTMLElement): this {
    this.root = this.build();
    parent.append(this.root);
    return this;
  }
}

export abstract class ReactiveView extends View {
  abstract update(snapshot: InvoiceSnapshot): void;
}
