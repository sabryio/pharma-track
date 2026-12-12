/**
 * The sales-invoice screen.
 *
 * Layout, wording and density come from the backend (screen_config); the money
 * comes from the backend too. This component owns only what is a screen's own
 * business: which cell is active, what is being typed, and which key fires
 * which toolbar action.
 */

import { useCallback, useEffect, useRef, useState } from "react";

import { Calculator } from "./components/Calculator";
import { InvoiceHeader } from "./components/InvoiceHeader";
import { ItemsGrid, type CellRef } from "./components/ItemsGrid";
import { MenuBar } from "./components/MenuBar";
import { StatusBars } from "./components/StatusBars";
import { Toolbar } from "./components/Toolbar";
import { onStateChange } from "./pywebview-state.ts";
import { client } from "./rpc";
import type { InvoiceTypeValue, SaleState, ScreenConfig, ToolbarAction } from "./rpc/contract";

/** State key the backend pushes the session clock on. */
const CLOCK_KEY = "session_clock";

/** Builds the shortcut label of a key event, e.g. "F2" or "Ctrl+F1". */
function shortcutOf(event: KeyboardEvent): string | null {
  if (!/^F\d{1,2}$/.test(event.key)) return null;
  if (event.ctrlKey) return `Ctrl+${event.key}`;
  if (event.shiftKey) return `Shift+${event.key}`;
  return event.key;
}

