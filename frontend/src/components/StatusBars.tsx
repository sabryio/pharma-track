/** The four strips under the grid: session ids, warning ticker, status bar and
 * the footer band with the licence notice. */

import type { ScreenConfig } from "../rpc/contract";

interface StatusBarsProps {
  config: ScreenConfig;
  clock: string;
  message: string;
}

export function StatusBars({ config, clock, message }: StatusBarsProps) {
  const { session } = config;
  return (
    <div className="bottombar">
      <div className="info-strip">
        <span className="info-strip__label">كود المستخدمين:</span>
        <span className="info-strip__value">{session.user_code}</span>
        <span className="info-strip__sep">|</span>
        <span className="info-strip__label">اسم المستخدم:</span>
        <span className="info-strip__value">{session.user_name}</span>
        <span className="info-strip__sep">|</span>
        <span className="info-strip__message">
          {message === "" ? session.offers_line : message}
        </span>
      </div>

      <div className="ticker">
        <div className="ticker__track">
          {config.ticker.map((segment, index) => (
            <span key={index} className={`ticker__segment--${segment.tone}`}>
              {segment.text}
            </span>
          ))}
        </div>
      </div>

      <div className="statusbar">
        <span className="statusbar__item statusbar__item--muted">◉ المستخدم الحالي: {session.cashier}</span>
        <span className="statusbar__item statusbar__item--link">{session.terminal}</span>
        <span className="statusbar__item statusbar__item--alert">{session.branch_note}</span>
        <span className="statusbar__item">◷ م {clock}</span>
        <span className="statusbar__item statusbar__item--b2b">{session.b2b_line}</span>
      </div>

      <div className="footer-band">
        <span className="footer-band__hotline">{session.hotline}</span>
        <span className="footer-band__session">{session.session_note}</span>
      </div>
    </div>
  );
}
