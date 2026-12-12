import { h } from "../../shared/dom";
import { View } from "../View";

export class MenuBarView extends View {
  constructor(private readonly items: readonly string[]) {
    super();
  }

  protected build(): HTMLElement {
    return h("div", { class: "menubar", role: "menubar" },
      // Right to left: the window buttons sit at the window's right edge, as the
      // reference draws them, then the module run, then the empty remainder.
      h("span", { class: "mdi", "aria-hidden": "true" },
        h("span", { text: "▭" }), h("span", { text: "▫" }), h("span", { text: "✕" })),
      ...this.items.map((label) => h("span", { class: "item", role: "menuitem", text: label })),
      h("span", { class: "spacer" }));
  }
}
