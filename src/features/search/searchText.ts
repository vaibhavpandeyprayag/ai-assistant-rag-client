/**
 * Split `text` into segments, marking where `query` terms occur
 * (case-insensitive). Pure + testable — no JSX here.
 */
export interface TextSegment {
  text: string;
  isMatch: boolean;
}

export function segmentByQuery(text: string, query: string): TextSegment[] {
  const needle = query.trim();
  if (!needle) return [{ text, isMatch: false }];

  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "ig");
  const segments: TextSegment[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(regex)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      segments.push({ text: text.slice(lastIndex, idx), isMatch: false });
    }
    segments.push({ text: match[0], isMatch: true });
    lastIndex = idx + match[0].length;
  }
  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), isMatch: false });
  }
  return segments;
}