"use client";

import clsx from "clsx";
import { useActionState, useState } from "react";
import { Check, Minus } from "lucide-react";
import { Button, ButtonAnchor, Card, FootNote, Input, SectionLabel } from "@/components/ds";
import { connectAccount, type ConnectState } from "@/server/account-actions";

import { useT } from "@/i18n/client";
export type Connectable = {
  credentialType: string;
  displayName: string;
  /** Set when the platform signs the user in itself (Google) instead of taking keys. */
  oauthStartUrl?: string;
  /** The name shown on that sign-in, e.g. "Google" or "Asana". */
  oauthLabel?: string;
  /** Set when the user can also sign in on the service itself (Facebook); the token form stays as the second way. */
  signInUrl?: string;
  allows: { grants: string[]; denies: string[] };
  fields: {
    name: string;
    label: string;
    description: string | null;
    secret: boolean;
    required: boolean;
  }[];
};

export function ConnectPanel({
  options,
  preselect,
}: {
  options: Connectable[];
  preselect?: string;
}) {
  const t = useT();
  const [selected, setSelected] = useState(
    options.find((item) => item.credentialType === preselect)?.credentialType ??
      options[0]?.credentialType ??
      "",
  );
  const [state, formAction, pending] = useActionState<ConnectState, FormData>(
    connectAccount,
    {},
  );

  const option = options.find((item) => item.credentialType === selected);

  return (
    <Card className="flex h-fit flex-col gap-4 p-4">
      <SectionLabel>{t("Connect an account")}</SectionLabel>

      <div className="flex flex-wrap gap-1.5">
        {options.map((item) => (
          <button
            key={item.credentialType}
            type="button"
            onClick={() => setSelected(item.credentialType)}
            className={clsx(
              "rounded-full px-3 py-1.5 text-[13px]",
              item.credentialType === selected
                ? "bg-ink text-white"
                : "border border-line hover:bg-fill",
            )}
          >
                        {t(item.displayName)}
          </button>
        ))}
      </div>

      {option ? (
        <form action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="credentialType" value={option.credentialType} />
          <input type="hidden" name="displayName" value={option.displayName} />

          <div>
            <div className="text-sm font-medium">{t(option.displayName)}</div>
            <div className="mt-2.5">
              <span className="text-xs text-ink-3">{t("What this allows")}</span>
              <ul className="mt-1.5 flex flex-col gap-1.5 text-[13px]">
                {option.allows.grants.map((grant) => (
                  <li key=                    {t(grant)} className="flex items-center gap-2">
                    <Check size={14} strokeWidth={2} className="flex-none text-ready" />
                    {grant}
                  </li>
                ))}
                {option.allows.denies.map((deny) => (
                  <li key=                    {t(deny)} className="flex items-center gap-2 text-ink-2">
                    <Minus size={14} strokeWidth={2} className="flex-none text-ink-3" />
                    {deny}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-selected pt-3">
            {option.oauthStartUrl ? (
              <p className="text-[13px] text-ink-2">
                {t("You sign in on {name}'s own page. The platform never sees your password, and you can revoke access here or from your {name} account at any time.", { name: t(option.oauthLabel ?? "the service") })}
              </p>
            ) : option.fields.length === 0 ? (
              <p className="text-[13px] text-ink-2">{t("This service needs a sign-in flow the platform does not offer yet, so it cannot be connected here.")}</p>
            ) : (
              <>
                {option.signInUrl ? (
                  <p className="text-[13px] text-ink-2">{t("Sign in on {option_displayName}'s own page and choose the Page to post to. The platform never sees your password. If you already have an access token, you can paste it below instead.", { option_displayName: option.displayName })}</p>
                ) : null}
                <label className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-medium">{t("Label this account")}</span>
                  <Input
                    name="field.accountRef"
                    placeholder={t("name@company.com")}
                    autoComplete="off"
                  />
                </label>
                {option.fields.map((field) => (
                  <label key={field.name} className="flex flex-col gap-1.5">
                    <span className="text-[13px] font-medium">
                      {field.label}
                      {field.required ? (
                        <span className="ms-1 font-normal text-ink-3">{t("· required")}</span>
                      ) : null}
                    </span>
                    <Input
                      name={`field.${field.name}`}
                      type={field.secret ? "password" : "text"}
                      autoComplete="off"
                      required={field.required && !option.signInUrl}
                    />
                    {field.description ? (
                      <span className="text-xs text-ink-3">{field.description}</span>
                    ) : null}
                  </label>
                ))}
              </>
            )}
          </div>

          <FootNote>{t("Your keys are stored in an encrypted vault and injected only at the moment a run needs them. Products never contain secrets, and creators can never see yours.")}</FootNote>

          <div>
            <span className="text-xs text-ink-3">{t("Use for")}</span>
            <div className="mt-1.5 flex gap-1.5">
              <label className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[13px] has-checked:border-ink has-checked:bg-ink has-checked:text-white">
                <input
                  type="radio"
                  name="reusable"
                  value="one"
                  className="sr-only"
                />{t("This product only")}</label>
              <label className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[13px] has-checked:border-ink has-checked:bg-ink has-checked:text-white">
                <input
                  type="radio"
                  name="reusable"
                  value="all"
                  defaultChecked
                  className="sr-only"
                />{t("Every product that asks")}</label>
            </div>
          </div>

          {state.error ? (
            <p className="text-[13px] text-danger-ink">{t(state.error)}</p>
          ) : null}
          {state.done ? (
            <p className="text-[13px] text-ready-ink">{t("Connected.")}</p>
          ) : null}

          <div className="flex justify-end gap-2">
            <Button type="reset" tone="secondary" size="sm">{t("Cancel")}</Button>
            {option.oauthStartUrl ? (
              <ButtonAnchor href={option.oauthStartUrl} size="sm">
                {t("Continue with {name}", { name: option.oauthLabel ?? t("the service") })}
              </ButtonAnchor>
            ) : option.signInUrl ? (
              <>
                <Button type="submit" tone="secondary" size="sm" disabled={pending}>
                  {pending ? t("Connecting…") : t("Connect with access token")}
                </Button>
                <ButtonAnchor href={option.signInUrl} size="sm">{t("Continue with Facebook")}</ButtonAnchor>
              </>
            ) : (
              <Button
                type="submit"
                size="sm"
                disabled={pending || option.fields.length === 0}
              >
                {pending ? t("Connecting…") : t("Continue to {name}", { name: option.displayName })}
              </Button>
            )}
          </div>
        </form>
      ) : null}
    </Card>
  );
}
