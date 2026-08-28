import { Loader2 } from "lucide-react";

interface SpinnerProps {
  /** Show alongside a message. */
  label?: string;
  /** Renders as a centered block filling its container. */
  centered?: boolean;
  size?: "sm" | "md" | "lg";
}

const SIZE_CLASSES = {
  sm: "h-4 w-4",
  md: "h-6 w-6",
  lg: "h-8 w-8",
} as const;

export function Spinner({ label, centered = false, size = "md" }: SpinnerProps) {
  const content = (
    <>
      <Loader2 className={`animate-spin text-primary ${SIZE_CLASSES[size]}`} />
      {label && <span className="text-sm text-text-muted">{label}</span>}
    </>
  );

  if (centered) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center justify-center gap-2 py-8"
      >
        {content}
      </div>
    );
  }

  return (
    <span role="status" aria-live="polite" className="inline-flex items-center gap-2">
      {content}
    </span>
  );
}
