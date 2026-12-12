# pharma-track

Sales screens for Egyptian pharmacies, rebuilt screen by screen on pywebview
and the oRPC bridge. The target is not a modern dashboard: it is the dense,
keyboard-first, right-to-left Windows business application the cashiers already
use, and the bar is that it looks and behaves like the incumbent.

**This pass ships one screen: the sales invoice.** Warehouses, purchasing and
the shortage notebook, and reports come later.

![Sales invoice screen](docs/screenshots/sales-invoice.png)

Rendered from the built bundle at 1280x668 (the client area of the reference
window). The screen it was matched against is
[`docs/reference/sales-invoice-reference.jpg`](docs/reference/sales-invoice-reference.jpg);
region-by-region crops of the two, with the measured offsets, are in
[`docs/screenshots/reference-comparison.png`](docs/screenshots/reference-comparison.png).

Two more renders show the app rather than the reference: the launch state, with
no invoice lines ([launch-empty.png](docs/screenshots/launch-empty.png)), and the
same screen after a different item is added
([second-item.png](docs/screenshots/second-item.png)):

```bash
python tools/screenshot.py --out /tmp/launch-empty.png
python tools/screenshot.py --seed-item 64120 --out /tmp/second-item.png
```

The comparison render is seeded with the reference's own invoice values
(`--fixture reference`, `tools/reference_fixture.py`) so the pixel comparison
measures geometry and typography instead of the difference between two sets of
digits. The fixture is a harness switch only: the app always opens on an empty
invoice and nothing in `pharma_track` imports it.

## Run it

```bash
python -m venv .venv && . .venv/bin/activate
pip install -e .
npm --prefix frontend install
sh tools/fetch-font.sh                                    # Tahoma-metric face
npm --prefix frontend run build                           # writes dist/index.html
python main.py
```

`frontend` is a TypeScript project with no framework: `src/domain`,
`src/application`, `src/infrastructure` and one view class per region under
`src/ui/views`. Its build inlines the fetched Tahoma-metric face as a data URL,
so the page renders with the same metrics on a machine that has no Tahoma, and
writes `dist/index.html`, which both `main.py` and the screenshot harness load.

`python main.py` needs a real web engine: WebView2 on Windows, GTK or Qt
elsewhere. The window opens maximized at 1280x688.

To render the built bundle and screenshot it on a machine without a web engine
(this is how the image above was produced):

```bash
sh tools/fetch-font.sh                                    # Tahoma-metric face, harness only
python tools/screenshot.py --fixture reference --out /tmp/screen.png
python tools/compare.py --render /tmp/screen.png --out /tmp/compare.png
python tools/landmarks.py --render /tmp/screen.png
```

`--fixture reference` renders the reference screenshot's own invoice values;
leave it out to render the demo invoice the app really opens with.

`screenshot.py` serves `dist/` with a stand-in for `window.pywebview` that calls
the real Python procedures over localhost, so the bridge, the subscription hub
and the state pushes are the app's own. Only the window is substituted.

## Keyboard

The screen is meant to be driven without the mouse. The cashier types, and the
invoice happens.

| Key | What it does |
| --- | --- |
| type an item code in the blue row, `Enter` | find the item by code and add a line |
| `Enter` on a cell | edit that cell (quantity, price, the three discounts, notes) |
| `Enter` again | commit the edit and return to the grid |
| `Esc` | cancel the edit, close the calculator, clear the search box |
| arrows | move the active cell (`Right` goes to the previous column: the screen is RTL) |
| digits | start editing the active cell with that digit |
| `F1` … `F12`, `Ctrl+F1`, `Ctrl+F2` | the fourteen toolbar actions, in order: new, save, print, options, add item, delete item, zoom in, zoom out, new clinic, new customer, held invoices, calculator, sales report, sales returns |

Actions that this pass does not implement (print, options, zoom, new clinic,
new customer, held invoices, reports, returns) report that in the status strip
instead of doing nothing silently.

## How it is wired

```
frontend/src/ui/views/     one view per region of the screen (TypeScript)
frontend/src/ui/styles/    the measured faces, borders and heights
frontend/src/domain/       the invoice, the lines, the pricing policies
frontend/src/application/  use cases over ports; the views never touch state
frontend/src/infrastructure/ the product reader, the clock, the seed data
pharma_track/api.py        PharmacyApi — one procedure per verb the page needs
pharma_track/sale.py       the open invoice: lines, discounts, totals, completion
pharma_track/catalog.py    items, batches, prices (in memory; swap for SQL)
pharma_track/screen.py     the form itself: labels, column widths, shortcuts
pharma_track/events.py     the invoice stream and the status-bar clock push
orpc_bridge/               the oRPC-over-pywebview bridge (vendored)
```

