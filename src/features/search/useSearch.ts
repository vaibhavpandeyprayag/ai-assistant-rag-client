import { useSearchContext } from "./searchContext";

/**
 * Access the shared search state.
 * State is owned by <SearchProvider> (mounted above <Routes>) so query, filter,
 * and results persist across tab navigation.
 */
export function useSearch() {
  return useSearchContext();
}