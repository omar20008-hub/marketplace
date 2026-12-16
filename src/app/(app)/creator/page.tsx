import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  FootNote,
  PageTitle,
  SectionLabel,
  Textarea,
} from "@/components/ds";

import { answerIssue, resubmit } from "@/server/creator-actions";
import type { CheckState, IssueSeverity, ProductStatus } from "@/generated/prisma";

import { getT } from "@/i18n/server";
import { fmtDate, fmtDuration, waiting } from "@/i18n/format";
import { msg, type Translate } from "@/i18n/core";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("Creator studio · Builder") };
}

const TABS = [msg("My products"), msg("Analytics"), msg("Reviews"), msg("Payouts · later")] as const;

const CHECK_TONE: Record<CheckState, "ready" | "partial" | "blocked" | "neutral"> = {
  PASSED: "ready",
  FIXED: "neutral",
  PARTIAL: "partial",
  HUMAN_REVIEW: "partial",
  FAILED: "blocked",
};

const CHECK_LABEL: Record<CheckState, string> = {
  PASSED: msg("Passed"),
  FIXED: msg("Fixed for you"),
  PARTIAL: msg("Partial"),
  HUMAN_REVIEW: msg("Human review"),
  FAILED: msg("Failed"),
};

const SEVERITY: Record<IssueSeverity, { tone: "blocked" | "partial" | "ready" | "neutral"; label: string }> = {
  BLOCKER: { tone: "blocked", label: msg("Blocker") },
  HUMAN_REVIEW: { tone: "partial", label: msg("Human review") },
  FIXED: { tone: "ready", label: msg("Fixed for you") },
  QUALITY: { tone: "neutral", label: msg("Quality") },
  POLICY: { tone: "neutral", label: msg("Policy") },
};

function statusLine(t: Translate, status: ProductStatus) {
  switch (status) {
    case "PUBLISHED":
      return t("Published");
    case "IN_REVIEW":
      return t("Under review");
    case "RESTRICTED":
      return t("Restricted · health degraded");
    case "BLOCKED_DURABILITY":
      return t("Blocked · connection has no sign-in flow");
    case "SECURITY_HOLD":
      return t("On hold · security");
    case "DRAFT":
      return t("Draft");
    default:
      return status.toLowerCase().replace(/_/g, " ");
  }
}

