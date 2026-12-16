import { Button, Card, FootNote, Input, SectionLabel } from "@/components/ds";
import { prisma } from "@/lib/db";
import { removeFromMarketplace, removeProduct } from "@/server/admin-actions";

import { getT } from "@/i18n/server";
/**
 * Every product on the platform, with what depends on it. A product is removed by
 * typing its slug; the server refuses while anyone has installed it, run it, or it
 * still has a submission, and says how many (see removeProduct).
 */
export async function ProductsAdmin({
  saved,
  error,
  product,
  installs,
  runs,
  submissions,
}: {
  saved?: string;
  error?: string;
  product?: string;
  installs?: string;
  runs?: string;
  submissions?: string;
}) {
  const t = await getT();
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      slug: true,
      title: true,
      status: true,
      _count: { select: { installations: true, runs: true, submissions: true } },
    },
  });

  return (
    <div className="mt-5 flex flex-col gap-4">
      <SectionLabel>{t("Products")}</SectionLabel>
      <FootNote>{t("Removing a product deletes its record. The n8n template is not touched here: archive it in n8n as well. A product that someone has installed, run or submitted cannot be removed; remove those copies first.")}</FootNote>

      {saved ? <FootNote>{t("Removed {saved}. Nothing else was changed.", { saved })}</FootNote> : null}
      {error === "confirm" ? (
        <FootNote>{t("The slug did not match {product}. Nothing was removed.", { product })}</FootNote>
      ) : null}
      {error === "in_use" ? (
        <FootNote>
          {t("{product} is still in use: {installs} installation(s), {runs} run(s), {submissions} submission(s). Nothing was removed.", { product, installs, runs, submissions })}</FootNote>
      ) : null}
      {error === "unknown" ? <FootNote>{t("That product no longer exists.")}</FootNote> : null}

      {products.map((item) => {
        const inUse = item._count.installations + item._count.runs + item._count.submissions > 0;
        return (
          <Card key={item.id} className="flex flex-col gap-3 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="text-sm font-medium">{item.title}</div>
              <div className="text-xs text-ink-3">
                {t("{slug} · {status} · {installed} installed · {runs} runs · {submissions} submissions", {
                  slug: item.slug,
                  status: t(item.status.toLowerCase()),
                  installed: item._count.installations,
                  runs: item._count.runs,
                  submissions: item._count.submissions,
                })}
              </div>
            </div>

            {item.status !== "DELETED" ? (
              <form action={removeFromMarketplace} className="flex flex-wrap items-center gap-2">
                <input type="hidden" name="productId" value={item.id} />
                <Input
                  name="confirm"
                  autoComplete="off"
                  placeholder={t("Type {slug} to take it off the marketplace", { slug: item.slug })}
                  className="min-w-0 flex-1"
                  required
                />
                <Button type="submit" tone="danger" size="sm">{t("Remove from marketplace")}</Button>
              </form>
            ) : null}

            {inUse ? (
              <FootNote>{t("In use, so its record cannot be deleted. Removing it from the marketplace is enough to stop new installs and calls.")}</FootNote>
            ) : (
              <form action={removeProduct} className="flex flex-wrap items-center gap-2">
                <input type="hidden" name="productId" value={item.id} />
                <Input
                  name="confirm"
                  autoComplete="off"
                  placeholder={t("Type {slug} to delete the record", { slug: item.slug })}
                  className="min-w-0 flex-1"
                  required
                />
                <Button type="submit" tone="danger" size="sm">{t("Delete record")}</Button>
              </form>
            )}
          </Card>
        );
      })}
    </div>
  );
}
