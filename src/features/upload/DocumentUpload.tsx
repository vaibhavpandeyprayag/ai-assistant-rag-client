import { useRef, useState } from "react";
import { CheckCircle2, FileUp, Trash2, UploadCloud, XCircle } from "lucide-react";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { isErrorStatus, formatBytes, formatMs } from "@/lib/utils";
import { UploadProgress } from "./UploadProgress";
import { useUpload, type UploadItem } from "./useUpload";

export function DocumentUpload() {
  const {
    items,
    isUploading,
    activeFilename,
    isIngesting,
    ingestResult,
    ingestError,
    addFiles,
    uploadAll,
    removeItem,
    reset,
    ingest,
  } = useUpload();

  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const hasPending = items.some((it) => !it.upload && !it.error);
  const hasUploaded = items.some((it) => it.upload);

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Dropzone */}
      <Card>
        <div
          role="button"
          tabIndex={0}
          aria-label="Upload documents"
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onClick={() => inputRef.current?.click()}
          className={[
            "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-lg",
            "border-2 border-dashed px-8 py-12 text-center transition-colors",
            isDragging
              ? "border-primary bg-primary-soft"
              : "border-border hover:border-primary/50 hover:bg-slate-50",
          ].join(" ")}
        >
          <UploadCloud className="h-10 w-10 text-primary" />
          <div>
            <p className="font-medium text-text">
              Drag &amp; drop files here, or click to browse
            </p>
            <p className="mt-1 text-sm text-text-muted">
              PDF, DOCX, TXT, or Markdown &middot; up to 20 MB each
            </p>
          </div>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept=".pdf,.docx,.txt,.md"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                addFiles(e.target.files);
                e.target.value = "";
              }
            }}
          />
        </div>
      </Card>

      {/* File list + controls */}
      <Card
        title="Documents"
        actions={
          <>
            {hasPending && (
              <Button loading={isUploading} onClick={uploadAll} icon={<FileUp className="h-4 w-4" />}>
                {isUploading ? `Uploading ${activeFilename ?? ""}...` : "Upload files"}
              </Button>
            )}
            {hasUploaded && (
              <Button variant="secondary" loading={isIngesting} onClick={ingest}>
                {isIngesting ? "Ingesting..." : "Ingest for search"}
              </Button>
            )}
            {items.length > 0 && (
              <Button variant="ghost" onClick={reset}>
                Clear
              </Button>
            )}
          </>
        }
      >
        {items.length === 0 ? (
          <EmptyState
            title="No documents added"
            description="Upload some documents to get started."
          />
        ) : (
          <ul className="divide-y divide-border">
            {items.map((item) => (
              <li key={item.localId} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center">
                <FileItemRow item={item} onRemove={removeItem} />
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* Ingest results */}
      {ingestError && (
        <Card className="border-error/30 bg-error-soft/40">
          <p className="text-sm text-error">{ingestError}</p>
        </Card>
      )}
      {ingestResult && (
        <Card title="Ingest results">
          <ul className="mb-3 divide-y divide-border">
            {ingestResult.results.map((r) => {
              const failed = isErrorStatus(r.status);
              return (
                <li key={r.filename} className="flex items-center justify-between gap-3 py-2">
                  <span className="truncate text-sm text-text">{r.filename}</span>
                  <div className="flex shrink-0 items-center gap-3">
                    {failed ? (
                      <Badge tone="error">{r.status}</Badge>
                    ) : r.n_chunks > 0 ? (
                      <Badge tone="success">
                        <CheckCircle2 className="h-3 w-3" /> {r.n_chunks} chunk{r.n_chunks === 1 ? "" : "s"}
                      </Badge>
                    ) : (
                      <Badge tone="warning">empty</Badge>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="text-xs text-text-muted">
            Processed in {formatMs(ingestResult.elapsed_ms)}
          </p>
        </Card>
      )}
    </div>
  );
}

function FileItemRow({
  item,
  onRemove,
}: {
  item: UploadItem;
  onRemove: (id: string) => void;
}) {
  const failed = Boolean(item.error);
  const done = Boolean(item.upload);

  return (
    <>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-sm font-medium text-text">
            {item.file.name}
          </span>
          <span className="shrink-0 text-xs text-text-muted">
            {formatBytes(item.file.size)}
          </span>
        </div>
        <div className="mt-1.5 flex items-center gap-2">
          {done ? (
            <Badge tone="success">
              <CheckCircle2 className="h-3 w-3" /> stored
            </Badge>
          ) : failed ? (
            <Badge tone="error">
              <XCircle className="h-3 w-3" /> failed
            </Badge>
          ) : (
            <UploadProgress
              value={item.progress}
              label={`Upload progress for ${item.file.name}`}
            />
          )}
        </div>
        {failed && (
          <p className="mt-1 text-xs text-error">{item.error}</p>
        )}
      </div>
      {!done && (
        <button
          type="button"
          onClick={() => onRemove(item.localId)}
          aria-label={`Remove ${item.file.name}`}
          className="shrink-0 rounded-md p-1 text-text-muted transition-colors hover:bg-slate-100 hover:text-error"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </>
  );
}
