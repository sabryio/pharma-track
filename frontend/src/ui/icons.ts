/** Inline SVG glyphs, 20x20 viewBox. Trusted static markup. */
const ICONS = {
  app: '<circle cx="10" cy="10" r="8" fill="#2b66c9"/><path d="M4 11c4-6 9-6 12 0-4-2-8-2-12 0z" fill="#fff"/>',
  new: '<polygon points="10,1.5 12.4,7 18.5,7.4 13.8,11.3 15.3,17.5 10,14.3 4.7,17.5 6.2,11.3 1.5,7.4 7.6,7" fill="#f7c948" stroke="#b8860b"/>',
  save: '<rect x="2" y="2" width="16" height="16" rx="1.5" fill="#7a4fb5"/><rect x="5" y="2" width="9" height="6" fill="#efe9fb"/><rect x="5" y="11" width="10" height="7" fill="#d9c8f2"/>',
  print: '<rect x="5" y="2" width="10" height="6" fill="#fff" stroke="#777"/><rect x="2" y="8" width="16" height="7" rx="1.5" fill="#8d97a8"/><rect x="5" y="13" width="10" height="5" fill="#fff" stroke="#777"/>',
  options: '<rect x="2" y="3" width="16" height="4" fill="#4a7bd1"/><rect x="2" y="8" width="16" height="4" fill="#e2778c"/><rect x="2" y="13" width="16" height="4" fill="#4a7bd1"/>',
  add: '<path d="M3 12l4 4L17 4" fill="none" stroke="#99aaaa" stroke-width="2.4"/><path d="M3 17h12" stroke="#bbb" stroke-width="2"/>',
  del: '<path d="M4 4l12 12M16 4L4 16" stroke="#2b66c9" stroke-width="3.2"/><path d="M5 5l10 10" stroke="#e24a4a" stroke-width="1.4"/>',
  grow: '<rect x="2" y="3" width="16" height="13" fill="#5aa0ea" stroke="#2b66c9"/><rect x="2" y="3" width="16" height="3" fill="#2b66c9"/>',
  shrink: '<rect x="3" y="5" width="14" height="10" fill="#c8cdd4" stroke="#8a93a0"/><rect x="3" y="5" width="14" height="2.5" fill="#8a93a0"/>',
  clinic: '<rect x="3" y="3" width="14" height="14" rx="2" fill="#4a7bd1"/><path d="M10 6v8M6 10h8" stroke="#fff" stroke-width="2.4"/><circle cx="15" cy="5" r="3" fill="#f7c948"/>',
  customer: '<circle cx="10" cy="6.5" r="3.6" fill="#e0a37e"/><path d="M3 18c0-4 3-6.5 7-6.5s7 2.5 7 6.5z" fill="#d94a4a"/><rect x="12" y="2" width="6" height="4" fill="#4a7bd1"/>',
  hold: '<rect x="2" y="3" width="11" height="14" fill="#5aa0ea" stroke="#2b66c9"/><rect x="7" y="6" width="11" height="12" fill="#cfe3fb" stroke="#2b66c9"/>',
  calc: '<rect x="3" y="2" width="14" height="16" rx="1.5" fill="#c3c8cf" stroke="#7b838f"/><rect x="5" y="4" width="10" height="3.5" fill="#eaf3e0"/><g fill="#6b7280"><rect x="5" y="9.5" width="2.5" height="2.5"/><rect x="8.7" y="9.5" width="2.5" height="2.5"/><rect x="12.5" y="9.5" width="2.5" height="2.5"/><rect x="5" y="13.5" width="2.5" height="2.5"/><rect x="8.7" y="13.5" width="2.5" height="2.5"/><rect x="12.5" y="13.5" width="2.5" height="2.5"/></g>',
  report: '<circle cx="8" cy="8" r="5" fill="#cfe3fb" stroke="#2b66c9" stroke-width="2"/><path d="M12 12l6 6" stroke="#2b66c9" stroke-width="3"/>',
  restore: '<rect x="3" y="4" width="14" height="13" rx="1.5" fill="#fff" stroke="#999"/><circle cx="10" cy="11" r="4.5" fill="#d94a4a"/><path d="M8 11l2-2.5 2 2.5" fill="none" stroke="#fff" stroke-width="1.6"/>',
} as const satisfies Record<string, string>;

export type IconName = keyof typeof ICONS;

export const icon = (name: IconName): string =>
  `<svg viewBox="0 0 20 20" aria-hidden="true">${ICONS[name]}</svg>`;
