/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Oxygen",
          "Ubuntu",
          "Cantarell",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Consolas",
          "monospace",
        ],
      },
      colors: {
        primary: {
          DEFAULT: "#2563eb",
          hover: "#1d4ed8",
          soft: "#dbeafe",
        },
        secondary: "#64748b",
        background: "#f8fafc",
        surface: "#ffffff",
        border: "#e2e8f0",
        text: {
          DEFAULT: "#0f172a",
          muted: "#64748b",
        },
        success: {
          DEFAULT: "#16a34a",
          soft: "#dcfce7",
        },
        warning: {
          DEFAULT: "#d97706",
          soft: "#fef3c7",
        },
        error: {
          DEFAULT: "#dc2626",
          soft: "#fee2e2",
        },
        info: {
          DEFAULT: "#0284c7",
          soft: "#e0f2fe",
        },
      },
      borderRadius: {
        md: "0.375rem",
        lg: "0.5rem",
      },
    },
  },
  plugins: [],
};
