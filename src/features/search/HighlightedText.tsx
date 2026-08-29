import { Fragment } from "react";
import { segmentByQuery } from "./searchText";

interface HighlightedTextProps {
  text: string;
  query: string;
}

/** Render `text` with query-term matches wrapped in a <mark>. */
export function HighlightedText({ text, query }: HighlightedTextProps) {
  const segments = segmentByQuery(text, query);
  return (
    <>
      {segments.map((seg, i) =>
        seg.isMatch ? (
          <mark key={i} className="rounded-sm bg-warning-soft px-0.5 text-warning">
            {seg.text}
          </mark>
        ) : (
          <Fragment key={i}>{seg.text}</Fragment>
        )
      )}
    </>
  );
}