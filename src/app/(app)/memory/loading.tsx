
import { getT } from "@/i18n/server";export default async function Loading() {
  const t = await getT();
  return (
    <div className="p-8 text-sm text-ink-3" role="status">{t("Loading…")}</div>
  );
}
