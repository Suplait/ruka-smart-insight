/**
 * Pure formatters of /v3. No Intl: the prerender and every browser must print the same string.
 */

const pad = (value: number) => String(value).padStart(2, "0");

/** 1284600 -> "1.284.600" (es-CL thousands, no decimals). */
export function count(value: number): string {
  const rounded = Math.round(Math.abs(value));
  const digits = String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return value < 0 && rounded !== 0 ? `−${digits}` : digits;
}

/** 1284600 -> "$1.284.600". Negative amounts read "−$1.200". */
export function clp(value: number): string {
  const rounded = Math.round(Math.abs(value));
  const digits = String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return value < 0 && rounded !== 0 ? `−$${digits}` : `$${digits}`;
}

/** "1 factura" / "3 facturas". */
export function plural(amount: number, singular: string, pluralForm = `${singular}s`): string {
  return `${count(amount)} ${amount === 1 ? singular : pluralForm}`;
}

/** Local calendar day at midnight: the unit of every relative date on the page. */
export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** A new date `days` calendar days away from `today` (negative = past). Safe across month and DST changes. */
export function addDays(today: Date, days: number): Date {
  return new Date(today.getFullYear(), today.getMonth(), today.getDate() + days);
}

/** Whole calendar days from `today` to `date` (negative = already past). */
export function daysBetween(today: Date, date: Date): number {
  const from = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const to = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((to - from) / 86_400_000);
}

/** The Friday of the week after `today`'s (weeks start on Monday). */
export function fridayOfNextWeek(today: Date): Date {
  const weekday = (today.getDay() + 6) % 7; // Monday = 0
  return addDays(today, 7 - weekday + 4);
}

/** 17-12-2026: the date format of the app. */
export function formatDate(date: Date): string {
  return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()}`;
}

/** 17-12: the short date the plan recommendation prints. */
export function formatDayMonth(date: Date): string {
  return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}`;
}

/** Relative day -> printed date: `relativeDate(today, -8)` is the due date of an invoice 8 days overdue. */
export function relativeDate(today: Date, days: number): string {
  return formatDate(addDays(today, days));
}

export type V3DueStatus = "overdue" | "today" | "upcoming";

/** How a due date reads against `today`: the split behind «Vencida» and «Por pagar». */
export function dueStatus(today: Date, due: Date): V3DueStatus {
  const days = daysBetween(today, due);
  if (days < 0) return "overdue";
  return days === 0 ? "today" : "upcoming";
}