export default function App() {
  const [config, setConfig] = useState<ScreenConfig | null>(null);
  const [sale, setSale] = useState<SaleState | null>(null);
  const [clock, setClock] = useState("");
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [activeCell, setActiveCell] = useState<CellRef | null>(null);
  const [editing, setEditing] = useState<{ cell: CellRef; draft: string } | null>(null);
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [pressedAction, setPressedAction] = useState<string | null>(null);

  const searchRef = useRef<HTMLInputElement | null>(null);
  const editingRef = useRef<{ cell: CellRef; draft: string } | null>(null);

  const applySale = useCallback((next: SaleState) => {
    setSale(next);
    setMessage(next.message);
  }, []);

  // ── boot: static screen definition + current invoice ───────────────────────
  useEffect(() => {
    let cancelled = false;
    const boot = async () => {
      try {
        const [screenConfig, state] = await Promise.all([
          client.screen_config(),
          client.sale_state(),
        ]);
        if (cancelled) return;
        setConfig(screenConfig);
        setSale(state);
        setMessage(state.message);
      } catch (cause) {
        if (!cancelled) setError(`تعذر تحميل الشاشة: ${String(cause)}`);
      }
    };
    void boot();
    return () => {
      cancelled = true;
    };
  }, []);

  // ── the invoice stream ────────────────────────────────────────────────────
  useEffect(() => {
    const abort = new AbortController();
    let stopped = false;
    const consume = async () => {
      try {
        const stream = await client.watch_sale(undefined, { signal: abort.signal });
        for await (const next of stream) {
          if (stopped) break;
          setSale(next);
          setMessage(next.message);
        }
      } catch {
        // aborted on unmount — nothing to surface
      }
    };
    void consume();
    return () => {
      stopped = true;
      abort.abort();
    };
  }, []);

  // ── the status-bar clock, pushed as plain window state ────────────────────
  useEffect(
    () =>
      onStateChange(CLOCK_KEY, (value) => {
        if (typeof value === "string") setClock(value);
      }),
    [],
  );

  // A status message is a receipt, not a label: it clears itself so the strip
  // falls back to the pharmacy's own offers line.
  useEffect(() => {
    if (message === "") return;
    const timer = window.setTimeout(() => setMessage(""), 4000);
    return () => {
      window.clearTimeout(timer);
    };
  }, [message]);

  const setEditor = useCallback((next: { cell: CellRef; draft: string } | null) => {
    editingRef.current = next;
    setEditing(next);
  }, []);

  const flash = useCallback((actionId: string) => {
    setPressedAction(actionId);
    window.setTimeout(() => setPressedAction(null), 120);
  }, []);

  // ── procedures ────────────────────────────────────────────────────────────
  const submitSearch = useCallback(async () => {
    const text = query.trim();
    if (text === "") {
      searchRef.current?.focus();
      return;
    }
    try {
      const found = await client.search_items({ query: text });
      if (found.items.length === 0) {
        setMessage(`لا يوجد صنف مطابق: ${text}`);
        return;
      }
      const hit = found.items[0];
      const added = await client.add_item({ code: hit.code, quantity: 1 });
      applySale(added.sale);
      setQuery("");
      searchRef.current?.focus();
    } catch (cause) {
      setError(`تعذر إضافة الصنف: ${String(cause)}`);
    }
  }, [applySale, query]);

  const commitEdit = useCallback(async () => {
    const current = editingRef.current;
    if (current === null) return;
    setEditor(null);
    try {
      const next = await client.set_line({
        line_no: current.cell.lineNo,
        field: current.cell.columnKey,
        value: current.draft,
      });
      applySale(next);
    } catch (cause) {
      setError(`تعذر تعديل الخانة: ${String(cause)}`);
    }
  }, [applySale, setEditor]);

  const runAction = useCallback(
    async (action: ToolbarAction) => {
      flash(action.id);
      try {
        switch (action.id) {
          case "add_item":
            searchRef.current?.focus();
            return;
          case "delete_item": {
            if (sale === null || sale.lines.length === 0) {
              setMessage("لا يوجد صنف لحذفه");
              return;
            }
            const lineNo = activeCell?.lineNo ?? sale.lines[0].line_no;
            applySale(await client.remove_line({ line_no: lineNo }));
            return;
          }
          case "calculator":
            setCalculatorOpen((open) => !open);
            return;
          case "new_invoice":
            applySale(await client.new_invoice());
            setActiveCell(null);
            setQuery("");
            searchRef.current?.focus();
            return;
          case "save_invoice": {
            const completed = await client.complete_sale();
            setMessage(
              `تم حفظ الفاتورة ${completed.invoice_no} بمبلغ ${completed.total.toFixed(2)} ج.م`,
            );
            return;
          }
          default: {
            const result = await client.invoke_action({ action_id: action.id });
            setMessage(result.message);
            return;
          }
        }
      } catch (cause) {
        setError(`تعذر تنفيذ ${action.label}: ${String(cause)}`);
      }
    },
    [activeCell, applySale, flash, sale],
  );

  const setInvoiceType = useCallback(
    async (value: InvoiceTypeValue) => {
      try {
        applySale(await client.set_invoice_type({ invoice_type: value }));
      } catch (cause) {
        setError(`تعذر تغيير نوع الفاتورة: ${String(cause)}`);
      }
    },
    [applySale],
  );

  // ── keyboard: F-keys anywhere, arrows and typing in the grid ──────────────
  useEffect(() => {
    const move = (deltaLine: number, deltaColumn: number) => {
      if (config === null || sale === null || sale.lines.length === 0) return;
      const columns = config.columns;
      const lineIndex = sale.lines.findIndex((line) => line.line_no === activeCell?.lineNo);
      const columnIndex = columns.findIndex((column) => column.key === activeCell?.columnKey);
      const nextLine = Math.min(
        sale.lines.length - 1,
        Math.max(0, (lineIndex === -1 ? 0 : lineIndex) + deltaLine),
      );
      const nextColumn = Math.min(
        columns.length - 1,
        Math.max(0, (columnIndex === -1 ? 0 : columnIndex) + deltaColumn),
      );
      const line = sale.lines[nextLine];
      const column = columns[nextColumn];
      if (line === undefined || column === undefined) return;
      setActiveCell({ lineNo: line.line_no, columnKey: column.key });
    };

    const handler = (event: KeyboardEvent) => {
      const shortcut = shortcutOf(event);
      if (shortcut !== null) {
        const action = config?.toolbar.find((candidate) => candidate.shortcut === shortcut);
        if (action !== undefined) {
          event.preventDefault();
          void runAction(action);
          return;
        }
      }

      if (event.key === "Escape") {
        if (editingRef.current !== null) {
          setEditor(null);
        } else if (calculatorOpen) {
          setCalculatorOpen(false);
        } else {
          setQuery("");
        }
        return;
      }

      if (calculatorOpen) return;

      const target = event.target as HTMLElement | null;
      const inSearch = target === searchRef.current;
      if (inSearch) {
        if (event.key === "ArrowDown" && config !== null && sale !== null && sale.lines.length > 0) {
          const firstColumn = config.columns[0];
          const firstLine = sale.lines[0];
          if (firstColumn !== undefined) {
            event.preventDefault();
            setActiveCell({ lineNo: firstLine.line_no, columnKey: firstColumn.key });
          }
        }
        return;
      }

      if (editingRef.current !== null) return;
      if (config === null || sale === null) return;

      switch (event.key) {
        case "ArrowUp":
          event.preventDefault();
          move(-1, 0);
          return;
        case "ArrowDown":
          event.preventDefault();
          move(1, 0);
          return;
        case "ArrowRight":
          // RTL: the previous column is to the right.
          event.preventDefault();
          move(0, -1);
          return;
        case "ArrowLeft":
          event.preventDefault();
          move(0, 1);
          return;
        case "Enter": {
          if (activeCell === null) return;
          const column = config.columns.find((candidate) => candidate.key === activeCell.columnKey);
          if (column === undefined || !column.editable) return;
          event.preventDefault();
          const line = sale.lines.find((candidate) => candidate.line_no === activeCell.lineNo);
          if (line === undefined) return;
          const raw = (line as unknown as Record<string, string | number>)[column.key];
          setEditor({ cell: activeCell, draft: typeof raw === "number" ? String(raw) : (raw ?? "") });
          return;
        }
        default:
          break;
      }

      if (event.key.length === 1 && activeCell !== null && !event.ctrlKey && !event.altKey) {
        const column = config.columns.find((candidate) => candidate.key === activeCell.columnKey);
        if (column !== undefined && column.editable && /[0-9.\-]/.test(event.key)) {
          event.preventDefault();
          setEditor({ cell: activeCell, draft: event.key });
        }
      }
    };

    window.addEventListener("keydown", handler);
    return () => {
      window.removeEventListener("keydown", handler);
    };
  }, [activeCell, calculatorOpen, config, runAction, sale, setEditor]);

  // Focus the item search box on open: the cashier types before touching anything.
  useEffect(() => {
    if (config !== null) searchRef.current?.focus();
  }, [config]);

  if (config === null || sale === null) {
    return (
      <div className="app">
        <div className="boot">{error === "" ? "جارٍ التحميل..." : error}</div>
      </div>
    );
  }

  return (
    <div className="app">
      <MenuBar config={config} />
      <div className="title-band">
        <h1 className="title-band__text">{config.title}</h1>
      </div>
      <div className="body">
        <Toolbar
          actions={config.toolbar}
          pressedId={pressedAction}
          onAction={(action) => {
            void runAction(action);
          }}
        />
        <div className="workspace">
          <InvoiceHeader
            config={config}
            sale={sale}
            query={query}
            searchRef={searchRef}
            onQueryChange={setQuery}
            onSearch={() => {
              void submitSearch();
            }}
            onInvoiceType={(value) => {
              void setInvoiceType(value);
            }}
          />
          <div className="items">
            <div className="section-label">الأصناف</div>
            <div className="tabs">
              <div className="tab tab--active">الأصناف</div>
              <div className="tab">الأستندات</div>
            </div>
            <ItemsGrid
              columns={config.columns}
              lines={sale.lines}
              stockLine={sale.stock_line}
              activeCell={activeCell}
              editing={editing}
              onActivate={(cell) => {
                setEditor(null);
                setActiveCell(cell);
              }}
              onBeginEdit={(cell, initial) => setEditor({ cell, draft: initial })}
              onDraftChange={(draft) => {
                const current = editingRef.current;
                if (current !== null) setEditor({ cell: current.cell, draft });
              }}
              onCommit={() => {
                void commitEdit();
              }}
              onCancel={() => setEditor(null)}
            />
          </div>
        </div>
      </div>
      <StatusBars config={config} clock={clock === "" ? config.session.clock : clock} message={message} />
      {calculatorOpen ? <Calculator onClose={() => setCalculatorOpen(false)} /> : null}
      {error !== "" ? (
        <div className="error-line" role="alert" onClick={() => setError("")}>
          {error}
        </div>
      ) : null}
    </div>
  );
}