Procedures: `screen_config`, `sale_state`, `search_items`, `add_item`,
`remove_line`, `set_line`, `set_invoice_type`, `set_notes`, `new_invoice`,
`complete_sale`, `invoke_action`, `watch_sale`.

Nothing on the screen is hardcoded in the frontend: the labels, the column set,
the widths, the shortcuts, the ticker text and every number come from
`screen_config()` or `sale_state()`. The invoice reaches the page twice: as the
answer to a procedure, and as frames on `watch_sale` — the same subscription
path the bridge documents, so a second window or a reloaded page sees the same
invoice.

### The bridge is vendored, not depended on

`orpc_bridge/` and `frontend/src/rpc/` are copies of
[sabryio/orpc-pywebview](https://github.com/sabryio/orpc-pywebview) at commit
`50b9050` (`orpc_bridge/{bridge,hub,protocol}.py`,
`frontend/src/rpc/{link,pywebview-core}.ts`, `frontend/src/pywebview-state.ts`,
`frontend/src/pywebview.d.ts`). That project is not published as a package, so
vendoring is what a real deployment would do; the copies are unmodified except
for the file locations. See `orpc_bridge/README.md` for the bridge's own
documentation.

## Fidelity: what matches, and what does not

Matched, measured against the reference:

* the ten modules, the fourteen toolbar actions in their groups, the invoice
  header fields and the four payment kinds;
* the 22 grid columns in the reference's order, at the reference's own widths:
  the separator run across the reference's grid header gives the boundaries
  81, 207, 263, 455, 493, 538, 583, 627, 663, 701, 748, 795, 835, 875, 913,
  946, 1005, 1051, 1179, 1266, and the grid spans 81..1266 = 1185px. The one
  unresolved stretch (455..263, 192px) holds the three columns between
  `م.الربح` and `مكان الصنف`, and the 126px column at the left edge holds
  `الشركة` and `ملاحظات`; both are split so all 22 headers fit in 1185px;
* the band structure: 12px menu bar, 35px title band, invoice header with the
  totals strip, item grid, horizontal scrollbar, then the info strip, the
  warning ticker, the status bar and the footer band;
* the palette and the density: flat 1px borders, `#0078D7` entry row,
  `#F0F0F0` window, Tahoma first in the font stack, 10px grid text, 16px rows;
* the cell colouring that carries meaning: the price, tier-value and discount
  columns in `#0000C8`, the discount percentage in `#C00000`, both kept on the
  blue row, as the reference paints them;
* the blue row is the entry row (the empty one at the bottom of the grid), not
  the first filled line, and numbers are right-aligned the way the reference
  aligns them in its right-to-left grid.

Not matched, and why:

* **Font, in the screenshots only.** The shipped CSS names Tahoma first, which
  is what the target Windows machines have. A Linux render machine has none, so
  `tools/screenshot.py` injects an `@font-face` for Tahoma that points at Wine's
  metric-compatible clone, fetched by `tools/fetch-font.sh` and deliberately not
  committed (it is LGPL, not ours to ship). Without that font the harness falls
  back to Noto Sans Arabic, which is wider and visibly looser.
* **Icons.** The incumbent's toolbar icons are its own artwork. These are
  redrawings on a 16px grid in the same Windows-98 idiom — document, floppy,
  printer, gear, page with a plus, bin, magnifier with + and -, box with a plus,
  person, list, calculator, bar chart, return arrow — so the column reads the
  same at a glance, but the glyphs are not identical.
* **Two ambiguous stretches.** Where the reference's header gives no separator
  (192px between `م.الربح` and `مكان الصنف`, 126px at the left edge) the widths
  are split evenly rather than measured, so those columns may be a few pixels
  off the reference's.
* **Some cell values.** The reference's `تاريخ ف` cell shows `4.76` where the
  model puts the batch expiry, and its profit column shows a margin computed
  from a price the rest of the row does not show. The values here are
  internally consistent instead.
* **The ticker** is a CSS marquee; the reference's is a Delphi marquee, so the
  scroll speed and the exact starting offset differ.
* **The status bar clock** is pushed from Python once a second; in a screenshot
  it shows the time of the capture, not the reference's frozen time.

## Screens after this one

Warehouses, then purchasing with the shortage notebook, then reports. The
bridge, the procedure layer and the data model are built for this first screen
only; the next screens add their own procedures.
