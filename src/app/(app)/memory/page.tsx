import Link from "next/link";
import clsx from "clsx";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import {
  IMPORT_PROMPT,
  MAX_FILES,
  MAX_FILE_CHARS,
  MAX_IMPORT_CHARS,
  MAX_NAME_CHARS,
  fileLines,
} from "@/lib/memory-rules";
import { Button, Card, EmptyState, Input, PageTitle } from "@/components/ds";
import { listFiles } from "@/server/memory";
import { CopyPrompt } from "./copy-prompt";
import {
  addMemoryLineAction,
  importMemoryAction,
  clearMemoriesAction,
  createMemoryFileAction,
  deleteMemoryFileAction,
  renameMemoryFileAction,
  saveMemoryFileAction,
  setAutoMemoryAction,
} from "@/server/memory-actions";

import { getT } from "@/i18n/server";
import type { Translate } from "@/i18n/core";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("Memory · Builder") };
}

type Note = { text: string; tone: "ok" | "bad" };

type ImportCounts = { imported: number; already: number; skipped: number };

function noteFor(t: Translate, code: string | undefined, counts: ImportCounts): Note | null {
  if (!code) return null;
  if (code.startsWith("sensitive-")) {
    return {
      text: t("Not saved: line {n} looks like a password, key, long number, email, phone or link. Remove it and save again.", {
        n: code.slice("sensitive-".length),
      }),
      tone: "bad",
    };
  }
  if (code === "imported") {
    const parts = [t.n("Added {n} line.|Added {n} lines.", counts.imported)];
    if (counts.already > 0) parts.push(t("{n} already there.", { n: counts.already }));
    if (counts.skipped > 0) {
      parts.push(
        t("{n} not added: each line must be short enough, and must not look like a password, key, number, email, phone or link.", {
          n: counts.skipped,
        }),
      );
    }
    return { text: parts.join(" "), tone: counts.imported > 0 || counts.already > 0 ? "ok" : "bad" };
  }
  if (code === "import_empty") {
    return {
      text: t("Nothing to add: no lines were found under the categories the export asks for. Paste the whole export and try again."),
      tone: "bad",
    };
  }
  const notes: Record<string, Note> = {
    saved: { text: t("Saved."), tone: "ok" },
    created: { text: t("File created."), tone: "ok" },
    renamed: { text: t("Renamed."), tone: "ok" },
    deleted: { text: t("File deleted."), tone: "ok" },
    cleared: { text: t("Everything was deleted."), tone: "ok" },
    too_long: { text: t("Not saved: a file holds at most {n} characters.", { n: MAX_FILE_CHARS }), tone: "bad" },
    full: { text: t("That file is full ({n} characters). Remove something first.", { n: MAX_FILE_CHARS }), tone: "bad" },
    rejected: {
      text: t("That was not added: it looks like a password, a long number, an email, a phone or a link, or it is too short or too long."),
      tone: "bad",
    },
    exists: { text: t("You already have a file with that name."), tone: "bad" },
    limit: { text: t("You can have at most {n} files.", { n: MAX_FILES }), tone: "bad" },
    name: { text: t("Give the file a name (up to 40 characters, no slashes)."), tone: "bad" },
    not_found: { text: t("That file no longer exists."), tone: "bad" },
    confirm: { text: t("Tick the box to confirm."), tone: "bad" },
  };
  return notes[code] ?? null;
}

