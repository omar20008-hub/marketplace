import { CircleAlert, Download, FileSpreadsheet } from "lucide-react";
import {
  Badge,
  Button,
  ButtonAnchor,
  ButtonLink,
  Card,
  Input,
  Mono,
} from "@/components/ds";
import { provideInputs } from "@/server/run-actions";

import type { RunResult, StepStatus } from "@/generated/prisma";

import { getT } from "@/i18n/server";
import { fmtBytes, fmtDate, fmtDuration } from "@/i18n/format";
type Step = { idx: number; label: string; status: StepStatus; durationMs: number | null };

type Artifact = {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  backend: string;
  deliveredTo: string[];
  keepDays: number;
};

export type RunCardData = {
  id: string;
  runId: string;
  result: RunResult;
  errorType: string | null;
  message: string | null;
  startedAt: Date;
  durationMs: number | null;
  charged: boolean;
  chargeNote: string | null;
  productVersion: string;
  steps: Step[];
  artifacts: Artifact[];
  product: {
    title: string;
    slug: string;
    inputSchema: unknown;
  };
};

const stepDot: Record<StepStatus, string> = {
  DONE: "bg-ready",
  RUNNING: "bg-ink",
  QUEUED: "bg-line",
  FAILED: "bg-danger",
  SKIPPED: "bg-warn",
};

function extension(name: string) {
  const parts = name.split(".");
  return (parts.length > 1 ? parts.at(-1)! : "file").toUpperCase().slice(0, 4);
}

