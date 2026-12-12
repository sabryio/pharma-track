import type { AppConfig } from "../../config/app.config";
import { h } from "../../shared/dom";
import { icon } from "../icons";
import { View } from "../View";

export class TitleBarView extends View {
  constructor(private readonly config: Pick<AppConfig, "title" | "version">) {
    super();
  }

  protected build(): HTMLElement {
    return h("div", { class: "titlebar" },
      h("span", { class: "ico", html: icon("app") }),
      h("span", { class: "name", text: `[${this.config.title}] - ${this.config.version}` }),
      h("span", { class: "wbtn", text: "—" }),
      h("span", { class: "wbtn", text: "▢" }),
      h("span", { class: "wbtn", text: "✕" }));
  }
}
