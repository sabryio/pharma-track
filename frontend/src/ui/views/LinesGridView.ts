import type { LineCommands } from "../../application/ports";
import type { InvoiceSnapshot } from "../../application/types";
import type { InvoiceLine } from "../../domain/InvoiceLine";
import { DomainError } from "../../shared/errors";
import { h } from "../../shared/dom";
import { fmt } from "../../shared/format";
import { GRID_COLUMNS, type GridColumn } from "../gridColumns";
import { ReactiveView } from "../View";

export class LinesGridView extends ReactiveView {
  private body!: HTMLElement;
  private caption!: HTMLElement;
  private refocusDraft = false;

  constructor(
    private readonly commands: LineCommands,
    private readonly storeName: string,
  ) {
    super();
  }

  focusDraft(): void {
    this.body.querySelector<HTMLInputElement>("input.code")?.focus();
  }

  protected build(): HTMLElement {
    this.caption = h("span", { class: "t" });
    this.body = h("tbody");

    const table = h("table", { class: "items-grid" },
      h("colgroup", null, ...GRID_COLUMNS.map((c) => h("col", { style: `width:${c.width}px` }))),
      h("thead", null, h("tr", null, ...GRID_COLUMNS.map((c) => h("th", { text: c.label })))),
      this.body);

    return h("div", { class: "items" },
      h("div", { class: "items-cap", text: "الأصنــاف" }),
      h("div", { class: "tabs", role: "tablist" },
        h("button", { class: "tab on", role: "tab", "aria-selected": "true", type: "button", text: "الأصناف" }),
        h("button", { class: "tab", role: "tab", "aria-selected": "false", type: "button", text: "الإستبدالات" })),
      h("div", { class: "pane" },
        h("div", { class: "mdi-win" },
          h("div", { class: "mdi-title" },
            this.caption,
            h("span", { class: "b", text: "▭" }), h("span", { class: "b", text: "▢" }), h("span", { class: "b", text: "✕" })),
          h("div", { class: "grid-scroll" }, table))));
  }

  update(snapshot: InvoiceSnapshot): void {
    this.body.replaceChildren(
      ...snapshot.lines.map((line, i) => this.lineRow(line, i, snapshot.selected)),
      this.draftRow(),
    );
    const focused = snapshot.lines[snapshot.selected] ?? snapshot.lines[snapshot.lines.length - 1];
    this.caption.textContent = focused ? `الرصيد:${this.storeName} = ${fmt(focused.product.balance)}` : "";

    if (this.refocusDraft) {
      this.refocusDraft = false;
      this.focusDraft();
    }
  }

  private lineRow(line: InvoiceLine, index: number, selected: number): HTMLElement {
    return h("tr", { class: index === selected ? "line sel" : "line", onClick: () => this.commands.select(index) },
      ...GRID_COLUMNS.map((column) => this.lineCell(column, line, index)));
  }

  private lineCell(column: GridColumn, line: InvoiceLine, index: number): HTMLElement {
    if (!column.editableQty) return h("td", { class: column.cls, text: column.get?.(line) ?? "" });

    const input = h("input", {
      class: "qty", type: "number", min: "1", step: "1", value: String(line.qty), "aria-label": "الكمية",
      onClick: (e) => e.stopPropagation(),
      onChange: (e) => this.commands.setQty(index, Number((e.target as HTMLInputElement).value)),
    });
    return h("td", { class: column.cls }, input);
  }

  /** The blue row where the next item code is typed. */
  private draftRow(): HTMLElement {
    const input = h("input", {
      class: "code", type: "text", inputmode: "numeric", autocomplete: "off", "aria-label": "كود الصنف",
      onKeydown: (e) => void this.submitDraft(e as KeyboardEvent, input),
    });

    return h("tr", { class: "draft" },
      ...GRID_COLUMNS.map((column, i) =>
        i === 0
          ? h("td", { class: "t" }, input)
          : h("td", { class: column.cls, text: column.draftText ?? (column.cls.includes("n") ? "0" : "") })));
  }

  private async submitDraft(event: KeyboardEvent, input: HTMLInputElement): Promise<void> {
    if (event.key !== "Enter") return;
    input.classList.remove("err");
    this.refocusDraft = true;
    try {
      await this.commands.addByCode(input.value);
    } catch (error) {
      if (!(error instanceof DomainError)) throw error;
      input.classList.add("err");
      input.select();
    }
  }
}
