export function formatCurrency(amount: number): string {
  return `${amount.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0")}\u00a0₽`;
}

export function formatDate(unixMs: bigint | number): string {
  const ms = typeof unixMs === "bigint" ? Number(unixMs) : unixMs;
  const d = new Date(ms);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}.${month}.${year}`;
}

export function dateToUnixMs(dateStr: string): bigint {
  return BigInt(new Date(dateStr).getTime());
}

export function unixMsToDateInput(unixMs: bigint | number): string {
  const ms = typeof unixMs === "bigint" ? Number(unixMs) : unixMs;
  const d = new Date(ms);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

export function isDueWithin4Days(dayOfMonth: bigint | number): boolean {
  const day = typeof dayOfMonth === "bigint" ? Number(dayOfMonth) : dayOfMonth;
  const today = new Date();
  const currentDay = today.getDate();
  const daysUntil = day - currentDay;
  return daysUntil >= 0 && daysUntil <= 4;
}

export function isEndDateWithin4Days(endDateMs: bigint | number): boolean {
  const ms = typeof endDateMs === "bigint" ? Number(endDateMs) : endDateMs;
  const now = Date.now();
  const diff = ms - now;
  const days = diff / (1000 * 60 * 60 * 24);
  return days >= 0 && days <= 4;
}
