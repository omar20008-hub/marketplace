import type { Translate } from "./core";

/**
 * Dates, durations, sizes and "how long ago" in the reader's language. The functions
 * in lib/readiness stay English for the logic and the tests; screens use these.
 *
 * Digits stay Western (0-9) in Arabic: ids, versions and amounts in the same table
 * are Western, and mixing the two numerals in one row reads worse than either.
 */

const tag = (t: Translate) => (t.locale === "ar" ? "ar-u-nu-latn" : "en-GB");

export function fmtDate(t: Translate, date: Date | null | undefined) {
  if (!date) return "—";
  return new Intl.DateTimeFormat(tag(t), {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(date);
}

export function fmtDay(t: Translate, date: Date | null | undefined) {
  if (!date) return "—";
  return new Intl.DateTimeFormat(tag(t), { day: "numeric", month: "short", timeZone: "UTC" }).format(date);
}

export function fmtClock(t: Translate, date: Date) {
  return new Intl.DateTimeFormat(tag(t), {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }).format(date);
}

/** A local time such as "10:42 PM", in the viewer's own zone (only for client components). */
export function fmtLocalTime(t: Translate, date: Date) {
  return date.toLocaleTimeString(tag(t));
}

export function fmtLocalDate(t: Translate, date: Date) {
  return date.toLocaleDateString(tag(t));
}

export function fmtBytes(t: Translate, bytes: number) {
  if (bytes >= 1_000_000_000) return t("{n} GB", { n: (bytes / 1_000_000_000).toFixed(1) });
  if (bytes >= 1_000_000) return t("{n} MB", { n: (bytes / 1_000_000).toFixed(1) });
  if (bytes >= 1_000) return t("{n} KB", { n: (bytes / 1_000).toFixed(0) });
  return t("{n} B", { n: bytes });
}

export function fmtDuration(t: Translate, ms: number | null | undefined) {
  if (!ms && ms !== 0) return "—";
  if (ms < 1000) return t("{n}ms", { n: ms });
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) return t("{n}s", { n: seconds });
  return t("{m}m {s}s", { m: Math.floor(seconds / 60), s: String(seconds % 60).padStart(2, "0") });
}

export function agoDays(t: Translate, date: Date | null | undefined, now = new Date()) {
  if (!date) return "—";
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / 86_400_000);
  if (days <= 0) return t("{n}h ago", { n: Math.max(1, Math.floor(diff / 3_600_000)) });
  if (days === 1) return t("1d ago");
  if (days < 30) return t("{n}d ago", { n: days });
  return t.n("{n} month ago|{n} months ago", Math.round(days / 30));
}

export function agoTime(t: Translate, date: Date | null | undefined, now = new Date()) {
  if (!date) return "—";
  const minutes = Math.floor((now.getTime() - date.getTime()) / 60_000);
  if (minutes < 1) return t("just now");
  if (minutes < 60) return t("{n} min ago", { n: minutes });
  return agoDays(t, date, now);
}

export function waiting(t: Translate, date: Date, now = new Date()) {
  const hours = Math.floor((now.getTime() - date.getTime()) / 3_600_000);
  if (hours < 24) return t("{n}h", { n: Math.max(1, hours) });
  return t("{n}d", { n: Math.floor(hours / 24) });
}

export function fmtFullDate(t: Translate, date: Date) {
  return new Intl.DateTimeFormat(tag(t), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(date);
}
