import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import App from "./App";
import { UploadedFilesProvider } from "@/lib/UploadedFilesProvider";
import { UploadProvider } from "@/features/upload/UploadProvider";
import { SearchProvider } from "@/features/search/SearchProvider";
import { ChatProvider } from "@/features/chat/ChatProvider";
import "./styles/index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <UploadedFilesProvider>
        <UploadProvider>
          <SearchProvider>
            <ChatProvider>
              <App />
              <Toaster
                position="top-right"
                toastOptions={{
                  style: {
                    borderRadius: "0.5rem",
                    fontSize: "0.875rem",
                  },
                }}
              />
            </ChatProvider>
          </SearchProvider>
        </UploadProvider>
      </UploadedFilesProvider>
    </BrowserRouter>
  </StrictMode>
);