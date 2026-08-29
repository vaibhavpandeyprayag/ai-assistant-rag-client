import type { ChatSource } from "@/api";
import { Badge } from "@/components/Badge";
import { formatScore } from "@/lib/utils";
import { FileText } from "lucide-react";

/** Collapsible list of supporting chunks for one assistant answer. */
export function SourceList({ sources }: { sources: ChatSource[] }) {
  if (sources.length === 0) {
    return null;
  }

  return (
    <details className="group mt-3 rounded-lg border border-border bg-background/50 px-3 py-2">
      <summary className="cursor-pointer select-none text-xs font-medium text-secondary transition-colors group-open:text-primary [&::-webkit-details-marker]:hidden">
        <span className="inline-flex items-center gap-1.5">
          <FileText className="h-3.5 w-3.5" />
          Sources ({sources.length})
          <Chevron />
        </span>
      </summary>
      <ul className="mt-2 flex flex-col gap-2">
        {sources.map((source) => (
          <li
            key={`${source.chunk_id}-${source.filename}`}
            className="flex items-center justify-between gap-3"
          >
            <span className="flex min-w-0 items-center gap-2 text-xs text-text">
              <span className="truncate">{source.filename}</span>
            </span>
            <span className="flex shrink-0 items-center gap-1.5">
              {source.page_number !== null && (
                <Badge tone="info">Page {source.page_number}</Badge>
              )}
              <Badge tone="neutral">{formatScore(source.score)}</Badge>
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}

function Chevron() {
  return (
    <svg
      className="h-3 w-3 transition-transform group-open:rotate-90"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="m9 18 6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}