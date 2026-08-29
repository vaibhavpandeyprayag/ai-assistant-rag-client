import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useSearch } from "./useSearch";
import { SearchProvider } from "./SearchProvider";
import type { SearchResultItem } from "@/api";

const realApiGate = vi.hoisted(() => ({
  api: {
    searchDocuments: vi.fn(),
  },
}));

vi.mock("@/lib/apiGate", () => realApiGate);

vi.mock("@/lib/toast", () => ({
  notify: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

function makeResult(partial: Partial<SearchResultItem>): SearchResultItem {
  return {
    text: "sample chunk text",
    score: 0.8,
    metadata: {
      chunk_id: "doc::0",
      document_id: "doc",
      filename: "sample.txt",
      source: "mock",
      chunk_index: 0,
      page_number: 1,
    },
    ...partial,
  };
}

describe("useSearch", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  function renderSearchHook() {
    return renderHook(() => useSearch(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <SearchProvider>{children}</SearchProvider>
      ),
    });
  }

  it("starts in a clean idle state", () => {
    const { result } = renderSearchHook();
    expect(result.current.results).toEqual([]);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.hasSearched).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it("runs a search with query, topK and no filter, storing results", async () => {
    const results = [makeResult({ text: "Paris capital result" })];
    realApiGate.api.searchDocuments.mockResolvedValueOnce({ results });

    const { result } = renderSearchHook();
    act(() => {
      result.current.setQuery("capital of France");
      result.current.setTopK(3);
    });

    let done: Promise<void>;
    act(() => {
      done = result.current.runSearch();
    });
    await act(async () => {
      await done;
    });

    expect(realApiGate.api.searchDocuments).toHaveBeenCalledWith(
      "capital of France",
      3,
      null
    );
    expect(result.current.isLoading).toBe(false);
    expect(result.current.hasSearched).toBe(true);
    expect(result.current.results).toEqual(results);
  });

  it("passes a filename filter when one is selected", async () => {
    realApiGate.api.searchDocuments.mockResolvedValueOnce({ results: [] });

    const { result } = renderSearchHook();
    act(() => {
      result.current.setQuery("costs");
      result.current.setFilterFilename("report.pdf");
    });

    let done: Promise<void>;
    act(() => {
      done = result.current.runSearch();
    });
    await act(async () => {
      await done;
    });

    expect(realApiGate.api.searchDocuments).toHaveBeenCalledWith(
      "costs",
      5,
      { filename: "report.pdf" }
    );
  });

  it("records an error message when the search fails", async () => {
    realApiGate.api.searchDocuments.mockRejectedValueOnce(
      new Error("upstream boom")
    );

    const { result } = renderSearchHook();
    act(() => {
      result.current.setQuery("anything");
    });

    let done: Promise<void>;
    act(() => {
      done = result.current.runSearch();
    });
    await act(async () => {
      await done;
    });

    expect(result.current.error).toBe("Search failed unexpectedly.");
    expect(result.current.isLoading).toBe(false);
  });

  it("does not call the API when the query is blank", async () => {
    const { result } = renderSearchHook();

    let done: Promise<void>;
    act(() => {
      done = result.current.runSearch();
    });
    await act(async () => {
      await done;
    });

    expect(realApiGate.api.searchDocuments).not.toHaveBeenCalled();
  });
});