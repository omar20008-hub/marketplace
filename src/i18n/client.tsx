"use client";

import { createContext, useContext, useMemo } from "react";
import { makeTranslate, type Dictionary, type Locale, type Translate } from "./core";

type Value = { locale: Locale; t: Translate };

const I18nContext = createContext<Value>({
  locale: "en",
  t: makeTranslate("en", {}),
});

/** Put once in the root layout; client components read it with `useT()`. */
export function I18nProvider({
  locale,
  dictionary,
  children,
}: {
  locale: Locale;
  dictionary: Dictionary;
  children: React.ReactNode;
}) {
  const value = useMemo(
    () => ({ locale, t: makeTranslate(locale, dictionary) }),
    [locale, dictionary],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useT(): Translate {
  return useContext(I18nContext).t;
}

export function useLocale(): Locale {
  return useContext(I18nContext).locale;
}
