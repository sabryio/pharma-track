import type { InvoiceLifecycleCommands, LineCommands } from "../../application/ports";
import { h } from "../../shared/dom";
import { icon, type IconName } from "../icons";
import { View } from "../View";

interface ToolbarAction {
  readonly icon: IconName;
  readonly label: string;
  readonly run?: () => void;
  readonly disabled?: boolean;
}

type ToolbarCommands = Pick<LineCommands, "removeSelected"> & InvoiceLifecycleCommands;

/** Actions are data. A new button is a new entry in `groups`. */
export class ToolbarView extends View {
  private readonly groups: readonly (readonly ToolbarAction[])[];

  constructor(commands: ToolbarCommands, onAddItem: () => void) {
    super();
    this.groups = [
      [
        { icon: "new", label: "جديد", run: () => commands.reset() },
        { icon: "save", label: "حفظ", run: () => commands.save() },
        { icon: "print", label: "طباعة", run: () => commands.save() },
        { icon: "options", label: "خيارات" },
      ],
      [
        { icon: "add", label: "أضافة صنف", run: onAddItem },
        { icon: "del", label: "حذف صنف", run: () => commands.removeSelected() },
      ],
      [
        { icon: "grow", label: "تكبير الأصناف" },
        { icon: "shrink", label: "تصغير الأصناف", disabled: true },
        { icon: "clinic", label: "إضافة عيادة جديدة" },
        { icon: "customer", label: "إضافة عميل جديد" },
        { icon: "hold", label: "فواتير معلقة" },
        { icon: "calc", label: "Calculator" },
        { icon: "report", label: "تقرير مبيعات" },
        { icon: "restore", label: "أسترجاع فواتير بيع" },
      ],
    ];
  }

  protected build(): HTMLElement {
    const nav = h("nav", { class: "toolbar", "aria-label": "الأوامر" });
    this.groups.forEach((group, index) => {
      if (index > 0) nav.append(h("div", { class: "tool-sep" }));
      for (const action of group) {
        const onClick = action.run ?? (() => undefined);
        nav.append(h("button", { class: "tool", type: "button", disabled: action.disabled ?? false, onClick },
          h("span", { html: icon(action.icon) }),
          h("span", { text: action.label })));
      }
    });
    return nav;
  }
}
