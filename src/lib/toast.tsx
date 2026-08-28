import toast from "react-hot-toast";

/**
 * Centralized notification helpers.
 * Components/hooks must use these instead of calling react-hot-toast directly
 * so a future library swap touches only this file.
 */
export const notify = {
  success: (message: string) => toast.success(message, { duration: 4000 }),
  error: (message: string, duration = 5000) => toast.error(message, { duration }),
  /** Neutral/informational toast rendered with an info icon. */
  info: (message: string) =>
    toast(
      () => (
        <span className="flex items-center gap-2 text-sm text-text">
          <svg
            className="h-4 w-4 text-info"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4M12 8h.01" strokeLinecap="round" />
          </svg>
          {message}
        </span>
      ),
      { duration: 3000 }
    ),
};
