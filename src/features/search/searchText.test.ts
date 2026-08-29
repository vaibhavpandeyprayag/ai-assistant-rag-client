import { describe, expect, it } from "vitest";
import { segmentByQuery } from "./searchText";

describe("segmentByQuery", () => {
  it("returns a single non-match segment when query is blank", () => {
    expect(segmentByQuery("hello world", "")).toEqual([
      { text: "hello world", isMatch: false },
    ]);
  });

  it("marks all case-insensitive occurrences of a word", () => {
    const segments = segmentByQuery("The capital of France is Paris. France is big.", "France");
    const matches = segments.filter((s) => s.isMatch).map((s) => s.text);
    expect(matches).toEqual(["France", "France"]);
    expect(segments.length).toBe(5);
  });

  it("preserves the original text when concatenated", () => {
    const original = "RAG combines retrieval and generation.";
    const segments = segmentByQuery(original, "retrieval");
    expect(segments.map((s) => s.text).join("")).toBe(original);
  });

  it("treats query terms as plain text (no regex injection)", () => {
    const segments = segmentByQuery("cost (USD) now", "cost (USD)");
    const matches = segments.filter((s) => s.isMatch).map((s) => s.text);
    expect(matches).toEqual(["cost (USD)"]);
  });

  it("returns no matches when the term is absent", () => {
    const segments = segmentByQuery("nothing here", "banana");
    expect(segments).toEqual([{ text: "nothing here", isMatch: false }]);
  });
});