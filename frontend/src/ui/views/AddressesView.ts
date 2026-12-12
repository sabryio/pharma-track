import type { InvoiceSnapshot } from "../../application/types";
import { h } from "../../shared/dom";
import { ReactiveView } from "../View";

export class AddressesView extends ReactiveView {
  private body!: HTMLElement;

  protected build(): HTMLElement {
    this.body = h("tbody");
    return h("div", { class: "addr-wrap" },
      h("div", { class: "cap", text: "العناوين" }),
      h("div", { class: "addr" },
        h("table", null,
          h("thead", null, h("tr", null,
            h("th", { text: "المستلم" }), h("th", { text: "التليفون" }), h("th", { text: "العنوان" }))),
          this.body)));
  }

  update(snapshot: InvoiceSnapshot): void {
    this.body.replaceChildren(
      ...snapshot.addresses.map((a, i) =>
        h("tr", { class: i === 0 ? "sel" : "" },
          h("td", { text: a.recipient }),
          h("td", { class: "ltr", text: a.phone }),
          h("td", { text: a.address }))),
    );
  }
}
