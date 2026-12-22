import type { Money } from "./types";

// Pure helpers, safe to import from client components.

export function formatMoney(money: Money, locale = "en-US"): string {
  const amount = Number(money.amount);
  if (!Number.isFinite(amount)) return "";
  return new Intl.NumberFormat(locale, { style: "currency", currency: money.currencyCode }).format(amount);
}

export function formatPriceRange(min: Money, max: Money, locale = "en-US"): string {
  return min.amount === max.amount ? formatMoney(min, locale) : `From ${formatMoney(min, locale)}`;
}

/** "December 15, 2026" for an ISO date from the store. Empty when unreadable. */
export function formatShipDate(iso: string, locale = "en-US"): string {
  const time = Date.parse(iso);
  if (Number.isNaN(time)) return "";
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(time));
}
