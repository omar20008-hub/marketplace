import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { ButtonAnchor, Card, FootNote, PageTitle, SectionLabel } from "@/components/ds";
import { billingConfigured, FREE_PLAN_ID, PAID_PLAN_IDS } from "@/lib/billing";


import { getT } from "@/i18n/server";
import { fmtBytes, fmtFullDate } from "@/i18n/format";
import { msg } from "@/i18n/core";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("Plans · Builder") };
}

const NOTICES: Record<string, string> = {
  done: msg("Thank you. Your plan updates as soon as Stripe confirms the payment."),
  cancelled: msg("Checkout was cancelled. Nothing was charged."),
  not_configured: msg("Payments are not set up yet."),
  failed: msg("The payment page could not be opened. Try again in a moment."),
  unknown_plan: msg("That plan does not exist."),
};

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ billing?: string }>;
}) {
  const t = await getT();
  const { billing } = await searchParams;
  const user = await requireUser();
  const [plans, person] = await Promise.all([
    prisma.plan.findMany({ orderBy: { priceMonthly: "asc" } }),
    prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { planId: true, renewsAt: true, stripeCustomerId: true } }),
  ]);
  const configured = billingConfigured();

  return (
    <div className="mx-auto flex max-w-[960px] flex-col gap-6 px-5 py-8">
      <PageTitle title={t("Plans")} meta={t("Pay by card or Apple Pay. Cancel from the billing page at any time.")} />

      {!configured ? (
        <p role="status" className="rounded-card bg-fill px-4 py-3 text-[13px] text-ink-2">{t("Paid plans open once payments are set up. Until then every account stays on Free.")}</p>
      ) : null}

      {billing && NOTICES[billing] ? (
        <p role="status" className="rounded-card bg-fill px-4 py-3 text-[13px] text-ink-2">
          {t(NOTICES[billing])}
        </p>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => {
          const current = plan.id === person.planId;
          const paid = (PAID_PLAN_IDS as readonly string[]).includes(plan.id);
          return (
            <Card key={plan.id} className="flex flex-col gap-4 p-5">
              <div>
                <div className="text-sm font-medium">{plan.name}</div>
                <div className="mt-1 text-2xl font-semibold">
                  {plan.priceMonthly === 0 ? t("Free") : `$${plan.priceMonthly}`}
                  {plan.priceMonthly ? <span className="text-sm font-normal text-ink-3">{t("/ month")}</span> : null}
                </div>
              </div>
              <ul className="flex flex-col gap-1.5 text-[13px] text-ink-2">
                <li>{t("{n} runs a month", { n: plan.monthlyRuns.toLocaleString() })}</li>
                <li>{t("{size} of stored files", { size: fmtBytes(t, Number(plan.storageBytes)) })}</li>
                <li>{t.n("{n} Google Drive folder|{n} Google Drive folders", plan.knowledgeSources)}</li>
                <li>{t("Up to {n} indexed files", { n: plan.knowledgeFiles.toLocaleString() })}</li>
              </ul>
              <div className="mt-auto">
                {current ? (
                  <p className="text-[13px] text-ink-3">{t("Your current plan")}</p>
                ) : paid && configured ? (
                  <ButtonAnchor href={`/api/billing/checkout?plan=${plan.id}`} size="sm">{t("Choose {plan_name}", { plan_name: plan.name })}
                  </ButtonAnchor>
                ) : plan.id === FREE_PLAN_ID ? (
                  <p className="text-[13px] text-ink-3">{t("Included")}</p>
                ) : (
                  <p className="text-[13px] text-ink-3">{t("Payments open soon")}</p>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {person.stripeCustomerId ? (
        <section className="flex flex-col gap-2">
          <SectionLabel>{t("Billing")}</SectionLabel>
          <div>
            <ButtonAnchor href="/api/billing/portal" tone="secondary" size="sm">{t("Manage or cancel subscription")}</ButtonAnchor>
          </div>
          {person.renewsAt ? (
            <FootNote>{t("Renews on {date}.", { date: fmtFullDate(t, person.renewsAt) })}</FootNote>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
