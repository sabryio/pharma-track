export const fmt = (value: number, digits = 2): string => value.toFixed(digits);

/** `.00` for a zero discount, like the original screen. */
export const fmtShort = (value: number): string =>
  value !== 0 && Math.abs(value) < 1 ? fmt(value).replace(/^0/, "") : value === 0 ? ".00" : fmt(value);

const pad = (n: number): string => String(n).padStart(2, "0");

/** 12/12/2026 07:46:01 م */
export function formatStamp(date: Date): string {
  const hours12 = date.getHours() % 12 || 12;
  const suffix = date.getHours() >= 12 ? "م" : "ص";
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(hours12)}:${pad(date.getMinutes())}:${pad(date.getSeconds())} ${suffix}`;
}
