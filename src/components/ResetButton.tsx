import { RotateCcw } from "lucide-react";
import { useUpload } from "@/features/upload/useUpload";
import { useSearch } from "@/features/search/useSearch";
import { useChat } from "@/features/chat/useChat";
import { useUploadedFiles } from "@/lib/uploadedFilesContext";
import { Button } from "./Button";

const RESET_CONFIRM_TEXT =
  "Reset the app? This clears uploaded files, search results, and chat history.";

/**
 * Header control that wipes every persisted client module:
 * upload pipeline, ingested-filenames registry, search, and chat.
 */
export function ResetButton() {
  const upload = useUpload();
  const search = useSearch();
  const chat = useChat();
  const uploadedFiles = useUploadedFiles();

  function handleReset() {
    if (!window.confirm(RESET_CONFIRM_TEXT)) {
      return;
    }
    upload.reset();
    uploadedFiles.clear();
    search.reset();
    chat.clearConversation();
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      icon={<RotateCcw className="h-4 w-4" />}
      onClick={handleReset}
    >
      Reset
    </Button>
  );
}