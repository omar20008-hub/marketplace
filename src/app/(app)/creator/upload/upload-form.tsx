"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  Button,
  ButtonLink,
  Card,
  Field,
  FootNote,
  Input,
  PageTitle,
  Select,
  Textarea,
} from "@/components/ds";
import { uploadProduct, type UploadState } from "@/server/creator-actions";

import { useT } from "@/i18n/client";
import { msg } from "@/i18n/core";
const CATEGORIES = [
  msg("Marketing"),
  msg("Sales"),
  msg("Finance"),
  msg("Operations"),
  "HR",
  msg("Content"),
  msg("Legal"),
];

export function UploadForm() {
  const t = useT();
  const [state, formAction, pending] = useActionState<UploadState, FormData>(
    uploadProduct,
    {},
  );

  return (
    <div className="mx-auto max-w-[680px] px-5 py-5 lg:px-7">
      <nav className="text-[13px] text-ink-3">
        <Link href="/creator" className="text-ink-2 hover:text-ink">{t("Creator studio")}</Link>
        <span>{t("/ Upload")}</span>
      </nav>

      <div className="mt-4">
        <PageTitle title={t("Upload a product")} />
      </div>

      <form action={formAction} className="mt-6 flex flex-col gap-5">
        <Field label={t("Title")} required>
          <Input name="title" required placeholder={t("Instagram Publisher")} />
        </Field>

        <Field
          label={t("One line for the card")}
          hint={t("Shown on the marketplace card and nowhere else.")}
        >
          <Input
            name="summary"
            placeholder={t("Writes captions from a product page and schedules the posts.")}
          />
        </Field>

        <Field
          label={t("Description")}
          required
          hint={t("This is also the description the conversation uses to decide when to reach for your product, so write it for a reader who has never seen it.")}
        >
          <Textarea
            name="description"
            rows={4}
            required
            placeholder={t("Reads a product page, writes captions in your brand voice, schedules the posts.")}
          />
        </Field>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label={t("Category")}>
            <Select name="category" defaultValue="Operations">
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                                    {t(category)}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label={t("Action type")}
            hint={t("Write products ask the user to confirm first.")}
          >
            <Select name="actionType" defaultValue="read">
              <option value="read">{t("Read")}</option>
              <option value="write">{t("Write")}</option>
            </Select>
          </Field>
        </div>

        <Field label={t("Agent file")} required>
          <input
            type="file"
            name="file"
            accept="application/json,.json"
            required
            className="w-full rounded-row border border-line px-3 py-2 text-sm file:me-3 file:rounded-full file:border-0 file:bg-ink file:px-3 file:py-1.5 file:text-white"
          />
        </Field>

        <Card className="p-4">
          <p className="text-[13px] font-medium">{t("What the check requires")}</p>
          <ul className="mt-2 flex list-disc flex-col gap-1.5 ps-4 text-[13px] text-ink-2">
            <li>{t.rich("A fully exported n8n agent file whose first node is the callable trigger (n8n's {span} node), with its input fields declared explicitly. Anything else is refused.", { span: <span className="font-mono text-xs">{t("When Executed by Another ...")}</span> })}</li>
            <li>{t("No shell or filesystem components. Every node is checked against the allow-list.")}</li>
            <li>{t("Any credential left in the file is stripped and turned into a connection slot. Your original file is not kept.")}</li>
          </ul>
        </Card>

        {state.error ? (
          <Card tone="danger" className="p-3.5">
            <p className="text-[13px] font-medium">{t("This file was refused")}</p>
            <p className="mt-1 text-[13px] text-ink-2">{t(state.error)}</p>
          </Card>
        ) : null}

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={pending}>
            {pending ? t("Checking…") : t("Upload and check")}
          </Button>
          <ButtonLink href="/creator" tone="secondary">{t("Cancel")}</ButtonLink>
        </div>

        <FootNote>{t("Publishing happens after a reviewer approves the version. Your currently published version is unaffected while a new one is checked.")}</FootNote>
      </form>
    </div>
  );
}
