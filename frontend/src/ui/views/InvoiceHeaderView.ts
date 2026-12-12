import type { InvoiceTypeCommands } from "../../application/ports";
import type { InvoiceSnapshot } from "../../application/types";
import type { AppConfig } from "../../config/app.config";
import { INVOICE_TYPES } from "../../domain/InvoiceTypes";
import { h } from "../../shared/dom";
import { fmt } from "../../shared/format";
import { ReactiveView } from "../View";

export class InvoiceHeaderView extends ReactiveView {
  private customerName!: HTMLElement;
  private balance!: HTMLElement;
  private typesBox!: HTMLElement;

  constructor(
    private readonly config: Pick<AppConfig, "store">,
    private readonly commands: InvoiceTypeCommands,
  ) {
    super();
  }

  protected build(): HTMLElement {
    const { store } = this.config;
    this.customerName = h("span", { class: "val soft" });
    this.balance = h("span", { class: "val num", text: "0.00" });
    this.typesBox = h("div", { class: "types", role: "radiogroup", "aria-label": "نوع الفاتورة" });

    return h("section", { class: "header" },
      h("div", { class: "group" },
        h("div", { class: "grp-title", text: "بيانات الفاتورة" }),
        h("div", { class: "row" },
          h("label", { text: "المخزن" }),
          h("span", { class: "val", text: String(store.id) }),
          h("span", { class: "val soft", text: store.name }),
          h("label", { text: "العميل" }),
          h("span", { class: "val", text: "1" }),
          this.customerName,
          h("button", { class: "btn", type: "button", "aria-label": "اختيار العميل", text: "...." }),
          h("label", { text: "الرصيد الحالي للعميل" }),
          this.balance),
        h("div", { class: "row types-row" },
          h("span", { class: "grp-title", text: "نوع الفاتورة" }),
          this.typesBox)),
      h("div", { class: "row", style: "margin-top:18px" },
        h("span", { class: "sel" }, h("span", { text: "أوراو" }), h("span", { text: "⌄" })),
        h("button", { class: "btn", type: "button", "aria-label": "المزيد", text: "...." })));
  }

  update(snapshot: InvoiceSnapshot): void {
    this.customerName.textContent = snapshot.customer.name;
    this.balance.textContent = fmt(snapshot.customer.balance);
    this.typesBox.replaceChildren(
      ...INVOICE_TYPES.map((type) => {
        const input = h("input", {
          type: "radio",
          name: "invoice-type",
          value: type.key,
          onChange: () => this.commands.setType(type.key),
        });
        input.checked = type.key === snapshot.type;
        return h("label", { class: input.checked ? "type-opt on" : "type-opt" }, input, type.label);
      }),
    );
  }
}
