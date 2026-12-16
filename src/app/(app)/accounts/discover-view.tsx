import Link from "next/link";
import { Plus } from "lucide-react";
import { Badge, Card, Meta, SectionLabel } from "@/components/ds";
import { CATALOG, type CatalogEntry } from "@/lib/connectors/catalog";
import { BrandMark } from "./brand-mark";

import { getT } from "@/i18n/server";
/**
 * Every tool the platform lists. Connectable ones link into the Connect panel on
 * My Connectors; the rest are listed as coming soon. Search is a plain GET form, so it
 * works without script and survives a reload.
 */
export async function DiscoverView({
  q,
  available,
  connectedTypes,
}: {
  q: string;
  /** The credentialTypes the platform can connect today. */
  available: Set<string>;
  /** The credentialTypes this person already has a live connection for. */
  connectedTypes: Set<string>;
}) {
  const t = await getT();
  const needle = q.trim().toLowerCase();
  const entries = CATALOG.filter(
    (entry) =>
      !needle ||
      entry.name.toLowerCase().includes(needle) ||
      entry.by.toLowerCase().includes(needle) ||
      entry.description.toLowerCase().includes(needle),
  );

  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-center gap-3">
        <SectionLabel>{t("All connectors")}</SectionLabel>
        <Meta>{entries.length}</Meta>
        <form action="/tuning" method="get" className="ms-auto w-full sm:w-72">
          <input type="hidden" name="tab" value="discover" />
          <input type="hidden" name="kind" value="connector" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder={t("Search connectors")}
            aria-label={t("Search connectors")}
            className="h-9 w-full rounded-row border border-line bg-canvas px-3 text-[13px] outline-none focus:border-ink-3"
          />
        </form>
      </div>

      {entries.length === 0 ? (
        <p className="mt-6 text-[13px] text-ink-3">{t("No connector matches “{q}”.", { q })}</p>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {entries.map((entry) => (
            <DiscoverCard
              key={entry.name}
              entry={entry}
              state={stateOf(entry, available, connectedTypes)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

type CardState = "connected" | "connect" | "soon";

function stateOf(
  entry: CatalogEntry,
  available: Set<string>,
  connectedTypes: Set<string>,
): CardState {
  if (entry.credentialType && connectedTypes.has(entry.credentialType)) return "connected";
  if (entry.href) return "connect";
  if (entry.credentialType && available.has(entry.credentialType)) return "connect";
  return "soon";
}

async function DiscoverCard({ entry, state }: { entry: CatalogEntry; state: CardState }) {
  const t = await getT();
  const href =
    entry.href ??
    (entry.credentialType ? `/tuning?tab=connectors&connect=${entry.credentialType}` : undefined);

  return (
    <Card className="flex items-start gap-3 p-4">
      <BrandMark slug={entry.slug} initials={entry.initials} />
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium">{entry.name}</div>
        <div className="mt-0.5 text-[13px] text-ink-2">{t(entry.description)}</div>
        <div className="mt-1 text-xs text-ink-3">{t("by {entry_by}", { entry_by: entry.by })}</div>
      </div>
      {state === "connected" ? (
        <Badge tone="ready">{t("Connected")}</Badge>
      ) : state === "connect" && href ? (
        <Link
          href={href}
          aria-label={t("Connect {name}", { name: entry.name })}
          title={t("Connect {name}", { name: entry.name })}
          className="flex size-8 flex-none items-center justify-center rounded-row border border-line hover:bg-fill"
        >
          <Plus size={16} strokeWidth={2} />
        </Link>
      ) : (
        <Badge>{t("Soon")}</Badge>
      )}
    </Card>
  );
}
