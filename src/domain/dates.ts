/**
 * Day keys are local-time-zone calendar days as `YYYY-MM-DD`.
 * Day arithmetic goes through `new Date(y, m, d + n)`, never `± 24h`, so DST
 * changes and month/year boundaries are handled by the platform.
 */

const pad = (n: number) => String(n).padStart(2, '0');

export function dayKey(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function keyToDate(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key: string, n: number): string {
  const d = keyToDate(key);
  return dayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n).getTime());
}
