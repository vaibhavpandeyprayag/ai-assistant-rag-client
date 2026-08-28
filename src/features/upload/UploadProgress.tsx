interface UploadProgressProps {
  /** 0..1 fractional progress. */
  value: number;
  /** Optional accessibility label. */
  label?: string;
}

export function UploadProgress({ value, label }: UploadProgressProps) {
  const clamped = Math.max(0, Math.min(1, value));
  const percent = Math.round(clamped * 100);
  return (
    <div
      role="progressbar"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? "Upload progress"}
      className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
    >
      <div
        className="h-full rounded-full bg-primary transition-[width] duration-200"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
