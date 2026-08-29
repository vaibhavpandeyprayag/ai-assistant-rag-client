import type { ReactNode } from "react";
import { AlertTriangle, Info } from "lucide-react";
import { Markdown } from "@/components/Markdown";
import { formatMs } from "@/lib/utils";
import { SourceList } from "./SourceList";
import type { ChatMessage as ChatMessageType } from "./chatContext";

const INSUFFICIENT_CONTEXT_MESSAGE =
  "The system doesn't have enough information in the uploaded documents to answer that question.";

function assistantBubble(children: ReactNode, className = "") {
  return (
    <div className="flex justify-start">
      <div
        className={[
          "max-w-[85%] rounded-lg border border-border bg-surface px-3 py-2",
          className,
        ].join(" ")}
      >
        {children}
      </div>
    </div>
  );
}

export function ChatMessage({ message }: { message: ChatMessageType }) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] whitespace-pre-wrap rounded-lg bg-primary px-3 py-2 text-sm text-white">
          {message.content}
        </div>
      </div>
    );
  }

  if (message.isError) {
    return (
      <div className="flex justify-start">
        <div className="flex max-w-[85%] items-start gap-2 rounded-lg border border-error/30 bg-error-soft/40 px-3 py-2 text-sm text-error">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{message.content}</span>
        </div>
      </div>
    );
  }

  if (message.insufficientContext) {
    return assistantBubble(
      <p className="flex items-start gap-2 text-sm text-info">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{INSUFFICIENT_CONTEXT_MESSAGE}</span>
      </p>
    );
  }

  return assistantBubble(
    <>
      <Markdown>{message.content}</Markdown>
      {message.latencyMs !== null && message.latencyMs >= 0 && (
        <p className="mt-2 text-xs text-text-muted">
          Answered in {formatMs(message.latencyMs)}
        </p>
      )}
      <SourceList sources={message.sources} />
    </>
  );
}