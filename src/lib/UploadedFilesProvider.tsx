import { useCallback, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { UploadedFilesContext } from "./uploadedFilesContext";

export function UploadedFilesProvider({ children }: { children: ReactNode }) {
  const [filenames, setFilenames] = useState<string[]>([]);

  const addFilenames = useCallback((incoming: string[]) => {
    setFilenames((prev) => {
      const set = new Set(prev);
      incoming.forEach((f) => set.add(f));
      return Array.from(set);
    });
  }, []);

  const clear = useCallback(() => {
    setFilenames([]);
  }, []);

  const value = useMemo(
    () => ({ filenames, addFilenames, clear }),
    [filenames, addFilenames, clear]
  );

  return (
    <UploadedFilesContext.Provider value={value}>
      {children}
    </UploadedFilesContext.Provider>
  );
}