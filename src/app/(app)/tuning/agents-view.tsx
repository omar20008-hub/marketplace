import Link from "next/link";
import { CircleAlert } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import {
  Button,
  ButtonLink,
  Card,
  Divider,
  FootNote,
  SectionLabel,
} from "@/components/ds";
import { ProductGlyph } from "@/components/app/product-glyph";
import { runFromWorkspace } from "@/server/run-actions";
import { UninstallButton } from "./uninstall-button";
import { readinessFor } from "@/lib/readiness";
import { isOnDemand } from "@/lib/invocation-mode";

import { getT } from "@/i18n/server";
import { agoDays, fmtBytes, fmtDay } from "@/i18n/format";
type Tab = "all" | "attention" | "favourites";

/** The "My agents" view of Tuning: what the person has added, and what needs them. */
export async function AgentsView({ filter }: { filter?: string }) {
  const t = await getT();
  // Anything other than the two named filters falls back to "all".
  const tab: Tab = filter === "attention" || filter === "favourites" ? filter : "all";
  const user = await requireUser();

  const monthStart = new Date(
    Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1),
  );

  const [
    installations,
    accounts,
    runCounts,
    runsThisMonth,
    storage,
    schedules,
    artifactCount,
  ] = await Promise.all([
    prisma.installation.findMany({
      where: {
        userId: user.id,
        status: { in: ["ACTIVE", "PARTIAL", "DISABLED"] },
      },
      include: { product: { include: { requirements: true } } },
      orderBy: { installedAt: "asc" },
    }),
    prisma.connector.findMany({
      where: { userId: user.id, status: { not: "REVOKED" } },
    }),
    prisma.run.groupBy({
      by: ["installationId"],
      where: { userId: user.id },
      _count: { _all: true },
    }),
    prisma.run.count({
      where: { userId: user.id, startedAt: { gte: monthStart }, charged: true },
    }),
    prisma.artifact.aggregate({
      where: { run: { userId: user.id } },
      _sum: { sizeBytes: true },
    }),
    prisma.schedule.count({ where: { userId: user.id } }),
    prisma.artifact.count({ where: { run: { userId: user.id } } }),
  ]);

  const runsBy = new Map(
    runCounts.map((row) => [row.installationId, row._count._all]),
  );

  const rows = installations.map((installation) => ({
    installation,
    readiness: readinessFor({
      productStatus: installation.product.status,
      requirements: installation.product.requirements,
      accounts,
      installed: true,
      installationStatus: installation.status,
    }),
    runs: runsBy.get(installation.id) ?? 0,
  }));

  const attention = rows.filter(
    (row) =>
      row.readiness.tone === "partial" ||
      row.readiness.tone === "blocked" ||
      row.installation.product.status === "RESTRICTED",
  );

  const visible = rows.filter((row) => {
    switch (tab) {
      case "attention":
        return attention.includes(row);
      case "favourites":
        return row.installation.favourite;
      default:
        return true;
    }
  });

  const usedBytes = storage._sum.sizeBytes ?? 0;
  const quotaBytes = Number(user.plan.storageBytes);

  const TABS: { key: Tab; label: string; badge?: number }[] = [
    { key: "all", label: t("All") },
    { key: "attention", label: t("Needs attention"), badge: attention.length },
    { key: "favourites", label: t("Favourites") },
  ];

  return (
    <div className="px-5 py-5 lg:px-7">
      <p className="text-[13px] text-ink-3">
        {t("{agents} · {attention} need attention", {
          agents: t.n("{n} agent|{n} agents", rows.length),
          attention: attention.length,
        })}
      </p>

      {/* Tabs only help once there is something to filter by. */}
      {attention.length > 0 ||
      rows.some((row) => row.installation.favourite) ||
      tab !== "all" ? (
        <nav className="mt-4 flex gap-1 overflow-x-auto text-sm">
          {TABS.map((item) => (
            <Link
              key={item.key}
              href={
                item.key === "all" ? "/tuning" : `/tuning?filter=${item.key}`
              }
              className={
                item.key === tab
                  ? "flex items-center gap-1.5 rounded-full bg-fill px-3.5 py-[7px] font-medium whitespace-nowrap text-ink"
                  : "flex items-center gap-1.5 rounded-full px-3.5 py-[7px] whitespace-nowrap text-ink-2 hover:text-ink"
              }
            >
              {item.label}
              {item.badge ? (
                <span className="text-xs text-ink-3">{item.badge}</span>
              ) : null}
            </Link>
          ))}
        </nav>
      ) : null}

      <div className="mt-5 grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="flex flex-col gap-7">
          {tab !== "favourites" && attention.length > 0 ? (
            <section>
              <SectionLabel>{t("Needs attention")}</SectionLabel>
              <div className="mt-2.5 flex flex-col gap-2">
                {attention.map(({ installation, readiness }) => (
                  <Card
                    key={installation.id}
                    tone="danger"
                    className="flex flex-wrap items-center gap-3 p-3.5"
                  >
                    <span className="flex size-10 flex-none items-center justify-center rounded-row bg-danger-tint text-danger-ink">
                      <CircleAlert size={18} strokeWidth={1.8} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium">
                        {installation.product.title}
                        <span className="font-normal text-ink-3">
                          {" "}{t("· Agent · v{installation_pinnedVersion}", { installation_pinnedVersion: installation.pinnedVersion })}
                        </span>
                      </div>
                      {/* A connection problem outranks a restriction note: one
                          stops the next run, the other only stops new installs. */}
                      <p className="mt-0.5 text-[13px] leading-snug text-ink-2">
                        {readiness.missing.length > 0
                          ? `${readiness.missing.join(", ")} needs your attention.`
                          : (installation.attentionNote ??
                            installation.product.restrictionNote)}
                      </p>
                    </div>
                    {readiness.missing.length > 0 ? (
                      <ButtonLink href="/tuning?tab=connectors" size="sm">{t("Reconnect")}</ButtonLink>
                    ) : (
                      <ButtonLink
                        href={`/marketplace/${installation.product.slug}`}
                        tone="secondary"
                        size="sm"
                      >{t("Details")}</ButtonLink>
                    )}
                  </Card>
                ))}
              </div>
            </section>
          ) : null}

          {visible.length > 0 ? (
            <ProductList title={t("My Agents")} rows={visible} />
          ) : null}

          {visible.length === 0 ? (
            <p className="py-12 text-center text-sm text-ink-3">{t.rich("Nothing here yet. {link}.", { link: <Link href="/tuning?tab=discover">{t("Discover agents")}</Link> })}</p>
          ) : null}
        </div>

        <aside className="flex flex-col gap-5">
          <Card className="flex flex-col gap-3 p-4">
            <div className="flex items-center justify-between">
              <SectionLabel>{t("Plan")}</SectionLabel>
              <span className="text-[13px] font-medium">{user.plan.name}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-ink-3">
              <button
                type="button"
                className="text-link hover:text-link-strong"
              >{t("Manage")}</button>
              <span>
                {t("Renews {date}", { date: user.renewsAt ? fmtDay(t, user.renewsAt) : "—" })}
              </span>
            </div>

            <Divider />

            <Meter
              label={t("Runs this month")}
              value={`${runsThisMonth.toLocaleString()} of ${user.plan.monthlyRuns.toLocaleString()}`}
              ratio={runsThisMonth / user.plan.monthlyRuns}
            />
            <Meter
              label={t("Storage")}
              value={`${fmtBytes(t, usedBytes)} of ${fmtBytes(t, quotaBytes)}`}
              ratio={usedBytes / quotaBytes}
            />
            <div className="flex items-baseline justify-between">
              <span className="text-[13px]">{t("Credits")}</span>
              <span className="text-[13px] font-medium">
                {user.credits.toLocaleString()}
              </span>
            </div>
            <FootNote>{t("Spent only when you pick a specific model. Running out never stops your plan's normal use.")}</FootNote>
          </Card>

          <div>
            <SectionLabel>{t("Also here")}</SectionLabel>
            <div className="mt-2 flex flex-col">
              <RailLink
                href="/tuning?tab=connectors"
                label={t("Connectors")}
                value={String(
                  accounts.filter((a) => a.status !== "PENDING").length,
                )}
              />
              <RailLink
                href="/admin?view=results"
                label={t("Results")}
                value={`${artifactCount} files`}
              />
              <RailLink
                href="/admin?view=results&section=schedules"
                label={t("Schedules")}
                value={String(schedules)}
              />
              <RailLink href="/tuning?tab=connectors" label={t("Settings")} value="" />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

async function ProductList({
  title,
  rows,
}: {
  title: string;
  rows: {
    installation: {
      id: string;
      favourite: boolean;
      lastRunAt: Date | null;
      activationStatus: string;
      product: {
        slug: string;
        title: string;
        category: string;
        ratingAvg: number;
        invocationMode: string;
        usesKnowledge: boolean;
        usesPosts: boolean;
      };
    };
    readiness: {
      tone:
        | "ready"
        | "partial"
        | "plan"
        | "blocked"
        | "restricted"
        | "platform"
        | "neutral";
      label: string;
    };
    runs: number;
  }[];
}) {
  const t = await getT();
  return (
    <section>
      <div className="flex items-baseline gap-2">
        <SectionLabel>{title}</SectionLabel>
        <span className="text-xs text-ink-3">· {rows.length}</span>
      </div>
      <div className="mt-2.5 flex flex-col">
        {rows.map(({ installation, readiness, runs }) => (
          <div
            key={installation.id}
            className="flex flex-wrap items-center gap-3 border-b border-selected py-3"
          >
            <ProductGlyph category={installation.product.category} size={40} />
            <div className="min-w-0 flex-1">
              <Link
                href={`/marketplace/${installation.product.slug}`}
                className="text-sm font-medium text-ink hover:underline"
              >
                {installation.product.title}
              </Link>
              <div className="mt-0.5 text-xs text-ink-3">
                                {t(readiness.label)}
                {runs > 0 ? ` · ${runs} run${runs === 1 ? "" : "s"}` : ""}
                {installation.lastRunAt
                  ? ` · ran ${agoDays(t, installation.lastRunAt)}`
                  : ""}
                {installation.product.ratingAvg > 0
                  ? ` · ${installation.product.ratingAvg.toFixed(1)} ★`
                  : ""}
              </div>
            </div>

            {readiness.tone === "ready" &&
            !isOnDemand(installation.product.invocationMode) ? (
              installation.activationStatus === "activation_failed" ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-danger-tint px-3 py-1.5 text-[13px] font-medium text-danger-ink">
                  <CircleAlert size={14} strokeWidth={2} />{t("Activation failed — needs review")}</span>
              ) : (
                <span className="inline-flex items-center rounded-full bg-fill px-3 py-1.5 text-[13px] text-ink-2">{t("Runs automatically")}</span>
              )
            ) : readiness.tone === "ready" ? (
              <form action={runFromWorkspace}>
                <input
                  type="hidden"
                  name="installationId"
                  value={installation.id}
                />
                <Button type="submit" size="sm">{t("Run")}</Button>
              </form>
            ) : (
              <ButtonLink
                href={`/marketplace/${installation.product.slug}/setup`}
                tone="secondary"
                size="sm"
              >{t("Finish setup")}</ButtonLink>
            )}

            {installation.product.usesKnowledge ? (
              <ButtonLink
                href={`/workspace/${installation.id}/files`}
                tone="secondary"
                size="sm"
              >{t("Files")}</ButtonLink>
            ) : null}

            {installation.product.usesPosts ? (
              <ButtonLink
                href={`/workspace/${installation.id}/posts`}
                tone="secondary"
                size="sm"
              >{t("Posts")}</ButtonLink>
            ) : null}

            <UninstallButton
              installationId={installation.id}
              title={installation.product.title}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

function Meter({
  label,
  value,
  ratio,
}: {
  label: string;
  value: string;
  ratio: number;
}) {
  const pct = Math.min(100, Math.max(0, ratio * 100));
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        <span className="text-[13px]">{label}</span>
        <span className="text-[13px] text-ink-2">{value}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-fill">
        <div
          className={pct >= 90 ? "h-full bg-warn" : "h-full bg-ink"}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function RailLink({
  href,
  label,
  value,
}: {
  href: string;
  label: string;
  value: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between border-b border-selected py-2.5 text-[13px] text-ink hover:text-link"
    >
      <span>{label}</span>
      <span className="text-ink-3">{value}</span>
    </Link>
  );
}
