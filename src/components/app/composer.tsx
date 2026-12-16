"use client";

import clsx from "clsx";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { ArrowUp, CalendarClock, Grid2x2, Sparkles } from "lucide-react";
import { startTask } from "@/server/run-actions";
import { isSendKey } from "./send-key";
import { PendingNote, PendingTextarea } from "./pending";
import { AttachButton, AttachmentList, useAttachments } from "./attachments";
import { VoiceBar, VoiceButton, VoiceNotice, useVoice } from "./voice-input";
import { appendTranscript } from "./voice";

import { useT } from "@/i18n/client";
function SendButton({ disabled }: { disabled: boolean }) {
  const t = useT();
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      aria-label={t("Send")}
      disabled={disabled || pending}
      className={clsx(
        "flex size-9 items-center justify-center rounded-full",
        disabled || pending ? "bg-selected text-ink-3" : "bg-ink text-white",
      )}
    >
      <ArrowUp size={18} strokeWidth={2} />
    </button>
  );
}

export function Composer({
  className,
  suggestions = [],
  products = [],
}: {
  className?: string;
  suggestions?: string[];
  products?: { id: string; title: string }[];
}) {
  const t = useT();
  const [text, setText] = useState("");
  const [pinned, setPinned] = useState<string>("");
  const [picking, setPicking] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const sending = useRef(false);
  const attachments = useAttachments();

  const pinnedTitle = products.find((p) => p.id === pinned)?.title;

  // Dictated text is set in code, not typed, so the box is sized here too.
  useEffect(() => {
    const box = formRef.current?.querySelector("textarea");
    if (box) {
      box.style.height = "auto";
      box.style.height = `${box.scrollHeight}px`;
    }
  }, [text]);

  const voice = useVoice({
    onText: (spoken) => setText((current) => appendTranscript(current, spoken)),
    onCommand: (command) => {
      if (command.kind === "clear") setText("");
      else if (text.trim() && !attachments.uploading) formRef.current?.requestSubmit();
    },
  });

  return (
    <div className={clsx("w-full max-w-[720px]", className)}>
      <form
        ref={formRef}
        // A second submit while one is in flight is dropped here, synchronously: the
        // action itself would only queue it behind the first.
        onSubmit={(event) => {
          if (sending.current) event.preventDefault();
          else sending.current = true;
        }}
        action={async (formData) => {
          try {
            await startTask(formData);
            attachments.clear();
          } finally {
            sending.current = false;
          }
        }}
      >
        <input type="hidden" name="installationId" value={pinned} />
        <div className="rounded-composer border border-line bg-canvas py-4 pe-3 pb-3 ps-5 shadow-[0_4px_24px_rgba(0,0,0,0.05)]">
          <PendingTextarea
            name="task"
            dir="auto"
            rows={1}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              event.target.style.height = "auto";
              event.target.style.height = `${event.target.scrollHeight}px`;
            }}
            onKeyDown={(event) => {
              if (isSendKey(event) && (event.currentTarget.value.trim() || attachments.items.length > 0)) {
                event.preventDefault();
                formRef.current?.requestSubmit();
              }
            }}
            placeholder={t("Describe your task…")}
            className="max-h-48 w-full resize-none bg-transparent text-base leading-7 placeholder:text-ink-3 focus:outline-none"
          />

          <AttachmentList attachments={attachments} />
          {voice.state.phase !== "idle" ? (
            <div className="mt-3.5">
              <VoiceBar
                state={voice.state}
                analyser={voice.analyser}
                onConfirm={voice.confirm}
                onCancel={voice.cancel}
              />
            </div>
          ) : null}
          <div
            className={clsx(
              "mt-3.5 flex items-center justify-between gap-2",
              voice.state.phase !== "idle" && "hidden",
            )}
          >
            <div className="-ms-2 flex items-center gap-1.5">
              <AttachButton attachments={attachments} />
              {voice.supported ? <VoiceButton onStart={voice.start} /> : null}
              <button
                type="button"
                onClick={() => setPicking((open) => !open)}
                className={clsx(
                  "flex h-[34px] items-center gap-1.5 rounded-full border px-3 text-[13px] whitespace-nowrap",
                  pinned
                    ? "border-ink bg-ink text-white"
                    : "border-line text-ink-2 hover:bg-fill",
                )}
              >
                <Grid2x2 size={15} strokeWidth={1.8} />
                {pinnedTitle ?? t("Pick a product")}
              </button>
              {/* A schedule needs the product's inputs up front, which this
                  box has nowhere to put, so it hands over to the screen that
                  collects them rather than half-collecting them here. */}
              <Link
                href="/admin?view=results&section=schedules"
                className="flex h-[34px] items-center gap-1.5 rounded-full border border-line px-3 text-[13px] whitespace-nowrap text-ink-2 hover:bg-fill"
              >
                <CalendarClock size={15} strokeWidth={1.8} />{t("Schedule")}</Link>
            </div>
            <PendingNote className="me-2 text-[13px] text-ink-3" />
            <SendButton disabled={(!text.trim() && attachments.items.length === 0) || attachments.uploading} />
          </div>
        </div>
      </form>
      <VoiceNotice notice={voice.state.phase === "idle" ? voice.state.notice : undefined} />

      {picking ? (
        <div className="mt-2 flex flex-col rounded-card border border-selected p-1.5">
          <button
            type="button"
            onClick={() => {
              setPinned("");
              setPicking(false);
            }}
            className="rounded-row px-2.5 py-2 text-start text-sm text-ink-2 hover:bg-fill"
          >{t("Let Builder choose")}</button>
          {products.map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => {
                setPinned(product.id);
                setPicking(false);
              }}
              className="rounded-row px-2.5 py-2 text-start text-sm hover:bg-fill"
            >
              {product.title}
            </button>
          ))}
        </div>
      ) : null}

      {suggestions.length > 0 && !text ? (
        <div className="mt-7 flex flex-col">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setText(suggestion)}
              className="flex h-[46px] items-center gap-3.5 rounded-[12px] px-3 text-start text-[15px] text-ink-2 hover:bg-fill"
            >
              <Sparkles size={17} strokeWidth={1.8} className="flex-none text-ink-3" />
              <span className="truncate">{suggestion}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