export default async function MemoryPage({
  searchParams,
}: {
  searchParams: Promise<{
    file?: string;
    note?: string;
    imported?: string;
    already?: string;
    skipped?: string;
  }>;
}) {
  const t = await getT();
  const user = await requireUser();
  const { file: fileParam, note, imported, already, skipped } = await searchParams;
  const counts: ImportCounts = {
    imported: Number(imported) || 0,
    already: Number(already) || 0,
    skipped: Number(skipped) || 0,
  };
  const [files, profile] = await Promise.all([
    listFiles(user.id),
    prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { memoryAuto: true } }),
  ]);
  const selected = files.find((f) => f.id === fileParam) ?? files[0] ?? null;
  const message = noteFor(t, note, counts);

  return (
    <div className="px-5 py-5 lg:px-7">
      <PageTitle title={t("Memory")} meta={`· ${files.length} of ${MAX_FILES} files`} />
      <p className="mt-2 max-w-2xl text-[13px] text-ink-2">{t("What the assistant knows about you, in every conversation, kept as a few small files you can read and edit. Say “remember that …” and it adds a line to the right file. Passwords, keys, card numbers, emails, phones and links are never saved.")}</p>

      {message ? (
        <p
          role={message.tone === "bad" ? "alert" : "status"}
          className={`mt-3 text-[13px] ${message.tone === "bad" ? "text-danger-ink" : "text-ready-ink"}`}
        >
          {message.text}
        </p>
      ) : null}

      <div className="mt-5 grid grid-cols-1 gap-7 lg:grid-cols-[260px_minmax(0,1fr)]">
        <div className="flex flex-col gap-3">
          <nav aria-label={t("Memory files")} className="flex flex-col gap-1">
            {files.length === 0 ? (
              <EmptyState
                title={t("No files yet")}
                body={t("Say \"remember that I run a coffee shop\" in a conversation, or create a file below.")}
              />
            ) : (
              files.map((file) => (
                <Link
                  key={file.id}
                  href={`/memory?file=${file.id}`}
                  className={clsx(
                    "flex items-center justify-between gap-2 rounded-row px-3 py-2 text-sm hover:bg-fill",
                    selected?.id === file.id && "bg-selected font-medium",
                  )}
                >
                  <span className="truncate">{file.name}</span>
                  <span className="flex-none text-xs text-ink-3">{fileLines(file.content).length}</span>
                </Link>
              ))
            )}
          </nav>

          <Card className="p-3.5">
            <form action={createMemoryFileAction} className="flex flex-col gap-2">
              <label className="text-[13px] font-medium" htmlFor="new-file">{t("New file")}</label>
              <Input id="new-file" name="name" maxLength={MAX_NAME_CHARS} placeholder={t("e.g. Clients")} required />
              <Button type="submit" size="sm" tone="secondary">{t("Create")}</Button>
            </form>
          </Card>

          <Card className="p-3.5">
            <details>
              <summary className="cursor-pointer text-[13px] font-medium">{t("Import from another AI")}</summary>
              <div className="mt-3 flex flex-col gap-3">
                <div className="flex flex-col gap-2">
                  <span className="text-[13px] font-medium">{t("1. Copy this into your other assistant")}</span>
                  <textarea
                    readOnly
                    value={IMPORT_PROMPT}
                    rows={5}
                    aria-label={t("Export prompt")}
                    className="w-full rounded-row border border-line bg-fill px-3 py-2 text-xs leading-5 text-ink-2"
                  />
                  <div>
                    <CopyPrompt text={IMPORT_PROMPT} />
                  </div>
                </div>
                <form action={importMemoryAction} className="flex flex-col gap-2">
                  <label className="text-[13px] font-medium" htmlFor="import-text">{t("2. Paste its answer here")}</label>
                  <textarea
                    id="import-text"
                    name="text"
                    required
                    maxLength={MAX_IMPORT_CHARS}
                    rows={6}
                    spellCheck={false}
                    placeholder={t("Paste the whole answer, including the headings")}
                    className="w-full rounded-row border border-line bg-canvas px-3 py-2 text-xs leading-5 placeholder:text-ink-3 focus:border-ink focus:outline-none"
                  />
                  <span className="text-xs text-ink-3">{t("Instructions, identity, career, projects and preferences are added to the matching files.")}</span>
                  <div>
                    <Button type="submit" size="sm">{t("Add to memory")}</Button>
                  </div>
                </form>
              </div>
            </details>
          </Card>

          <Card className="p-3.5">
            <form action={setAutoMemoryAction} className="flex flex-col gap-2">
              <input type="hidden" name="file" value={selected?.id ?? ""} />
              <label className="flex items-start gap-2 text-[13px]">
                <input type="checkbox" name="auto" defaultChecked={profile.memoryAuto} className="mt-0.5" />
                <span>{t.rich("Learn from my messages{span}", { span: <span className="block text-xs text-ink-3">{t("Lasting facts you state about yourself are added to the right file automatically. What you ask to remember is added either way.")}</span> })}
                </span>
              </label>
              <Button type="submit" size="sm" tone="secondary">{t("Save")}</Button>
            </form>
          </Card>

          {files.length > 0 ? (
            <Card className="p-3.5">
              <form action={clearMemoriesAction} className="flex flex-col gap-2">
                <label className="flex items-center gap-2 text-[13px]">
                  <input type="checkbox" name="confirm" value="yes" />{t("Delete all my files")}</label>
                <Button type="submit" size="sm" tone="secondary">{t("Delete all")}</Button>
              </form>
            </Card>
          ) : null}
        </div>

        {selected ? (
          // Keyed by file: the fields below are uncontrolled (defaultValue), so without a
          // new key React keeps the previous file's text when you switch files.
          <div key={selected.id} className="flex min-w-0 flex-col gap-4">
            <Card className="p-4">
              <form action={saveMemoryFileAction} className="flex flex-col gap-3">
                <input type="hidden" name="id" value={selected.id} />
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-base font-medium">{selected.name}</h2>
                  <span className="text-xs text-ink-3">
                    {t("{n} of {max} characters · updated {date}", {
                      n: selected.content.length,
                      max: MAX_FILE_CHARS,
                      date: selected.updatedAt.toISOString().slice(0, 10),
                    })}
                  </span>
                </div>
                <textarea
                  name="content"
                  defaultValue={selected.content}
                  rows={14}
                  spellCheck={false}
                  aria-label={`${selected.name} file`}
                  placeholder={t("One thing per line, for example: I run a coffee shop in Riyadh")}
                  className="w-full rounded-row border border-line bg-canvas px-3 py-2 text-sm leading-6 placeholder:text-ink-3 focus:border-ink focus:outline-none"
                />
                <div className="flex items-center gap-3">
                  <Button type="submit" size="sm">{t("Save file")}</Button>
                  <span className="text-xs text-ink-3">{t("Edit freely; one fact per line works best.")}</span>
                </div>
              </form>
            </Card>

            <Card className="p-4">
              <form action={addMemoryLineAction} className="flex flex-wrap items-end gap-2">
                <input type="hidden" name="id" value={selected.id} />
                <div className="min-w-0 flex-1">
                  <label className="text-[13px] font-medium" htmlFor="add-line">{t("Add a line to {selected_name}", { selected_name: selected.name })}
                  </label>
                  <Input id="add-line" name="content" maxLength={240} placeholder={t("e.g. I prefer short answers")} required />
                </div>
                <Button type="submit" size="sm" tone="secondary">{t("Add")}</Button>
              </form>
            </Card>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Card className="p-4">
                <form action={renameMemoryFileAction} className="flex flex-col gap-2">
                  <input type="hidden" name="id" value={selected.id} />
                  <label className="text-[13px] font-medium" htmlFor="rename-file">{t("Rename")}</label>
                  <Input id="rename-file" name="name" defaultValue={selected.name} maxLength={MAX_NAME_CHARS} required />
                  <Button type="submit" size="sm" tone="secondary">{t("Rename")}</Button>
                </form>
              </Card>
              <Card className="p-4">
                <form action={deleteMemoryFileAction} className="flex flex-col gap-2">
                  <input type="hidden" name="id" value={selected.id} />
                  <label className="flex items-center gap-2 text-[13px]">
                    <input type="checkbox" name="confirm" value="yes" />{t("Delete this file")}</label>
                  <Button type="submit" size="sm" tone="secondary">{t("Delete file")}</Button>
                </form>
              </Card>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
