/** A small calculator in the same idiom, opened by the toolbar's Calculator
 * button or F12. Keyboard-first like the rest of the screen. */

import { useCallback, useState } from "react";

const KEYS = ["7", "8", "9", "/", "4", "5", "6", "*", "1", "2", "3", "-", "0", ".", "=", "+"];

export function Calculator({ onClose }: { onClose: () => void }) {
  const [entry, setEntry] = useState("0");
  const [pending, setPending] = useState<{ value: number; op: string } | null>(null);
  const [fresh, setFresh] = useState(true);

  const compute = useCallback(
    (left: number, right: number, op: string): number => {
      switch (op) {
        case "+":
          return left + right;
        case "-":
          return left - right;
        case "*":
          return left * right;
        case "/":
          return right === 0 ? 0 : left / right;
        default:
          return right;
      }
    },
    [],
  );

  const press = useCallback(
    (key: string) => {
      if (key >= "0" && key <= "9") {
        setEntry((current) => (fresh || current === "0" ? key : current + key));
        setFresh(false);
        return;
      }
      if (key === ".") {
        setEntry((current) => (current.includes(".") ? current : `${current}.`));
        setFresh(false);
        return;
      }
      if (key === "=") {
        if (pending === null) return;
        const result = compute(pending.value, Number(entry), pending.op);
        setEntry(String(Number(result.toFixed(10))));
        setPending(null);
        setFresh(true);
        return;
      }
      const current = Number(entry);
      const value = pending === null ? current : compute(pending.value, current, pending.op);
      setEntry(String(Number(value.toFixed(10))));
      setPending({ value, op: key });
      setFresh(true);
    },
    [compute, entry, fresh, pending],
  );

  return (
    <div className="calculator" role="dialog" aria-label="Calculator">
      <div className="calculator__title">
        <span>Calculator</span>
        <button type="button" className="calculator__close" onClick={onClose} title="إغلاق">
          ✕
        </button>
      </div>
      <div className="calculator__display">{entry}</div>
      <div className="calculator__keys">
        {KEYS.map((key) => (
          <button
            key={key}
            type="button"
            className={`calculator__key${key === "=" ? " calculator__key--wide" : ""}${
              "+-*/=".includes(key) ? " calculator__key--op" : ""
            }`}
            onClick={() => press(key)}
          >
            {key}
          </button>
        ))}
      </div>
    </div>
  );
}
