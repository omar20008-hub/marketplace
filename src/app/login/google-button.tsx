"use client";

import { GoogleIcon } from "./google-icon";

import { useT } from "@/i18n/client";
/**
 * "Continue with Google", on both the sign-in and the sign-up form. One route
 * serves both: it signs an existing address in and creates an account for a
 * new one. `first` puts the button above the form, so the divider goes below it.
 */
export function GoogleButton({ label, first = false }: { label: string; first?: boolean }) {
  const t = useT();
  const divider = (
    <div className="mt-6 flex items-center gap-3">
      <div className="flex-1 border-t border-selected" />
      <p className="text-xs text-ink-3">{t("or")}</p>
      <div className="flex-1 border-t border-selected" />
    </div>
  );
  return (
    <>
      {first ? null : divider}

      <a
        href="/api/oauth/google/auth/start"
        className={`${first ? "mt-8" : "mt-6"} flex w-full items-center justify-center gap-2 rounded-row border border-selected px-4 py-2.5 font-medium hover:bg-fill`}
      >
        <GoogleIcon className="h-5 w-5" />
        {label}
      </a>

      {first ? divider : null}
    </>
  );
}
