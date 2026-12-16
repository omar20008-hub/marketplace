"use client";

import { useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { ArrowUp } from "lucide-react";
import clsx from "clsx";
import { followUp } from "@/server/thread-actions";
import { isSendKey } from "./send-key";
import { PendingTextarea } from "./pending";
import { AttachButton, AttachmentList, useAttachments } from "./attachments";
import { VoiceBar, VoiceButton, VoiceNotice, useVoice } from "./voice-input";
import { appendTranscript } from "./voice";

import { useT } from "@/i18n/client";
function Send({ disabled }: { disabled: boolean }) {
  const t = useT();
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      aria-label={t("Send")}
      disabled={disabled || pending}
      className={clsx(
        "flex size-9 flex-none items-center justify-center rounded-full",
        disabled || pending ? "bg-selected text-ink-3" : "bg-ink text-white",
      )}
    >
      <ArrowUp size={18} strokeWidth={2} />
    </button>
  );
}

export function FollowUp({ threadId, waiting = false }: { threadId: string; waiting?: boolean }) {
  const t = useT();
  const [text, setText] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const sending = useRef(false);
  const attachments = useAttachments();
  const voice = useVoice({
    onText: (spoken) => setText((current) => appendTranscript(current, spoken)),
    onCommand: (command) => {
      if (command.kind === "clear") setText("");
      else if (text.trim() && !waiting && !attachments.uploading) formRef.current?.requestSubmit();
    },
  });

  return (
    <form
      ref={formRef}
      // A second submit while one is in flight is dropped here, synchronously: the
      // action itself would only queue it behind the first.
      onSubmit={(event) => {
        if (sending.current) event.preventDefault();
        else sending.current = true;
      }}
      action={async (formData) => {
        setText("");
        attachments.clear();
        try {
          await followUp(formData);
        } finally {
          sending.current = false;
        }
      }}
      className="flex flex-col rounded-composer border border-line bg-canvas py-2.5 pe-2.5 ps-3"
    >
      <input type="hidden" name="threadId" value={threadId} />
      {voice.state.phase !== "idle" ? (
        <VoiceBar state={voice.state} analyser={voice.analyser} onConfirm={voice.confirm} onCancel={voice.cancel} />
      ) : null}
      <div className={clsx("flex items-end gap-2", voice.state.phase !== "idle" && "hidden")}>
      <AttachButton attachments={attachments} />
      {voice.supported ? <VoiceButton onStart={voice.start} /> : null}
      <PendingTextarea
        name="message"
        dir="auto"
        readOnly={waiting}
        rows={1}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (isSendKey(event) && (event.currentTarget.value.trim() || attachments.items.length > 0)) {
            event.preventDefault();
            formRef.current?.requestSubmit();
          }
        }}
        placeholder={t("Ask a follow-up or change the inputs…")}
        className="max-h-32 min-h-9 flex-1 resize-none bg-transparent py-1.5 text-[15px] placeholder:text-ink-3 focus:outline-none"
      />
      <Send disabled={(!text.trim() && attachments.items.length === 0) || waiting || attachments.uploading} />
      </div>
      <AttachmentList attachments={attachments} />
      <VoiceNotice notice={voice.state.phase === "idle" ? voice.state.notice : undefined} />
    </form>
  );
}
