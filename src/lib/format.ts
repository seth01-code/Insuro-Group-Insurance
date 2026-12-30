const naira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

const nairaCompact = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  notation: "compact",
  maximumFractionDigits: 1,
});

/** ₦1,250,000 */
export function money(n: number) {
  return naira.format(n);
}

/** ₦1.3M */
export function moneyShort(n: number) {
  return nairaCompact.format(n);
}

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Africa/Lagos",
});

const dateTimeFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Africa/Lagos",
});

/** 4 Jul 2026 */
export function date(iso: string) {
  return dateFmt.format(new Date(iso));
}

/** 4 Jul 2026, 14:05 */
export function dateTime(iso: string) {
  return dateTimeFmt.format(new Date(iso));
}

/** Masks all but the last 4 digits: ••••••• 4821 */
export function mask(value: string, visible = 4) {
  const digits = value.replace(/\s+/g, "");
  return `${"•".repeat(Math.max(0, digits.length - visible))}${digits.slice(-visible)}`;
}

/** Whole days between two ISO dates (b − a) */
export function daysBetween(a: string, b: string) {
  return Math.round(
    (new Date(b).getTime() - new Date(a).getTime()) / 86_400_000,
  );
}

/**
 * The mock data is written relative to this fixed "today" so the demo always
 * shows the same due dates, ages and expiries regardless of the real date.
 */
export const TODAY = "2026-12-29T09:00:00.000Z";
