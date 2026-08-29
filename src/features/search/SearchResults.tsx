import type { SearchResultItem } from "@/api";
import { Badge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";
import { Spinner } from "@/components/Spinner";
import { formatScore } from "@/lib/utils";
import { Card } from "@/components/Card";
import { FileText, SearchX } from "lucide-react";
import { HighlightedText } from "./HighlightedText";

interface SearchResultsProps {
  results: SearchResultItem[];
  query: string;
  isLoading: boolean;
}

export function SearchResults({ results, query, isLoading }: SearchResultsProps) {
  if (isLoading) {
    return <Spinner centered label="Searching…" />;
  }

  if (results.length === 0) {
    return (
      <EmptyState
        title="No matching documents found"
        description="Try a different query or make sure your documents were ingested."
        icon={<SearchX className="h-10 w-10 text-slate-300" />}
      />
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {results.map((item) => (
        <ResultCard key={item.metadata.chunk_id} item={item} query={query} />
      ))}
    </ul>
  );
}

function ResultCard({ item, query }: { item: SearchResultItem; query: string }) {
  const { text, score, metadata } = item;
  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <FileText className="h-4 w-4 shrink-0 text-secondary" />
          <span className="truncate text-sm font-medium text-text">
            {metadata.filename}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {metadata.page_number !== null && (
            <Badge tone="info">Page {metadata.page_number}</Badge>
          )}
          <Badge tone={score >= 0.7 ? "success" : "neutral"}>
            {formatScore(score)}
          </Badge>
        </div>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-text">
        <HighlightedText text={text} query={query} />
      </p>
    </Card>
  );
}