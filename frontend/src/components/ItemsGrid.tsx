/**
 * The item grid: 22 fixed columns, one row per line, one blank entry row, and
 * the horizontal scrollbar the original draws itself.
 *
 * The active cell and the editor live in the parent (App) because the keyboard
 * handler is window-level: an F-key must work from anywhere on the screen.
 */

import { useEffect, useRef, useState } from "react";

import type { GridColumn, SaleLine } from "../rpc/contract";
import { blankValue, formatCell, lineValues } from "../format";

export interface CellRef {
  lineNo: number;
  columnKey: string;
}

interface ItemsGridProps {
  columns: GridColumn[];
  lines: SaleLine[];
  stockLine: string;
  activeCell: CellRef | null;
  editing: { cell: CellRef; draft: string } | null;
  onActivate: (cell: CellRef) => void;
  onBeginEdit: (cell: CellRef, initial: string) => void;
  onDraftChange: (draft: string) => void;
  onCommit: () => void;
  onCancel: () => void;
}

const ARROW_SCROLL = 60;

export function ItemsGrid({
  columns,
  lines,
  stockLine,
  activeCell,
  editing,
  onActivate,
  onBeginEdit,
  onDraftChange,
  onCommit,
  onCancel,
}: ItemsGridProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const editorRef = useRef<HTMLInputElement | null>(null);
  const [scrollOffset, setScrollOffset] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(1188);

  const totalWidth = columns.reduce((sum, column) => sum + column.width, 0);
  const maxOffset = Math.max(0, totalWidth - viewportWidth);

  useEffect(() => {
    const element = viewportRef.current;
    if (element === null) return;
    const measure = () => {
      setViewportWidth(element.clientWidth);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (scrollOffset > maxOffset) setScrollOffset(maxOffset);
  }, [maxOffset, scrollOffset]);

  useEffect(() => {
    if (editing !== null) editorRef.current?.focus();
  }, [editing]);

  const thumbWidth = maxOffset === 0 ? 0 : Math.max(18, (viewportWidth / totalWidth) * viewportWidth);
  const thumbLeft =
    maxOffset === 0 ? 0 : (scrollOffset / maxOffset) * Math.max(0, viewportWidth - thumbWidth);

  return (
    <div className="grid-panel">
      <div className="grid-toolstrip">
        <span className="grid-toolstrip__buttons">
          <button type="button" tabIndex={-1} className="grid-toolstrip__button" title="إخفاء الأعمدة">
            ▭
          </button>
          <button type="button" tabIndex={-1} className="grid-toolstrip__button" title="ملء الشبكة">
            ▣
          </button>
          <button type="button" tabIndex={-1} className="grid-toolstrip__button" title="إغلاق">
            ✕
          </button>
        </span>
        <span className="grid-toolstrip__stock">{stockLine}</span>
      </div>

      <div
        className="grid-scroll"
        ref={viewportRef}
        onWheel={(event) => {
          if (maxOffset === 0) return;
          const next = Math.min(maxOffset, Math.max(0, scrollOffset + event.deltaY + event.deltaX));
          setScrollOffset(next);
        }}
      >
        <table className="grid" style={{ transform: `translateX(${scrollOffset}px)` }}>
          <colgroup>
            {columns.map((column) => (
              <col key={column.key} style={{ width: column.width }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key}>{column.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lines.map((line) => {
              const values = lineValues(line);
              const isCurrent = activeCell?.lineNo === line.line_no;
              return (
                <tr key={line.line_no} className={isCurrent ? "grid__row--selected" : ""}>
                  {columns.map((column) => {
                    const isActive =
                      activeCell?.lineNo === line.line_no && activeCell.columnKey === column.key;
                    const isEditing = editing?.cell.lineNo === line.line_no && editing.cell.columnKey === column.key;
                    return (
                      <td
                        key={column.key}
                        className={[
                          `grid__cell--${column.align}`,
                          column.tone === "plain" ? "" : `grid__cell--tone-${column.tone}`,
                          column.key === "name" ? "grid__cell--spill" : "",
                          isActive ? "grid__cell--active" : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                        onMouseDown={() => onActivate({ lineNo: line.line_no, columnKey: column.key })}
                        onDoubleClick={() => {
                          if (!column.editable) return;
                          onBeginEdit({ lineNo: line.line_no, columnKey: column.key }, formatCell(column, values[column.key]));
                        }}
                      >
                        {isEditing ? (
                          <input
                            ref={editorRef}
                            className="grid__editor"
                            value={editing.draft}
                            spellCheck={false}
                            onChange={(event) => onDraftChange(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === "Enter") {
                                event.preventDefault();
                                onCommit();
                              } else if (event.key === "Escape") {
                                event.preventDefault();
                                onCancel();
                              }
                            }}
                            onBlur={onCommit}
                          />
                        ) : (
                          formatCell(column, values[column.key])
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
            <tr className={activeCell === null ? "grid__row--blank grid__row--selected" : "grid__row--blank"}>
              {columns.map((column) => (
                <td key={column.key} className={`grid__cell--${column.align}`}>
                  {blankValue(column)}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <div className="grid-hscroll">
        <button
          type="button"
          tabIndex={-1}
          className="grid-hscroll__button"
          onClick={() => setScrollOffset(Math.max(0, scrollOffset - ARROW_SCROLL))}
        >
          ◀
        </button>
        <div className="grid-hscroll__track">
          {maxOffset > 0 ? (
            <div
              className="grid-hscroll__thumb"
              style={{ left: thumbLeft, width: thumbWidth }}
            />
          ) : (
            <div className="grid-hscroll__thumb" style={{ left: 0, width: "100%" }} />
          )}
        </div>
        <button
          type="button"
          tabIndex={-1}
          className="grid-hscroll__button"
          onClick={() => setScrollOffset(Math.min(maxOffset, scrollOffset + ARROW_SCROLL))}
        >
          ▶
        </button>
      </div>
    </div>
  );
}
