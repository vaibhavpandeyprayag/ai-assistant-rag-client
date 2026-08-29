import { useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { useUploadedFiles } from "@/lib/uploadedFilesContext";
import { useSearch } from "./useSearch";
import { SearchResults } from "./SearchResults";

export function SearchView() {
  const { filenames } = useUploadedFiles();
  const {
    query,
    setQuery,
    topK,
    setTopK,
    filterFilename,
    setFilterFilename,
    isLoading,
    error,
    results,
    runSearch,
  } = useSearch();

  const [showAdvanced, setShowAdvanced] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void runSearch();
  }

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label htmlFor="search-query" className="text-sm font-medium text-text">
            Search your documents
          </label>
          <div className="flex gap-2">
            <input
              id="search-query"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. What does the report say about costs?"
              className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            />
            <Button
              type="submit"
              loading={isLoading}
              icon={<Search className="h-4 w-4" />}
            >
              Search
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className="self-start text-xs font-medium text-secondary transition-colors hover:text-primary"
          >
            {showAdvanced ? "Hide advanced options" : "Advanced options"}
          </button>

          {showAdvanced && (
            <div className="grid gap-3 rounded-lg border border-border bg-background/50 p-3 sm:grid-cols-2">
              <label htmlFor="search-topk" className="flex flex-col gap-1">
                <span className="text-xs font-medium text-text-muted">
                  Results (top K)
                </span>
                <input
                  id="search-topk"
                  type="number"
                  min={1}
                  max={20}
                  value={topK}
                  onChange={(e) => setTopK(Math.max(1, Number(e.target.value) || 5))}
                  className="rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                />
              </label>
              <label htmlFor="search-filter" className="flex flex-col gap-1">
                <span className="text-xs font-medium text-text-muted">
                  Filter by document
                </span>
                <select
                  id="search-filter"
                  value={filterFilename}
                  onChange={(e) => setFilterFilename(e.target.value)}
                  className="rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                >
                  <option value="">All documents</option>
                  {filenames.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
        </form>
      </Card>

      {error && (
        <Card className="border-error/30 bg-error-soft/40">
          <p className="text-sm text-error">{error}</p>
        </Card>
      )}

      <SearchResults results={results} query={query} isLoading={isLoading} />
    </div>
  );
}