/** The ten modules of the top bar, packed to the right like the original. */

import type { ScreenConfig } from "../rpc/contract";

export function MenuBar({ config }: { config: ScreenConfig }) {
  return (
    <nav className="menubar">
      <div className="menubar__tools" aria-hidden="true">
        <span>✕</span>
        <span>❖</span>
      </div>
      <ul className="menubar__list">
        {config.modules.map((module) => (
          <li key={module.id} className="menubar__item">
            {module.label}
          </li>
        ))}
      </ul>
    </nav>
  );
}