export async function RunCard({ run }: { run: RunCardData }) {
  const t = await getT();
  const done = run.steps.filter((step) => step.status === "DONE").length;
  const isRunning = run.result === "RUNNING";

  // Plan limit and connection blocks get the danger card from the design system.
  if (run.result === "BLOCKED") {
    const storageLimit = run.errorType === "storage limit";
    const planLimit = run.errorType === "plan limit" || storageLimit;
    return (
      <Card tone="danger" className="flex flex-col gap-3 p-4">
        <div className="flex gap-3">
          <span className="flex size-10 flex-none items-center justify-center rounded-row bg-danger-tint text-danger-ink">
            <CircleAlert size={19} strokeWidth={1.8} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium">
              {storageLimit
                ? t("Blocked — storage is full")
                : planLimit
                  ? t("Blocked — monthly run limit reached")
                  : t("Blocked — a connection needs attention")}
            </div>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-2">
              {t(run.message ?? "")}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 sm:ps-[52px]">
          {planLimit ? (
            <>
              <ButtonLink href="/pricing" size="sm">{t("See plan options")}</ButtonLink>
              <Button tone="secondary" size="sm">{t("Notify me when it resets")}</Button>
            </>
          ) : (
            <ButtonLink href="/tuning?tab=connectors" size="sm">{t("Reconnect")}</ButtonLink>
          )}
        </div>
      </Card>
    );
  }

  // The deterministic validator refused to guess. Ask for exactly what it named.
  if (run.result === "INCOMPLETE") {
    const schema = Array.isArray(run.product.inputSchema)
      ? (run.product.inputSchema as { name: string; label: string; type: string; required?: boolean; note?: string }[])
      : [];
    return (
      <Card className="flex flex-col gap-3 p-4">
        <div>
          <div className="text-sm font-medium">
            {t("{run_product_title} needs a few details", { run_product_title: run.product.title })}</div>
          <p className="mt-1 text-[13px] text-ink-2">{t(run.message ?? "")}</p>
        </div>
        <form action={provideInputs} className="flex flex-col gap-3">
          <input type="hidden" name="runId" value={run.id} />
          {schema.map((field) => (
            <label key={field.name} className="flex flex-col gap-1.5">
              <span className="text-[13px] font-medium">
                {field.label}
                {field.required !== false ? (
                  <span className="ms-1 font-normal text-ink-3">{t("· required")}</span>
                ) : field.note ? (
                  <span className="ms-1 font-normal text-ink-3">· {t(field.note)}</span>
                ) : null}
              </span>
              <Input
                name={field.name}
                type={field.type === "number" ? "number" : "text"}
                required={field.required !== false}
              />
            </label>
          ))}
          <Button type="submit" size="sm" className="self-start">{t("Run with these")}</Button>
        </form>
        <Mono>
          run {run.runId} · nothing was spent
        </Mono>
      </Card>
    );
  }

  const failed = run.result === "ERROR" || run.result === "DENIED";

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="text-xs text-ink-3">{t("Matched from your workspace")}</span>
          <span className="text-sm font-medium">{run.product.title}</span>
          <span className="text-xs text-ink-3">{t("· Agent · v{run_productVersion}", { run_productVersion: run.productVersion })}
          </span>
          <Badge tone={failed ? "blocked" : "ready"}>
            {failed ? t("Failed") : t("Ready")}
          </Badge>
          <a href={`/marketplace/${run.product.slug}`} className="ms-auto text-[13px]">{t("Change product")}</a>
        </div>

        <div className="border-t border-selected pt-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-[13px] font-medium">
              {isRunning
                ? t("Running · step {n} of {total}", { n: done + 1, total: run.steps.length })
                : run.result === "PARTIAL"
                  ? t("Partial success")
                  : run.result === "STOPPED"
                    ? t("Stopped · {reason}", { reason: run.errorType })
                    : failed
                      ? t("Failed · {reason}", { reason: run.errorType ?? "error" })
                      : t("Done")}
            </span>
            <Mono>
              started {fmtDate(t, run.startedAt)} · {fmtDuration(t, run.durationMs)}
            </Mono>
          </div>

          <ul className="mt-3 flex flex-col gap-2">
            {run.steps.map((step) => (
              <li key={step.idx} className="flex items-center gap-2.5 text-[13px]">
                <span className={`size-1.5 flex-none rounded-full ${stepDot[step.status]}`} />
                <span
                  className={
                    step.status === "QUEUED" || step.status === "SKIPPED"
                      ? "text-ink-3"
                      : "text-ink"
                  }
                >
                                    {t(step.label)}
                </span>
                {/* Synthesised steps carry no timing of their own; an empty
                    column is more honest than a row of dashes. */}
                <span className="ms-auto font-mono text-xs text-ink-3">
                  {step.status === "QUEUED"
                    ? "queued"
                    : step.status === "RUNNING"
                      ? "running"
                      : step.durationMs !== null
                        ? fmtDuration(t, step.durationMs)
                        : ""}
                </span>
              </li>
            ))}
          </ul>

          {isRunning ? (
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-dashed border-selected pt-3">
              <span className="text-xs text-ink-3">{t("We'll notify you when it finishes. Safe to close.")}</span>
              <Button tone="secondary" size="sm">{t("Cancel run")}</Button>
            </div>
          ) : null}
        </div>
      </Card>

      {run.artifacts.map((artifact) => (
        <Card key={artifact.id} className="flex flex-col gap-3 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex size-10 flex-none items-center justify-center rounded-row bg-ready-tint font-mono text-[10px] font-semibold text-ready-ink">
              {artifact.mimeType.includes("spreadsheet") ? (
                <FileSpreadsheet size={18} strokeWidth={1.8} />
              ) : (
                extension(artifact.name)
              )}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">{t("Result · saved")}</div>
              <div className="mt-0.5 truncate text-xs text-ink-3">
                {artifact.name} · {fmtBytes(t, artifact.sizeBytes)} · {t("Platform storage")}
                {artifact.deliveredTo.length > 0
                  ? ` · ${t("copy delivered to {places}", { places: artifact.deliveredTo.join(", ") })}`
                  : ""}
              </div>
            </div>
            <div className="flex gap-2">
              <ButtonAnchor
                href={`/api/artifacts/${artifact.id}`}
                target="_blank"
                rel="noopener"
                size="sm"
              >{t("Open")}</ButtonAnchor>
              <ButtonAnchor
                href={`/api/artifacts/${artifact.id}?download=1`}
                download={artifact.name}
                tone="secondary"
                size="sm"
              >
                <Download size={15} strokeWidth={1.8} />{t("Download")}</ButtonAnchor>
            </div>
          </div>
          <div className="border-t border-dashed border-selected pt-2.5">
            <Mono className="text-[11.5px] text-ink-3">
              From {run.product.title} v{run.productVersion} · run {run.runId} ·{" "}
              {fmtDate(t, run.startedAt)} · kept for {artifact.keepDays} days
            </Mono>
          </div>
        </Card>
      ))}
    </div>
  );
}
