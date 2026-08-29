import { useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useSearch } from "./useSearch";
import { SearchProvider } from "./SearchProvider";

const realApiGate = vi.hoisted(() => ({
  api: { searchDocuments: vi.fn() },
}));

vi.mock("@/lib/apiGate", () => realApiGate);

vi.mock("@/lib/toast", () => ({
  notify: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));

function SearchConsumer() {
  const { query, setQuery, results, runSearch } = useSearch();
  return (
    <div>
      <button onClick={() => setQuery("persisted query")}>set-query</button>
      <button onClick={() => void runSearch()}>run</button>
      <span data-testid="query">{query}</span>
      <span data-testid="result-count">{results.length}</span>
    </div>
  );
}

function OtherConsumer() {
  return <div>other-consumer</div>;
}

describe("search state persistence across navigation", () => {
  it("keeps the query and results after a consumer unmounts/remounts", async () => {
    realApiGate.api.searchDocuments.mockResolvedValue({
      results: [
        {
          text: "matched chunk",
          score: 0.9,
          metadata: {
            chunk_id: "doc::0",
            document_id: "doc",
            filename: "sample.txt",
            source: "mock",
            chunk_index: 0,
            page_number: 1,
          },
        },
      ],
    });

    function Harness() {
      const [view, setView] = useState<"search" | "other">("search");
      return (
        <>
          <button onClick={() => setView(view === "search" ? "other" : "search")}>
            toggle
          </button>
          {view === "search" ? <SearchConsumer /> : <OtherConsumer />}
        </>
      );
    }

    render(
      <SearchProvider>
        <Harness />
      </SearchProvider>
    );

    fireEvent.click(screen.getByText("set-query"));
    await act(async () => {
      fireEvent.click(screen.getByText("run"));
    });

    expect(screen.getByTestId("query").textContent).toBe("persisted query");
    expect(screen.getByTestId("result-count").textContent).toBe("1");

    // Navigate away and back — everything persists.
    fireEvent.click(screen.getByText("toggle"));
    fireEvent.click(screen.getByText("toggle"));
    expect(screen.getByTestId("query").textContent).toBe("persisted query");
    expect(screen.getByTestId("result-count").textContent).toBe("1");
  });
});