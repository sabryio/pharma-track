import type { Clock } from "../../application/ports";
import type { AppConfig } from "../../config/app.config";
import { h } from "../../shared/dom";
import { formatStamp } from "../../shared/format";
import { View } from "../View";

export class UserLineView extends View {
  constructor(private readonly config: Pick<AppConfig, "user" | "offers">) {
    super();
  }

  protected build(): HTMLElement {
    const { user, offers } = this.config;
    return h("div", { class: "userline" },
      h("span", { text: `كود المستخدم: ${user.id}` }), h("span", { class: "sep", text: "|" }),
      h("span", { text: `أسم المستخدم: ${user.name}` }), h("span", { class: "sep", text: "|" }),
      h("span", { class: "red", text: offers }));
  }
}

export class MarqueeView extends View {
  constructor(private readonly config: Pick<AppConfig, "warning" | "supportLine">) {
    super();
  }

  protected build(): HTMLElement {
    return h("div", { class: "marquee" },
      h("span", { class: "warn", text: this.config.warning }),
      h("span", { class: "help", text: this.config.supportLine }));
  }
}

/** The band under the status bar: the support hotline on one side, the session note on the other. */
export class FooterBandView extends View {
  constructor(private readonly config: Pick<AppConfig, "hotline" | "sessionNote">) {
    super();
  }

  protected build(): HTMLElement {
    return h("div", { class: "footer" },
      h("span", { class: "hotline", text: this.config.hotline }),
      h("span", { class: "note", text: this.config.sessionNote }));
  }
}

export class StatusBarView extends View {
  private time!: HTMLElement;
  private timer: number | undefined;

  constructor(
    private readonly config: Pick<AppConfig, "user" | "server" | "posName" | "ticker">,
    private readonly clock: Clock,
  ) {
    super();
  }

  protected build(): HTMLElement {
    const { user, server, posName, ticker } = this.config;
    const sep = (): HTMLElement => h("span", { class: "sep", text: "|" });
    this.time = h("span", { class: "blue ltr", text: formatStamp(this.clock.now()) });
    this.timer = window.setInterval(() => {
      this.time.textContent = formatStamp(this.clock.now());
    }, 1000);

    return h("div", { class: "statusbar" },
      h("span", { text: `${user.login} :المستخدم الحالي` }), sep(),
      h("span", { class: "blue", text: server }), sep(),
      h("span", { class: "blue", text: posName }), sep(),
      this.time, sep(),
      h("span", { class: "red", text: ticker }));
  }

  dispose(): void {
    window.clearInterval(this.timer);
  }
}
