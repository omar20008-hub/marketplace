"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Loader2 } from "lucide-react";
import { Badge, Button } from "@/components/ds";
import { FolderPicker, type PickedFolder } from "@/components/app/folder-picker";
import {
  attachFolder,
  removeSource,
  retryFile,
  tryFileNow,
  leaveOutFile,
  useFileAgain,
  tryFileAgain,
  syncNow,
  type KnowledgeActionState,
} from "@/server/knowledge/actions";

import { T, useT } from "@/i18n/client";
import { msg, type Translate } from "@/i18n/core";
/** Re-reads the page every few seconds while files are still being processed. */
export function AutoRefresh({ active }: { active: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => router.refresh(), 4000);
    return () => clearInterval(timer);
  }, [active, router]);
  return null;
}

export function SourceStatus({
  status,
  busy,
  failed = 0,
}: {
  status: string;
  busy: boolean;
  failed?: number;
}) {
  // <T> rather than the hook: tests call this function directly and read the tree it returns.
  if (status === "NEEDS_RECONNECT") return <Badge tone="blocked"><T text={msg("Needs reconnect")} /></Badge>;
  if (status === "PAUSED") return <Badge tone="neutral"><T text={msg("Paused")} /></Badge>;
  if (busy) {
    return (
      <Badge tone="partial">
        <Loader2 size={12} className="animate-spin" />
        <T text={msg("Syncing")} />
      </Badge>
    );
  }
  // Nothing is in flight, but "up to date" is not the whole truth with files that failed.
  if (failed > 0) return <Badge tone="partial"><T text={msg("{failed} failed")} vars={{ failed }} /></Badge>;
  return <Badge tone="ready"><T text={msg("Up to date")} /></Badge>;
}

const FILE_BADGE: Record<string, { tone: "ready" | "partial" | "blocked" | "neutral"; label: string }> = {
  READY: { tone: "ready", label: msg("Ready") },
  PENDING: { tone: "partial", label: msg("Waiting") },
  INDEXING: { tone: "partial", label: msg("Reading") },
  FAILED: { tone: "blocked", label: msg("Failed") },
  UNSUPPORTED: { tone: "neutral", label: msg("Skipped") },
};

export function FileRow({
  file,
}: {
  file: {
    id: string;
    name: string;
    path: string | null;
    url: string | null;
    status: string;
    error: string | null;
    chunks: number;
    /** When the queue will try a waiting file again, if it is backing off. */
    nextTry?: Date | null;
  };
}) {
  const t = useT();
  const badge = FILE_BADGE[file.status] ?? FILE_BADGE.UNSUPPORTED;
  return (
    <li className="flex flex-wrap items-center gap-3 border-b border-selected px-3 py-2.5 last:border-b-0">
      <FileText size={16} strokeWidth={1.8} className="flex-none text-ink-3" />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm">
          {file.url ? (
            <a href={file.url} target="_blank" rel="noreferrer noopener" className="hover:underline">
              {file.name}
            </a>
          ) : (
            file.name
          )}
        </div>
        {file.path || file.error ? (
          <div className="truncate text-xs text-ink-3">
            {t(file.error ?? file.path ?? "")}
            {file.status === "PENDING" && file.error && file.nextTry ? ` ${nextTryText(t, file.nextTry)}` : ""}
          </div>
        ) : null}
      </div>
      {file.status === "PENDING" ? (
        <form action={tryFileNow}>
          <input type="hidden" name="fileId" value={file.id} />
          <Button type="submit" size="sm" tone="secondary">{t("Try now")}</Button>
        </form>
      ) : null}
      {["READY", "PENDING", "FAILED"].includes(file.status) ? (
        <form action={leaveOutFile}>
          <input type="hidden" name="fileId" value={file.id} />
          <Button type="submit" size="sm" tone="secondary">{t("Leave out")}</Button>
        </form>
      ) : null}
      {file.status === "UNSUPPORTED" && file.error === EXCLUDED_BY_USER_TEXT ? (
        <form action={useFileAgain}>
          <input type="hidden" name="fileId" value={file.id} />
          <Button type="submit" size="sm" tone="secondary">{t("Use again")}</Button>
        </form>
      ) : null}
      {file.status === "UNSUPPORTED" && file.error && !NOT_RETRYABLE.includes(file.error) ? (
        <form action={tryFileAgain}>
          <input type="hidden" name="fileId" value={file.id} />
          <Button type="submit" size="sm" tone="secondary">{t("Try again")}</Button>
        </form>
      ) : null}
      {file.status === "FAILED" ? (
        <form action={retryFile}>
          <input type="hidden" name="fileId" value={file.id} />
          <Button type="submit" size="sm" tone="secondary">{t("Retry")}</Button>
        </form>
      ) : null}
      <Badge tone={badge.tone}>{t(badge.label)}</Badge>
    </li>
  );
}

