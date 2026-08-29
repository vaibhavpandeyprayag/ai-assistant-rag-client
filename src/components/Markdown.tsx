import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface MarkdownProps {
  children: string;
}

/**
 * Render untrusted LLM answer text as formatted markdown (code fences,
 * lists, tables via remark-gfm). react-markdown does not render raw HTML
 * by default, which is the desired sanitization behavior.
 */
export function Markdown({ children }: MarkdownProps) {
  return (
    <div className="markdown max-w-[72ch]">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}