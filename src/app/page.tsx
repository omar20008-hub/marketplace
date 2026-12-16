import Link from "next/link";
import type { Metadata } from "next";
import { ChevronDown, Sparkles } from "lucide-react";
import { prisma } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { Badge, ButtonLink } from "@/components/ds";
import { ProductGlyph } from "@/components/app/product-glyph";
import { Composer } from "@/components/app/composer";
import { AppShell } from "@/components/app/app-shell";
import { GuestChat } from "@/components/app/guest-chat";
import { readinessFor } from "@/lib/readiness";

import { getT } from "@/i18n/server";
import { agoDays } from "@/i18n/format";
import { msg } from "@/i18n/core";
export async function generateMetadata(): Promise<Metadata> {
  const user = await currentUser();
  return {
    title: user
      ? "New task · Builder"
      : "Builder · Agents and products you can run",
  };
}

const SUGGESTIONS = [
  msg("Summarise this week's sales and send it to Teams"),
  msg("Turn this spreadsheet into an expense report"),
  msg("Draft 10 captions from our product page"),
];

export default async function HomePage() {
  const t = await getT();
  const user = await currentUser();

  // A visitor gets the same page as a member: the chat. What they cannot do is run something
  // they own, so there is no workspace row, and the chat is not saved.
  if (!user) {
    return (
      <AppShell>
        <div className="flex min-h-full flex-col">
          <header className="flex h-14 items-center justify-between px-4 md:pe-4 md:ps-5">
            <div className="flex h-9 items-center gap-1.5 rounded-row px-2.5 text-base font-medium">Builder</div>
            <ButtonLink href="/login" tone="primary" size="sm" className="h-[34px]">
              {t("Log in")}
            </ButtonLink>
          </header>

          <div className="flex flex-1 flex-col items-center px-5 pt-12 pb-16 md:px-10 md:pt-24">
            <h1 className="text-center text-[30px] leading-tight font-medium tracking-[-0.02em]">{t("What do you want to get done?")}</h1>
            <p className="mt-2.5 max-w-[520px] text-center text-[15px] text-ink-2">{t("Ask anything, or describe a task…")}</p>

            <GuestChat className="mt-8" suggestions={SUGGESTIONS.map((text) => t(text))} />

            <Link href="/tuning?tab=discover" className="mt-6 text-[13px]">
              {t("Browse the Marketplace")}
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  const [installations, accounts, runCounts] = await Promise.all([
    prisma.installation.findMany({
      where: { userId: user.id, status: { in: ["ACTIVE", "PARTIAL"] } },
      include: { product: { include: { requirements: true } } },
      orderBy: { lastRunAt: "desc" },
    }),
    prisma.connector.findMany({ where: { userId: user.id } }),
    prisma.run.groupBy({
      by: ["installationId"],
      where: { userId: user.id },
      _count: { _all: true },
    }),
  ]);

  const runsByInstallation = new Map(
    runCounts.map((row) => [row.installationId, row._count._all]),
  );

  const cards = installations.map((installation) => {
    const readiness = readinessFor({
      productStatus: installation.product.status,
      requirements: installation.product.requirements,
      accounts,
      installed: true,
      installationStatus: installation.status,
    });
    return { installation, readiness };
  });

  const ready = cards.filter((card) => card.readiness.tone === "ready");

  return (
    <AppShell>
      <div className="flex min-h-full flex-col">
        <header className="flex h-14 items-center justify-between px-4 md:pe-4 md:ps-5">
          <div className="flex h-9 items-center gap-1.5 rounded-row px-2.5 text-base font-medium">{t.rich("Builder {span}", { span: <span className="font-normal text-ink-3">{t("Auto")}</span> })}
            <ChevronDown size={16} strokeWidth={1.8} className="text-ink-3" />
          </div>
          <ButtonLink href="/tuning" tone="upgrade" size="sm" className="h-[34px]">
            <Sparkles size={15} strokeWidth={1.8} />{t("Upgrade to Team")}</ButtonLink>
        </header>

        <div className="flex flex-1 flex-col items-center px-5 pt-12 pb-16 md:px-10 md:pt-24">
          <h1 className="text-center text-[30px] leading-tight font-medium tracking-[-0.02em]">{t("What do you want to get done?")}</h1>
          <p className="mt-2.5 max-w-[520px] text-center text-[15px] text-ink-2">{t("Describe the task. We match it to an agent you already own, or suggest one from Discover.")}</p>

          <Composer
            className="mt-8"
            suggestions={SUGGESTIONS.map((text) => t(text))}
            products={installations.map((installation) => ({
              id: installation.id,
              title: installation.product.title,
            }))}
          />

          <p className="mt-2.5 text-xs text-ink-3">{t("Routine runs are included in your plan. Choosing a specific model spends credits.")}</p>

          <div className="mt-7 w-full max-w-[720px]">
            <div className="flex items-baseline justify-between px-1 pb-3">
              <span className="text-[13px] font-medium text-ink-2">{t("In your workspace · ready to run")}{" "}
                <span className="font-normal text-ink-3">{ready.length}</span>
              </span>
              <Link href="/tuning" className="text-[13px]">{t("See all")}</Link>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {cards.slice(0, 3).map(({ installation, readiness }) => (
                <Link
                  key={installation.id}
                  href={`/marketplace/${installation.product.slug}`}
                  className="flex flex-col gap-2.5 rounded-card border border-selected p-3.5 hover:border-line"
                >
                  <div className="flex items-center justify-between">
                    <ProductGlyph category={installation.product.category} />
                    <Badge tone={readiness.tone}>
                      {readiness.tone === "partial"
                        ? `${readiness.missing.length} setup`
                        : t(readiness.label)}
                    </Badge>
                  </div>
                  <div>
                    <div className="text-sm font-medium">
                      {installation.product.title}
                    </div>
                    <div className="mt-0.5 text-xs text-ink-3">
                      {readiness.tone === "partial"
                        ? t("Connect {name} to run", { name: readiness.missing[0] })
                        : t("Agent · {name}", {
                            name:
                              (runsByInstallation.get(installation.id) ?? 0) > 1
                                ? t("{n} runs", { n: runsByInstallation.get(installation.id) })
                                : t("last run {when}", { when: agoDays(t, installation.lastRunAt) }),
                          })}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