/** Must match EXCLUDED_BY_USER in the indexer (a client file cannot import it: that module is server-only). */
const EXCLUDED_BY_USER_TEXT = msg("Left out because you chose to.");

/** Skipped for a reason reading again cannot change: left out on purpose, a scratch file, a type that cannot be read. Must match drive.ts and indexer.ts (server-only modules). */
const NOT_RETRYABLE: readonly string[] = [EXCLUDED_BY_USER_TEXT, msg("A temporary file, so it is not indexed."), msg("This file type cannot be read yet.")];

function nextTryText(t: Translate, at: Date): string {
  const minutes = Math.ceil((at.getTime() - Date.now()) / 60_000);
  if (minutes <= 1) return t("Next try within a minute.");
  if (minutes < 90) return t("Next try in about {n} minutes.", { n: minutes });
  return t("Next try in about {n} hours.", { n: Math.round(minutes / 60) });
}

export function SourceActions({
  sourceId,
  folderName,
  paused,
}: {
  sourceId: string;
  folderName: string;
  paused: boolean;
}) {
  const t = useT();
  const [confirming, setConfirming] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-2">
      {paused ? null : (
        <form action={syncNow}>
          <input type="hidden" name="sourceId" value={sourceId} />
          <Button type="submit" size="sm" tone="secondary">{t("Check now")}</Button>
        </form>
      )}
      {confirming ? (
        <form action={removeSource} className="flex flex-wrap items-center gap-2">
          <input type="hidden" name="sourceId" value={sourceId} />
          <span className="text-[13px] text-ink-2">{t("Stop using “{folderName}” and delete what was read from it?", { folderName })}</span>
          <Button type="submit" size="sm">{t("Remove")}</Button>
          <Button type="button" size="sm" tone="secondary" onClick={() => setConfirming(false)}>{t("Keep")}</Button>
        </form>
      ) : (
        <Button type="button" size="sm" tone="secondary" onClick={() => setConfirming(true)}>{t("Remove folder")}</Button>
      )}
    </div>
  );
}

export function AttachFolder({ installationId }: { installationId: string }) {
  const t = useT();
  const [folder, setFolder] = useState<PickedFolder | null>(null);
  const [state, action, pending] = useActionState<KnowledgeActionState, FormData>(attachFolder, {});
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="installationId" value={installationId} />
      <input type="hidden" name="folderId" value={folder?.id ?? ""} />
      <FolderPicker value={folder} onChange={setFolder} />
      {state.error ? (
        <p className="flex flex-wrap items-center gap-x-2 text-[13px] text-danger-ink">
          {t(state.error)}
          {/plan/i.test(state.error) ? (
            <a href="/pricing" className="font-medium underline">{t("See plan options")}</a>
          ) : null}
        </p>
      ) : null}
      <div>
        <Button type="submit" size="sm" disabled={!folder || pending}>
          {pending ? t("Connecting…") : t("Use this folder")}
        </Button>
      </div>
    </form>
  );
}
