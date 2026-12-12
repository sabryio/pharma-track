/**
 * Toolbar icons.
 *
 * The incumbent's icons are its own artwork; these are small redrawings in the
 * same Windows-98 idiom (13x13, hard colours, no anti-aliased gradients) so the
 * column reads the same at a glance. Keyed by the icon name the backend sends.
 */

import type { JSX } from "react";

const ICONS: Record<string, JSX.Element> = {
  new: (
    <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true">
      <path d="M1 3h4l1 1h6v7H1z" fill="#f0c040" stroke="#8a6a10" strokeWidth="0.7" />
      <path d="M1 5h11v6H1z" fill="#ffe08a" stroke="#8a6a10" strokeWidth="0.7" />
    </svg>
  ),
  save: (
    <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true">
      <rect x="1" y="1" width="11" height="11" fill="#8899aa" stroke="#3a4550" strokeWidth="0.7" />
      <rect x="3.5" y="1.5" width="6" height="4" fill="#dfe8f0" stroke="#3a4550" strokeWidth="0.6" />
      <rect x="2.5" y="7" width="8" height="4.5" fill="#f0f4f8" stroke="#3a4550" strokeWidth="0.6" />
      <rect x="6" y="2" width="1" height="2.5" fill="#334" />
    </svg>
  ),
  print: (
    <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true">
      <rect x="3" y="1" width="7" height="4" fill="#f4f4f4" stroke="#555" strokeWidth="0.7" />
      <rect x="1" y="4.5" width="11" height="5" fill="#b9c2cc" stroke="#3a4550" strokeWidth="0.7" />
      <rect x="3" y="7.5" width="7" height="4" fill="#fff" stroke="#3a4550" strokeWidth="0.7" />
    </svg>
  ),
  options: (
    <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true">
      <circle cx="6.5" cy="6.5" r="2.2" fill="#9aa6b2" stroke="#3a4550" strokeWidth="0.7" />
      <path
        d="M6.5 1v2M6.5 10v2M1 6.5h2M10 6.5h2M2.6 2.6l1.4 1.4M9 9l1.4 1.4M10.4 2.6L9 4M4 9l-1.4 1.4"
        stroke="#3a4550"
        strokeWidth="1"
      />
    </svg>
  ),
  add_item: (
    <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true">
      <path d="M2 10l5-8 1.6 1-5 8z" fill="#8fbf6a" stroke="#3d5c28" strokeWidth="0.7" />
      <path d="M8.5 2.5l2 1.2-1.2 1-2-1.2z" fill="#e8f4dc" stroke="#3d5c28" strokeWidth="0.7" />
      <path d="M7 11.5l3.5-1.5M8.8 8.6v3.2" stroke="#2f7d2f" strokeWidth="1.2" />
    </svg>
  ),
  delete_item: (
    <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true">
      <path d="M2 2l9 9M11 2l-9 9" stroke="#c02020" strokeWidth="2.4" strokeLinecap="butt" />
    </svg>
  ),
  zoom_in: (
    <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true">
      <rect x="1" y="1" width="11" height="11" fill="#eef2f7" stroke="#3a4550" strokeWidth="0.7" />
      <path d="M2.5 6.5h8M6.5 2.5v8" stroke="#1a3f66" strokeWidth="1.4" />
    </svg>
  ),
  zoom_out: (
    <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true">
      <rect x="1" y="1" width="11" height="11" fill="#f0f0f0" stroke="#9a9a9a" strokeWidth="0.7" />
      <path d="M2.5 6.5h8" stroke="#8a8a8a" strokeWidth="1.4" />
    </svg>
  ),
  clinic: (
    <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true">
      <rect x="1.5" y="2" width="10" height="9" fill="#eef2f7" stroke="#3a4550" strokeWidth="0.7" />
      <path d="M6.5 3.5v6M3.5 6.5h6" stroke="#b02020" strokeWidth="1.4" />
    </svg>
  ),
  customer: (
    <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true">
      <circle cx="6.5" cy="4" r="2.2" fill="#f0c8a0" stroke="#7a5030" strokeWidth="0.7" />
      <path d="M2 12c0-2.6 2-4.2 4.5-4.2S11 9.4 11 12z" fill="#4a6a9a" stroke="#2a3f5f" strokeWidth="0.7" />
      <path d="M9 2.2l1.2-1.2M10.4 3.6l1.2-.4" stroke="#b02020" strokeWidth="1" />
    </svg>
  ),
  held: (
    <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true">
      <path d="M2 2h9v9H2z" fill="#dfe8f2" stroke="#3a4550" strokeWidth="0.7" />
      <path d="M3.5 4.5h6M3.5 6.5h6M3.5 8.5h4" stroke="#4a5a6a" strokeWidth="0.9" />
    </svg>
  ),
  calculator: (
    <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true">
      <rect x="2" y="1" width="9" height="11" fill="#dfe4ea" stroke="#3a4550" strokeWidth="0.7" />
      <rect x="3" y="2" width="7" height="2.5" fill="#ffffff" stroke="#5a6570" strokeWidth="0.6" />
      <path
        d="M3.5 6h1.2M5.5 6h1.2M7.5 6h1.2M3.5 8h1.2M5.5 8h1.2M7.5 8h1.2M3.5 10h1.2M5.5 10h1.2M7.5 10h1.2"
        stroke="#3a4550"
        strokeWidth="1"
      />
    </svg>
  ),
  report: (
    <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true">
      <path d="M1.5 11.5V2h10v9.5z" fill="#ffffff" stroke="#3a4550" strokeWidth="0.7" />
      <path d="M3 9.5V6.5h1.6v3zM5.6 9.5V4.5H7.2v5zM8.2 9.5V7.5H9.8v2z" fill="#4a7ab0" />
    </svg>
  ),
  returns: (
    <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true">
      <circle cx="6.5" cy="6.5" r="5" fill="#f0e0e0" stroke="#8a3a3a" strokeWidth="0.7" />
      <path d="M4 5.5h4.5M4 5.5l1.4-1.4M4 5.5l1.4 1.4M9 8.5H4.5M9 8.5l-1.4-1.4M9 8.5l-1.4 1.4" stroke="#8a2020" strokeWidth="1" />
    </svg>
  ),
};

/** The icon for a toolbar action, falling back to the options cog. */
export function ToolbarIcon({ name }: { name: string }): JSX.Element {
  return ICONS[name] ?? ICONS.options;
}
