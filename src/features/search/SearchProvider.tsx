import { useCallback, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { SearchResultItem } from "@/api";
import { isApiError } from "@/api";
import { api } from "@/lib/apiGate";
import { notify } from "@/lib/toast";
import { SearchContext, type UseSearchResult } from "./searchContext";

/**
 * Owns all search state so it survives route navigation.
 * Mounted once above <Routes>; results/query/filter persist across tabs.
 */
export function SearchProvider({
  defaultTopK = 5,
  children,
}: {
  defaultTopK?: number;
  children: ReactNode;
}) {
  const [query, setQuery] = useState("");
  const [topK, setTopK] = useState(defaultTopK);
  const [filterFilename, setFilterFilename] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [results, setResults] = useState<SearchResultItem[]>([]);

  const runSearch = useCallback(async () => {
    const trimmed = query.trim();
    if (!trimmed) {
      notify.info("Enter a search query first.");
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const filter = filterFilename ? { filename: filterFilename } : null;
      const response = await api.searchDocuments(trimmed, topK, filter);
      setResults(response.results);
      setHasSearched(true);
      if (response.results.length === 0) {
        notify.info("No matching documents found.");
      }
    } catch (err) {
      const message = isApiError(err) ? err.message : "Search failed unexpectedly.";
      setError(message);
      notify.error(message);
    } finally {
      setIsLoading(false);
    }
  }, [query, topK, filterFilename]);

  const reset = useCallback(() => {
    setQuery("");
    setTopK(defaultTopK);
    setFilterFilename("");
    setError(null);
    setHasSearched(false);
    setResults([]);
  }, [defaultTopK]);

  const value = useMemo<UseSearchResult>(
    () => ({
      query,
      setQuery,
      topK,
      setTopK,
      filterFilename,
      setFilterFilename,
      isLoading,
      error,
      hasSearched,
      results,
      runSearch,
      reset,
    }),
    [query, topK, filterFilename, isLoading, error, hasSearched, results, runSearch, reset]
  );

  return <SearchContext.Provider value={value}>{children}</SearchContext.Provider>;
}