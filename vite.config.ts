import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    port: 5173,
    proxy: {
      // API routes. GET/HEAD must NOT be proxied — those are SPA navigation
      // (e.g. direct visit to /search) and must be served by the dev server.
      "/health": "http://127.0.0.1:8000",
      "/documents": "http://127.0.0.1:8000",
      "/search": {
        target: "http://127.0.0.1:8000",
        bypass: (req) => {
          if (req.method === "GET" || req.method === "HEAD") {
            return req.url; // serve the SPA fallback instead of proxying
          }
        },
      },
      "/chat": {
        target: "http://127.0.0.1:8000",
        bypass: (req) => {
          if (req.method === "GET" || req.method === "HEAD") {
            return req.url; // serve the SPA fallback instead of proxying
          }
        },
      },
    },
  },
});
