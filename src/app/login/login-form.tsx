"use client";

import { useActionState, useState } from "react";
import { Button, Field, Input } from "@/components/ds";
import { login, type LoginState } from "@/server/auth-actions";
import Link from "next/link";
import { GoogleButton } from "./google-button";

import { useT } from "@/i18n/client";
export function LoginForm() {
  const t = useT();
  const [state, formAction, pending] = useActionState<LoginState, FormData>(
    login,
    {},
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <>
      <GoogleButton first label={t("Sign in with Google")} />

      <form action={formAction} className="mt-6 flex flex-col gap-4">
        <Field label={t("Email")}>
          <Input
            name="email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>
        <Field label={t("Password")}>
          <Input
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>

        {state.error ? (
          <p className="text-[13px] text-danger-ink">{t(state.error)}</p>
        ) : null}

        <Button type="submit" disabled={pending} className="mt-1 w-full">
          {pending ? t("Signing in…") : t("Sign in")}
        </Button>
      </form>

      <p className="mt-6 text-center text-[13px] text-ink-2">{t.rich("New to Builder? {link}", { link: <Link href="/signup" className="font-medium text-link-ink hover:underline">{t("Create an account")}</Link> })}
      </p>
    </>
  );
}
