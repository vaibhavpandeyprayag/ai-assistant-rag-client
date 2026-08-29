import { createContext, useContext } from "react";
import type { SearchResultItem } from "@/api";

export interface UseSearchResult {
  query: string;
  setQuery: (query: string) => void;
  /** Max result count to request (default 5). */
  topK: number;
  setTopK: (topK: number) => void;
  /** Optional filename to scope results to; empty means no filter. */
  filterFilename: string;
  setFilterFilename: (filename: string) => void;
  isLoading: boolean;
  error: string | null;
  /** True once at least one search has completed successfully. */
  hasSearched: boolean;
  results: SearchResultItem[];
  /** Run the search; no-ops when the query is blank. */
  runSearch: () => Promise<void>;
  /** Clear the query, filter, results, and error (global reset). */
  reset: () => void;
}

export const SearchContext = createContext<UseSearchResult | null>(null);

export function useSearchContext(): UseSearchResult {
  const ctx = useContext(SearchContext);
  if (!ctx) {
    throw new Error("useSearch must be used within a SearchProvider");
  }
  return ctx;
}