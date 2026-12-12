import { h } from "../../shared/dom";
import { View } from "../View";

export class MenuBarView extends View {
  constructor(private readonly items: readonly string[]) {
    super();
  }

  protected build(): HTMLElement {
    return h("div", { class: "menubar", role: "menubar" },
      ...this.items.map((label) => h("span", { class: "item", role: "menuitem", text: label })),
      h("span", { class: "spacer" }),
      h("span", { class: "mdi", "aria-hidden": "true" },
        h("span", { text: "✕" }), h("span", { text: "▫" }), h("span", { text: "–" })));
  }
}
