import type { Notice } from "../../application/types";

/** Binds to an element that already exists in index.html. */
export class ToastView {
  private timer: number | undefined;

  constructor(private readonly el: HTMLElement) {}

  show({ text, kind }: Notice): void {
    this.el.textContent = text;
    this.el.className = kind === "error" ? "toast show error" : "toast show";
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.el.classList.remove("show"), 2200);
  }
}
