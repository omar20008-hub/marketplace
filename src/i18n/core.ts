/**
 * Translation without a library: the English text is the key.
 *
 * `t("My Agents")` returns the Arabic entry for that exact English string, or the
 * English string itself when there is none. That is what makes the work safe to do
 * a screen at a time: an untranslated string still reads correctly in English, and
 * the coverage test lists what is missing.
 *
 * Values may use `{name}` placeholders, or be a function of the variables when a
 * count needs Arabic plural forms. Server code and the libraries underneath it keep
 * producing English; the screen that shows the text translates it, so tests of the
 * logic never depend on a language.
 */

import { createElement, Fragment, type ReactNode } from "react";

export const LOCALES = ["ar", "en"] as const;
export type Locale = (typeof LOCALES)[number];

/** Arabic is the platform's language; English is one click away. */
export const DEFAULT_LOCALE: Locale = "ar";
export const LOCALE_COOKIE = "locale";

export function isLocale(value: unknown): value is Locale {
  return value === "ar" || value === "en";
}

export function directionOf(locale: Locale): "rtl" | "ltr" {
  return locale === "ar" ? "rtl" : "ltr";
}

export type Vars = Record<string, string | number | null | undefined>;
/** A string only, so the whole dictionary can be handed to client components. */
export type Dictionary = Record<string, string>;
export type Translate = {
  (key: string, vars?: Vars): string;
  /** The language the strings come out in, for formatting dates and the like. */
  locale: Locale;
  /**
   * A count with plural forms. The key holds the two English forms, `"{n} agent|{n} agents"`;
   * the Arabic entry holds six, in the order zero|one|two|few|many|other
   * (0, 1, 2, 3-10, 11-99, 100+). `{n}` is filled in.
   */
  n: (key: string, count: number, vars?: Vars) => string;
  /**
   * A sentence with parts that are not text, such as a link: `t.rich("Open {link} now",
   * { link: <Link>…</Link> })`. The translation decides where each part goes.
   */
  rich: (key: string, parts: Record<string, ReactNode | string | number | undefined>) => ReactNode;
};

function fill(text: string, vars?: Vars): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name] ?? "") : match,
  );
}

function arabicForm(forms: string[], n: number): string {
  const mod100 = n % 100;
  const index =
    n === 0 ? 0 : n === 1 ? 1 : n === 2 ? 2 : mod100 >= 3 && mod100 <= 10 ? 3 : mod100 >= 11 ? 4 : 5;
  return forms[index] ?? forms[forms.length - 1] ?? "";
}

/**
 * Messages built on the server with numbers in them ("Try again in 3 minutes") cannot be looked
 * up by their exact text. A dictionary key that holds {placeholders} also works as a pattern:
 * "Try again in {n} minute{s}." matches that sentence and hands the parts to the Arabic text.
 */
type Pattern = { regex: RegExp; names: string[]; value: string };

const patternCache = new WeakMap<Dictionary, Pattern[]>();

function patternsOf(dictionary: Dictionary): Pattern[] {
  let list = patternCache.get(dictionary);
  if (list) return list;
  list = [];
  for (const [key, value] of Object.entries(dictionary)) {
    if (key.includes("|") || !/\{\w+\}/.test(key)) continue;
    const literal = key.replace(/\{\w+\}/g, "");
    if (literal.trim().length < 8) continue;
    const names: string[] = [];
    const source = key
      .split(/(\{\w+\})/)
      .map((piece) => {
        const name = /^\{(\w+)\}$/.exec(piece)?.[1];
        if (!name) return piece.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        names.push(name);
        return "(.*?)";
      })
      .join("");
    list.push({ regex: new RegExp(`^${source}$`, "s"), names, value });
  }
  patternCache.set(dictionary, list);
  return list;
}

export function makeTranslate(locale: Locale, dictionary: Dictionary): Translate {
  const t = ((key: string, vars?: Vars) => {
    if (locale !== "ar") return fill(key, vars);
    const exact = dictionary[key];
    if (exact !== undefined) return fill(exact, vars);
    if (!vars) {
      for (const pattern of patternsOf(dictionary)) {
        const match = pattern.regex.exec(key);
        if (!match) continue;
        const found: Vars = {};
        pattern.names.forEach((name, i) => (found[name] = dictionary[match[i + 1]] ?? match[i + 1]));
        return fill(pattern.value, found);
      }
    }
    return fill(key, vars);
  }) as Translate;
  t.locale = locale;
  t.n = (key, count, vars) => {
    const all = { ...vars, n: count };
    const entry = locale === "ar" ? dictionary[key] : undefined;
    if (entry) return fill(arabicForm(entry.split("|"), count), all);
    const [one, other = one] = key.split("|");
    return fill(count === 1 ? one : other, all);
  };
  t.rich = (key, parts) => {
    const text = (locale === "ar" ? dictionary[key] : undefined) ?? key;
    const pieces = text.split(/(\{\w+\})/);
    return createElement(
      Fragment,
      null,
      ...pieces.map((piece, index) => {
        const name = /^\{(\w+)\}$/.exec(piece)?.[1];
        const part = name && name in parts ? parts[name] : piece;
        return createElement(Fragment, { key: index }, part);
      }),
    );
  };
  return t;
}

/**
 * Marks a string that is translated later, where it is shown. Module-level labels use
 * it so the coverage test sees them: `{ label: msg("Running") }`, then `t(item.label)`.
 */
export const msg = <T extends string>(text: T): T => text;