export default async function CreatorPage({
  searchParams,
}: {
  searchParams: Promise<{ submission?: string }>;
}) {
  const t = await getT();
  const { submission: submissionId } = await searchParams;
  const creator = await requireRole("CREATOR");

  const [products, submissions] = await Promise.all([
    prisma.product.findMany({
      where: { creatorId: creator.id },
      include: {
        _count: { select: { installations: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.submission.findMany({
      where: { creatorId: creator.id },
      include: { product: true, issues: true },
      orderBy: { submittedAt: "desc" },
    }),
  ]);

  const selected =
    submissions.find((item) => item.id === submissionId) ?? submissions[0];

  const runStats = await prisma.run.groupBy({
    by: ["productId", "result"],
    where: { productId: { in: products.map((product) => product.id) } },
    _count: { _all: true },
  });

  const successRate = new Map<string, number>();
  for (const product of products) {
    const rows = runStats.filter((row) => row.productId === product.id);
    const total = rows.reduce((sum, row) => sum + row._count._all, 0);
    const ok = rows
      .filter((row) => row.result === "SUCCESS")
      .reduce((sum, row) => sum + row._count._all, 0);
    if (total > 0) successRate.set(product.id, (ok / total) * 100);
  }

  const blockers =
    selected?.issues.filter(
      (issue) => issue.severity === "BLOCKER" || (issue.needsAnswer && !issue.answer),
    ) ?? [];

  return (
    <div className="px-5 py-5 lg:px-7">
      <PageTitle
        title={t("Creator studio")}
        actions={<ButtonLink href="/creator/upload" size="sm">{t("Upload a product")}</ButtonLink>}
      />

      <nav className="mt-4 flex gap-1 overflow-x-auto text-sm">
        {TABS.map((tab, index) => (
          <span
            key=            {t(tab)}
            className={
              index === 0
                ? "rounded-full bg-fill px-3.5 py-[7px] font-medium whitespace-nowrap text-ink"
                : "rounded-full px-3.5 py-[7px] whitespace-nowrap text-ink-3"
            }
          >
            {tab}
          </span>
        ))}
      </nav>

      <div className="mt-5 grid grid-cols-1 gap-7 lg:grid-cols-[300px_minmax(0,1fr)]">
        <div className="flex flex-col">
          <SectionLabel className="pb-2">{t("My products")}</SectionLabel>
          {products.map((product) => {
            const productSubmission = submissions.find(
              (item) => item.productId === product.id,
            );
            const failed = productSubmission?.state === "VALIDATION_FAILED";
            const issues = productSubmission?.issues.length ?? 0;
            return (
              <Link
                key={product.id}
                href={
                  productSubmission
                    ? `/creator?submission=${productSubmission.id}`
                    : "/creator"
                }
                className={
                  selected?.productId === product.id
                    ? "rounded-row bg-fill px-3 py-2.5"
                    : "rounded-row px-3 py-2.5 hover:bg-fill/60"
                }
              >
                <div className="text-sm font-medium text-ink">{product.title}</div>
                <div className="mt-0.5 text-xs text-ink-3">
                  v{failed ? productSubmission!.version : product.version} ·{" "}
                  {failed ? t("Validation failed · {n} issues", { n: issues }) : statusLine(t, product.status)}
                  {product.status === "PUBLISHED" && product.runsLast30d > 0
                    ? ` · ${product.runsLast30d.toLocaleString()} runs`
                    : ""}
                </div>
              </Link>
            );
          })}

          {products.length === 0 ? (
            <p className="px-3 py-6 text-sm text-ink-3">{t("Nothing uploaded yet.")}</p>
          ) : null}

          {products.some((product) => successRate.has(product.id)) ? (
            <div className="mt-6">
              <SectionLabel className="pb-2">{t("Run success")}</SectionLabel>
              {products
                .filter((product) => successRate.has(product.id))
                .map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between border-b border-selected py-2 text-[13px]"
                  >
                    <span className="truncate">{product.title}</span>
                    <span className="font-mono text-xs text-ink-3">
                      {t("{rate}% · {users}", {
                        rate: successRate.get(product.id)!.toFixed(0),
                        users: t.n("{n} user|{n} users", product._count.installations),
                      })}
                    </span>
                  </div>
                ))}
            </div>
          ) : null}
        </div>

        {selected ? (
          <div className="flex flex-col gap-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-ink-3">{t("Submission · v{selected_version}", { selected_version: selected.version })}
                </span>
                <h2 className="text-[15px] font-semibold">
                  {selected.product.title}
                </h2>
                <Badge
                  tone={
                    selected.state === "VALIDATION_FAILED"
                      ? "blocked"
                      : selected.state === "UNDER_REVIEW"
                        ? "partial"
                        : "ready"
                  }
                >
                  {selected.state === "VALIDATION_FAILED"
                    ? t("Validation failed")
                    : selected.state === "UNDER_REVIEW"
                      ? t("Under review")
                      : selected.state.toLowerCase().replace(/_/g, " ")}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-ink-3">
                {t("Submitted {date} · automated checks finished in {duration}", {
                  date: fmtDate(t, selected.submittedAt),
                  duration: fmtDuration(t, selected.checkDurationMs ?? 0),
                })}
                {selected.state === "UNDER_REVIEW"
                  ? ` · ${t("waiting {time}", { time: waiting(t, selected.submittedAt) })}`
                  : ""}
              </p>
            </div>

            {selected.inferenceStatus === "needs_confirmation" ? (
              <Card tone="plain" className="flex flex-col gap-2 border-warn p-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium">{t("Invocation mode and inputs were inferred, not declared")}</span>
                  <Badge tone="partial">{t("Needs confirmation")}</Badge>
                </div>
                {selected.notes ? (
                  <p className="text-[13px] leading-relaxed text-ink-2">
                    {selected.notes}
                  </p>
                ) : null}
                {selected.inputFields.length > 0 ? (
                  <p className="text-[13px] text-ink-2">
                    {t("Inferred inputs: {fields}", { fields: selected.inputFields.join(", ") })}
                  </p>
                ) : null}
                <FootNote>{t("Informational only — re-upload the file with an explicit input schema on the entry trigger to change this.")}</FootNote>
              </Card>
            ) : null}

            <div className="flex flex-wrap gap-2">
              <Check label={t("Parsing")} state={selected.parsing} />
              <Check
                label={t("Secrets")}
                state={selected.secrets}
                override={
                  selected.secretsRemoved > 0
                    ? `${selected.secretsRemoved} removed`
                    : undefined
                }
              />
              <Check label={t("Compatibility")} state={selected.compatibility} />
              <Check label={t("Security")} state={selected.security} />
              <Check label={t("Quality")} state={selected.quality} />
              <Check label={t("Policy")} state={selected.policy} />
            </div>

            {selected.issues.length > 0 ? (
              <div>
                <SectionLabel>{t("What to fix")}</SectionLabel>
                <div className="mt-2.5 flex flex-col gap-2">
                  {selected.issues.map((issue) => {
                    const severity = SEVERITY[issue.severity];
                    return (
                      <Card
                        key={issue.id}
                        tone={issue.severity === "BLOCKER" ? "danger" : "plain"}
                        className="flex flex-col gap-2 p-3.5"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-medium">{issue.title}</span>
                          <Badge tone={severity.tone}>{t(severity.label)}</Badge>
                          {issue.step ? (
                            <span className="text-xs text-ink-3">{issue.step}</span>
                          ) : null}
                        </div>
                        <p className="text-[13px] leading-relaxed text-ink-2">
                          {issue.detail}
                        </p>

                        {issue.needsAnswer ? (
                          issue.answer ? (
                            <p className="rounded-row bg-fill p-2.5 text-[13px] text-ink-2">
                              {issue.answer}
                            </p>
                          ) : (
                            <form
                              action={answerIssue}
                              className="flex flex-col gap-2"
                            >
                              <input type="hidden" name="issueId" value={issue.id} />
                              <Textarea
                                name="answer"
                                rows={2}
                                placeholder={t("Explain why this step calls this address…")}
                              />
                              <Button type="submit" size="sm" className="self-start">{t("Send to the reviewer")}</Button>
                            </form>
                          )
                        ) : null}
                      </Card>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="text-sm text-ink-2">{t("Nothing to fix. This version is with a reviewer.")}</p>
            )}

            <div className="flex flex-wrap items-center gap-3 border-t border-selected pt-4">
              <FootNote>{t("v{selected_product_version} stays published and unaffected. Existing users keep their version until they upgrade.", { selected_product_version: selected.product.version })}</FootNote>
              <div className="ms-auto flex gap-2">
                <ButtonLink href="/creator/upload" tone="secondary" size="sm">{t("Upload fixed file")}</ButtonLink>
                <form action={resubmit}>
                  <input type="hidden" name="submissionId" value={selected.id} />
                  <Button
                    type="submit"
                    size="sm"
                    tone={blockers.length > 0 ? "quiet" : "primary"}
                    disabled={blockers.length > 0}
                  >{t("Resubmit")}</Button>
                </form>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-ink-3">{t.rich("No submissions yet. {link}.", { link: <Link href="/creator/upload">{t("Upload a product")}</Link> })}</p>
        )}
      </div>
    </div>
  );
}

async function Check({
  label,
  state,
  override,
}: {
  label: string;
  state: CheckState;
  override?: string;
}) {
    const t = await getT();
  return (
    <span className="flex items-center gap-2 rounded-full border border-selected py-1.5 pe-2 ps-3 text-[13px]">
      {label}
      <Badge tone={CHECK_TONE[state]}>{t(override ?? CHECK_LABEL[state])}</Badge>
    </span>
  );
}
