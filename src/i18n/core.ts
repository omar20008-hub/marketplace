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

export type Vars = Record<string, string | number>;
/** A string only, so the whole dictionary can be handed to client components. */
export type Dictionary = Record<string, string>;
export type Translate = {
  (key: string, vars?: Vars): string;
  /**
   * A count with plural forms. The key holds the two English forms, `"{n} agent|{n} agents"`;
   * the Arabic entry holds six, in the order zero|one|two|few|many|other
   * (0, 1, 2, 3-10, 11-99, 100+). `{n}` is filled in.
   */
  n: (key: string, count: number, vars?: Vars) => string;
};

function fill(text: string, vars?: Vars): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}

function arabicForm(forms: string[], n: number): string {
  const mod100 = n % 100;
  const index =
    n === 0 ? 0 : n === 1 ? 1 : n === 2 ? 2 : mod100 >= 3 && mod100 <= 10 ? 3 : mod100 >= 11 ? 4 : 5;
  return forms[index] ?? forms[forms.length - 1] ?? "";
}

export function makeTranslate(locale: Locale, dictionary: Dictionary): Translate {
  const t = ((key: string, vars?: Vars) =>
    fill((locale === "ar" ? dictionary[key] : undefined) ?? key, vars)) as Translate;
  t.n = (key, count, vars) => {
    const all = { ...vars, n: count };
    const entry = locale === "ar" ? dictionary[key] : undefined;
    if (entry) return fill(arabicForm(entry.split("|"), count), all);
    const [one, other = one] = key.split("|");
    return fill(count === 1 ? one : other, all);
  };
  return t;
}
