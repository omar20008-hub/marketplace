import "server-only";
import { cookies } from "next/headers";
import { ar } from "./dictionary";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  isLocale,
  makeTranslate,
  type Locale,
  type Translate,
} from "./core";

/** The language this request is shown in: the person's choice, else Arabic. */
export async function getLocale(): Promise<Locale> {
  const stored = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(stored) ? stored : DEFAULT_LOCALE;
}

/** `t` for server components and actions: `const t = await getT();` */
export async function getT(): Promise<Translate> {
  return makeTranslate(await getLocale(), ar);
}
