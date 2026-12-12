/**
 * Toolbar icons.
 *
 * The incumbent's icons are its own artwork; these are redrawings on the same
 * 16px grid in the same Windows-98 idiom — a plain document, a floppy, a
 * printer, a gear, a page with a plus, a bin, a magnifier with + and -, a box
 * with a plus, a person, a list, a calculator, a bar chart, a return arrow —
 * so the column reads the same at a glance.
 */

import type { JSX } from "react";

const ICONS: Record<string, JSX.Element> = {
  new: (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 1h7l3 3v11H3z" fill="#ffffff" stroke="#4a4a4a" strokeWidth="1.1" />
      <path d="M10 1v3h3" fill="none" stroke="#4a4a4a" strokeWidth="1.1" />
      <path d="M5 6h6M5 8h6M5 10h4" stroke="#8a8a8a" strokeWidth="1.1" />
    </svg>
  ),
  save: (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M1.5 1.5h11l2 2v11h-13z" fill="#8899aa" stroke="#2f3a45" strokeWidth="1.1" />
      <rect x="4.5" y="2" width="7" height="4" fill="#e8eef5" stroke="#2f3a45" strokeWidth="1.1" />
      <rect x="3" y="8" width="10" height="6.5" fill="#f4f8fc" stroke="#2f3a45" strokeWidth="1.1" />
      <path d="M6 10h4M6 12h4" stroke="#5a6a7a" strokeWidth="1.1" />
    </svg>
  ),
  print: (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <rect x="4" y="1" width="8" height="4" fill="#ffffff" stroke="#3a4550" strokeWidth="1.1" />
      <rect x="1.5" y="5" width="13" height="6" fill="#b9c2cc" stroke="#2f3a45" strokeWidth="1.1" />
      <rect x="3.5" y="9" width="9" height="6" fill="#ffffff" stroke="#2f3a45" strokeWidth="1.1" />
      <path d="M5.5 11.5h5M5.5 13h5" stroke="#5a6a7a" strokeWidth="1.1" />
      <circle cx="12.5" cy="7" r="0.9" fill="#3a7a3a" />
    </svg>
  ),
  options: (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="2.4" fill="#c8d2dc" stroke="#2f3a45" strokeWidth="1.1" />
      <path
        d="M8 1.2v2M8 12.8v2M1.2 8h2M12.8 8h2M3.2 3.2l1.5 1.5M11.3 11.3l1.5 1.5M12.8 3.2l-1.5 1.5M4.7 11.3l-1.5 1.5"
        stroke="#2f3a45"
        strokeWidth="1.4"
      />
    </svg>
  ),
  add_item: (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M2 1h7l3 3v11H2z" fill="#ffffff" stroke="#4a4a4a" strokeWidth="1.1" />
      <path d="M9 1v3h3" fill="none" stroke="#4a4a4a" strokeWidth="1.1" />
      <path d="M11.5 9v5M9 11.5h5" stroke="#1c7a1c" strokeWidth="1.8" />
    </svg>
  ),
  delete_item: (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 4h10l-1 11H4z" fill="#e8e8e8" stroke="#4a4a4a" strokeWidth="1.1" />
      <path d="M2 4h12M6 4V2h4v2" fill="none" stroke="#4a4a4a" strokeWidth="1.1" />
      <path d="M6 7l4 5M10 7l-4 5" stroke="#c02020" strokeWidth="1.4" />
    </svg>
  ),
  zoom_in: (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="6.8" cy="6.8" r="4.6" fill="#eef4fa" stroke="#2f3a45" strokeWidth="1.2" />
      <path d="M10.2 10.2L14.5 14.5" stroke="#2f3a45" strokeWidth="1.6" />
      <path d="M4.6 6.8h4.4M6.8 4.6v4.4" stroke="#1c3f66" strokeWidth="1.4" />
    </svg>
  ),
  zoom_out: (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="6.8" cy="6.8" r="4.6" fill="#f0f0f0" stroke="#8a8a8a" strokeWidth="1.2" />
      <path d="M10.2 10.2L14.5 14.5" stroke="#8a8a8a" strokeWidth="1.6" />
      <path d="M4.6 6.8h4.4" stroke="#6a6a6a" strokeWidth="1.4" />
    </svg>
  ),
  clinic: (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <rect x="2" y="2" width="12" height="12" fill="#f6f8fa" stroke="#2f3a45" strokeWidth="1.1" />
      <path d="M8 4.5v7M4.5 8h7" stroke="#c02020" strokeWidth="1.8" />
    </svg>
  ),
  customer: (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="6.5" cy="4.6" r="2.6" fill="#f0c8a0" stroke="#6a4a2a" strokeWidth="1.1" />
      <path d="M1.5 14.5c0-3 2.2-4.8 5-4.8s5 1.8 5 4.8z" fill="#4a6a9a" stroke="#2a3f5f" strokeWidth="1.1" />
      <path d="M11.5 2.2l1.6-1.4M12.9 3.8l1.6-.5" stroke="#c02020" strokeWidth="1.2" />
    </svg>
  ),
  held: (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 1h7l3 3v11H3z" fill="#ffffff" stroke="#4a4a4a" strokeWidth="1.1" />
      <path d="M10 1v3h3" fill="none" stroke="#4a4a4a" strokeWidth="1.1" />
      <path d="M5 6h6M5 8.5h6M5 11h6" stroke="#4a7ab0" strokeWidth="1.1" />
    </svg>
  ),
  calculator: (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <rect x="2.5" y="1" width="11" height="14" fill="#dfe4ea" stroke="#2f3a45" strokeWidth="1.1" />
      <rect x="4" y="2.5" width="8" height="3" fill="#ffffff" stroke="#5a6570" strokeWidth="1.1" />
      <path
        d="M4.5 7h1.5M7 7h1.5M9.5 7h1.5M4.5 9.5h1.5M7 9.5h1.5M9.5 9.5h1.5M4.5 12h1.5M7 12h1.5M9.5 12h1.5"
        stroke="#2f3a45"
        strokeWidth="1.3"
      />
    </svg>
  ),
  report: (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M1.5 14.5V1.5h13v13z" fill="#ffffff" stroke="#2f3a45" strokeWidth="1.1" />
      <path d="M3.5 12V8h2v4zM6.8 12V5h2v7zM10.1 12V9.5h2V12z" fill="#3a6ea5" />
    </svg>
  ),
  returns: (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="6.2" fill="#f6eaea" stroke="#8a3a3a" strokeWidth="1.1" />
      <path d="M4.6 6.6h6.2M4.6 6.6l1.8-1.8M4.6 6.6l1.8 1.8" stroke="#a02020" strokeWidth="1.3" />
      <path d="M11.4 9.8H5.2M11.4 9.8l-1.8-1.8M11.4 9.8l-1.8 1.8" stroke="#a02020" strokeWidth="1.3" />
    </svg>
  ),
};

/** The icon for a toolbar action, falling back to the options cog. */
export function ToolbarIcon({ name }: { name: string }): JSX.Element {
  return ICONS[name] ?? ICONS.options;
}
