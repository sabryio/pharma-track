/** The left vertical toolbar: icon over label, one rule between groups. */

import type { ToolbarAction } from "../rpc/contract";
import { ToolbarIcon } from "./Icons";

interface ToolbarProps {
  actions: ToolbarAction[];
  pressedId: string | null;
  onAction: (action: ToolbarAction) => void;
}

export function Toolbar({ actions, pressedId, onAction }: ToolbarProps) {
  return (
    <div className="toolbar" role="toolbar" aria-label="أدوات الشاشة">
      {actions.map((action, index) => {
        const previous = actions[index - 1];
        const startsGroup = previous !== undefined && previous.group !== action.group;
        return (
          <div key={action.id}>
            {startsGroup ? <div className="toolbar__rule" /> : null}
            <button
              type="button"
              tabIndex={-1}
              className={[
                "toolbar__item",
                pressedId === action.id ? "toolbar__item--pressed" : "",
                action.implemented ? "" : "toolbar__item--disabled",
              ]
                .filter(Boolean)
                .join(" ")}
              title={`${action.label} (${action.shortcut})`}
              onClick={() => onAction(action)}
            >
              <ToolbarIcon name={action.icon} />
              <span className="toolbar__label">{action.label}</span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
