import { NavLink, Outlet } from "react-router-dom";
import { FileText, HardDrive, MessageSquare, Search } from "lucide-react";

const NAV_ITEMS = [
  { to: "/upload", label: "Upload", icon: HardDrive },
  { to: "/search", label: "Search", icon: Search },
  { to: "/chat", label: "Chat", icon: MessageSquare },
] as const;

export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 border-b border-border bg-surface">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3">
          <NavLink to="/upload" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
              <FileText className="h-5 w-5" />
            </span>
            <span className="text-lg font-semibold text-text">RAG Assistant</span>
          </NavLink>
          <div className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-warning" aria-hidden="true" />
            <span className="text-xs font-medium text-text-muted">
              Backend status unavailable (mock mode)
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 py-4 md:flex-row">
        {/* Sidebar (desktop) / top tabs (mobile) */}
        <nav className="md:w-52 md:shrink-0">
          <ul className="flex gap-1 overflow-x-auto md:flex-col md:gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <li key={to} className="shrink-0">
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    [
                      "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary-soft text-primary"
                        : "text-text-muted hover:bg-slate-100 hover:text-text",
                    ].join(" ")
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <main className="min-w-0 flex-1 pb-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
