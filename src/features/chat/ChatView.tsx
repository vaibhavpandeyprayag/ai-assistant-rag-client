import { useEffect, useRef, useState } from "react";
import { MessageSquareText, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";

import { Spinner } from "@/components/Spinner";
import { useChat } from "./useChat";
import { ChatMessage } from "./ChatMessage";

export function ChatView() {
  const { messages, isLoading, sendMessage, clearConversation } = useChat();
  const [draft, setDraft] = useState("");
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof endRef.current?.scrollIntoView === "function") {
      endRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, isLoading]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = draftRef.current.trim();
    if (!text || isLoading) {
      return;
    }
    setDraft("");
    void sendMessage(text);
  }

  return (
    <div className="flex flex-col gap-4">
      <Card
        title="Chat"
        actions={
          messages.length > 0 ? (
            <button
              type="button"
              onClick={clearConversation}
              className="flex items-center gap-1 text-xs font-medium text-secondary transition-colors hover:text-error"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          ) : undefined
        }
      >
        {messages.length === 0 && !isLoading ? (
          <EmptyState
            title="Ask your documents"
            description="Upload and ingest documents, then ask a question. Answers are grounded in your files with named sources."
            icon={<MessageSquareText className="h-10 w-10 text-slate-300" />}
          />
        ) : (
          <div
            data-testid="message-list"
            className="flex max-h-[28rem] min-h-[12rem] flex-col gap-3 overflow-y-auto pr-1"
          >
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2">
                  <Spinner label="Writing answer…" />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>
        )}
      </Card>

      <form
        onSubmit={handleSubmit}
        className="flex items-end gap-2 rounded-lg border border-border bg-surface p-3 shadow-sm"
      >
        <textarea
          id="chat-input"
          rows={2}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
          placeholder={
            isLoading
              ? "Waiting for the answer…"
              : "Ask a question about your documents…"
          }
          disabled={isLoading}
          className="max-h-40 flex-1 resize-none rounded-lg border border-border bg-background/50 px-3 py-2 text-sm text-text placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:opacity-60"
        />
        <Button
          type="submit"
          loading={isLoading}
          disabled={isLoading || !draft.trim()}
          icon={<Send className="h-4 w-4" />}
        >
          Send
        </Button>
      </form>
    </div>
  );
}