# DESIGN.md — RAG Client Design System

This document defines the visual and interaction design rules for the RAG Assistant frontend. It covers color schemes, typography, spacing, component conventions, and the third-party libraries approved for use.

Follow these rules for **all** UI work. When a design decision is not covered here, prefer consistency over novelty — match existing patterns first.

---

## 1. Design Principles

1. **Clarity over decoration** — the primary job of the UI is to help the user upload, search, and chat. Do not obscure content with decorative elements.
2. **Consistency** — one color semantic means one thing everywhere (e.g. a "success" green is the same green in every component).
3. **Progressive disclosure** — surface the essential action first; hide advanced options (top_k, filters) behind collapsible controls.
4. **Feedback always** — every user action produces visible feedback (loading, success, error, empty state).
5. **Accessible by default** — WCAG 2.1 AA contrast, keyboard navigable, focus states visible, `aria-*` on interactive elements.
6. **Mobile-first responsive** — layout degrades gracefully from desktop sidebar to stacked single column.

---

## 2. Color System

The palette is defined once as design tokens and consumed by Tailwind. Do not hardcode hex values in components — always reference a token.

### 2.1 Semantic Color Tokens

| Token | Hex | Usage |
|---|---|---|
| `primary` | `#2563eb` (blue-600) | Primary buttons, active nav, links, focus ring |
| `primary-hover` | `#1d4ed8` (blue-700) | Primary button hover |
| `primary-soft` | `#dbeafe` (blue-100) | Selected backgrounds, subtle highlights |
| `secondary` | `#64748b` (slate-500) | Secondary text, inactive states |
| `background` | `#f8fafc` (slate-50) | App/page background |
| `surface` | `#ffffff` | Cards, panels, inputs background |
| `border` | `#e2e8f0` (slate-200) | Default borders, dividers |
| `text` | `#0f172a` (slate-900) | Primary text |
| `text-muted` | `#64748b` (slate-500) | Secondary/helper text |

### 2.2 Status (Feedback) Colors

| Token | Hex | Meaning |
|---|---|---|
| `success` | `#16a34a` (green-600) | Success, "ok" ingest status |
| `success-soft` | `#dcfce7` (green-100) | Success background/badge |
| `warning` | `#d97706` (amber-600) | Warning, "empty" ingest status, caution |
| `warning-soft` | `#fef3c7` (amber-100) | Warning background/badge |
| `error` | `#dc2626` (red-600) | Errors, "error:" ingest status, destructive |
| `error-soft` | `#fee2e2` (red-100) | Error background/badge |
| `info` | `#0284c7` (sky-600) | Informational notices, metadata badge |
| `info-soft` | `#e0f2fe` (sky-100) | Info background/badge |

### 2.3 Contrast Rules

- Text on `surface` must use `text` (`#0f172a`) or `text-muted` — never a low-contrast gray for body copy.
- Status text must always sit on its `-soft` background pair (e.g. `error` text on `error-soft`).
- All text must pass **WCAG AA (4.5:1)** against its background. Verify with a contrast checker before shipping a new combination.
- Focus ring: `ring-2 ring-primary/60 ring-offset-1` on all focusable elements.

### 2.4 Dark Mode (optional / Phase 6)

If dark mode is added, invert via tokens, never by hardcoding new colors:
- `background` → `#0f172a` (slate-900), `surface` → `#1e293b` (slate-800), `text` → `#f1f5f9` (slate-100).
- Status `-soft` backgrounds darken accordingly. Only enable when explicitly requested.

---

## 3. Typography

Use a system font stack for performance (no font bundle needed unless a custom brand font is requested later).

```ts
// tailwind.config extended
fontFamily: {
  sans: [
    "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto",
    "Oxygen", "Ubuntu", "Cantarell", "Helvetica Neue", "Arial", "sans-serif",
  ],
  mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
},
```

### 3.1 Type Scale (Tailwind defaults, no custom steps unless needed)

| Element | Class | Notes |
|---|---|---|
| Page/Header title | `text-2xl font-semibold text-text` | One per view |
| Section heading | `text-lg font-medium text-text` | Card titles |
| Body | `text-sm text-text` | Default |
| Muted/helper | `text-sm text-text-muted` | Secondary info |
| Caption/badge | `text-xs font-medium` | Metadata, chips |
| Error message | `text-sm text-error` | Inline validation |

- Max line length for prose ~ 72ch to keep chat answers readable.
- Line-height `leading-relaxed` for body/answer text.

### 3.2 Markdown Rendering (Chat answers)

- Use `react-markdown` + `remark-gfm` to render LLM answers (supports code fences, lists, tables).
- Render code in `mono` with `bg-slate-100` blocks; wrap long lines with `break-words`.
- Sanitize/skip raw HTML — answer text is untrusted; `react-markdown` does not render raw HTML by default, which is what we want.

---

## 4. Spacing, Radius, and Layout

### 4.1 Spacing

- Use Tailwind's 4px scale (`p-1`, `p-2`, `gap-2`, `gap-4`, etc.).
- Consistent container padding: `p-4` for cards/panels, `p-6` for the main content area.
- Component gap inside lists: `gap-3` / `space-y-3`.

### 4.2 Border Radius

| Token | Value | Usage |
|---|---|---|
| `rounded-md` | `0.375rem` | Inputs, small badges |
| `rounded-lg` | `0.5rem` | Cards, panels, buttons |
| `rounded-full` | pill | Avatars, status dots, tags |

### 4.3 Shadows

- Cards/panels: `shadow-sm`.
- Raised elements (toasts, modals, popovers): `shadow-lg`.
- Never use 3D/colored shadows.

### 4.4 Page Layout

```
┌──────────────────────────────────────────────┐
│ Header (sticky): "RAG Assistant" + health    │
├──────────┬───────────────────────────────────┤
│ Sidebar  │  Main content (scrolls)           │
│ Upload   │  ┌──────────────┐                 │
│ Search   │  │  View card   │  p-6            │
│ Chat     │  │              │                 │
│          │  └──────────────┘                 │
└──────────┴───────────────────────────────────┘
```

- **Desktop (≥ md)**: fixed `w-56/64` sidebar on the left; content scrolls.
- **Mobile (< md)**: sidebar collapses to a top/bottom tab bar or a hamburger drawer; content is a single column with `p-4`.
- Sidebar active item: `bg-primary-soft text-primary font-medium`.
- Use React Router v6 for the three routes. Add a `NavLink` active-state styling.

---

## 5. Component Library

We **do not** pull in a heavy UI kit (MUI, Chakra, Ant). Build on **Tailwind + your own small components**. The only exceptions are the specialized, approved packages below.

### 5.1 Approved Third-Party Libraries

| Concern | Library | When to use | Notes |
|---|---|---|---|
| Notifications / Toastr | `react-hot-toast` | All success/error toasts | Tiny (~4KB), styleable, no deps. Wrap in a `useToast`/`notify` helper so components never call it directly. |
| Markdown rendering | `react-markdown` + `remark-gfm` | Chat answer body | See §3.2. |
| Icons | `lucide-react` | All UI icons | Tree-shakeable, consistent stroke style. Avoid mixing icon sets. |
| Routing | `react-router-dom` v6 | Navigation | Already chosen in AGENTS.md. |
| Date/relative time | none needed | — | If later needed, prefer `date-fns` (small, tree-shakeable). |
| Animations | none required | — | Use Tailwind `transition`/`animate-*` + CSS only. Do not add `framer-motion` unless explicitly requested. |

### 5.2 Explicitly NOT approved (unless requested)

- Material UI, Ant Design, Chakra UI, Bootstrap, Tailwind UI component kits.
- `framer-motion`, `react-spring` (CSS transitions suffice).
- jQuery, Bootstrap JS.

---

## 6. Third-Party Integration Rules

- **No direct library calls in components.** Every approved library must be wrapped in a small internal helper:
  - Toasts → `src/lib/toast.ts` exporting `notify.success(msg)`, `notify.error(msg)`, `notify.info(msg)`.
  - Markdown → a single `Markdown.tsx` component.
  - Icons → import directly from `lucide-react` (stateless, no wrapper needed).
- Centralize so a library swap only touches one file. This also satisfies the AGENTS.md rule against putting API/business logic in components.

### Toast helper contract

```ts
// src/lib/toast.ts
import toast from "react-hot-toast";

export const notify = {
  success: (msg: string) => toast.success(msg, { duration: 4000 }),
  error: (msg: string) => toast.error(msg, { duration: 5000 }),
  info: (msg: string) => toast.info(msg, { duration: 3000 }),
};
```

- Use `notify.error(error.message)` in API error paths and file-validation failures.
- Use `notify.success` after successful upload/ingest/search completion.
- Never show raw stack traces or `code` strings in UI (log codes to console for debugging).

---

## 7. Component Conventions

- **Use Tailwind utility classes only.** No hand-written CSS files except global resets/tokens in `src/styles/`.
- Define shared tokens as Tailwind theme extensions (colors in §2, radius in §4.2) — see `tailwind.config.ts`.
- Named exports for all components (`export function Button(...)`), per AGENTS.md.
- Keep components in `src/components/` (reusable) and `src/features/<feature>/` (feature-specific), per AGENTS.md.

### 7.1 Core building blocks to create in `src/components/`

- `Button.tsx` — variants `primary | secondary | ghost | danger`; sizes `sm | md | lg`; `loading` prop (spinner + disabled).
- `Card.tsx` — surface panel with `shadow-sm rounded-lg p-4`, optional `title`.
- `Badge.tsx` — status chip using `-soft` pairs (success/warning/error/info).
- `Spinner.tsx` — loading indicator used across all async operations.
- `EmptyState.tsx` — icon + message + optional action for empty results.
- `TextArea`/`Input` — consistent field styling + label + inline error.
- `Markdown.tsx` — the `react-markdown` wrapper.

### 7.2 Reusable behavior

- Buttons in a loading state: `disabled` + `animate-spin` icon, never hide the label abruptly.
- Disabled states: `opacity-50 cursor-not-allowed`.
- Hover states: `transition-colors` with `-600` shade for primary/status colors.

---

## 8. View / Feature Design Specs

### 8.1 Upload View

- **Drop zone**: dashed `border-2 border-dashed border-border rounded-lg p-8`, highlights to `border-primary bg-primary-soft` on drag-over. Supports click-to-browse + drag-and-drop. Accept attr limits to allowed extensions.
- **Pre-upload validation**: extensions `.pdf .docx .txt .md`, size ≤ 20 MB. Show per-file inline error via `Badge`/`notify.error` — **no network call**.
- **Progress**: bar using `onUploadProgress`, `bg-primary` fill over `bg-slate-100` track.
- **Uploaded list**: each row = filename, size, status `Badge` ("stored").
- **Ingest button**: triggers ingest; per-file results shown with status badges; failures (`status.startsWith("error:")`) get `-error` styling; show `elapsed_ms` as "Processed in X.Xs".

### 8.2 Search View

- **Form**: single query input + submit button at top of the card.
- **Results**: ordered by descending score. Each result card shows chunk text (with query terms highlighted via a `<mark>`/`bg-warning-soft`), `filename`, page number (`Page N`), and a score badge (format `0.94`, `text-success` when ≥ 0.7).
- **Empty**: `EmptyState` "No matching documents found."
- **Optional filter**: collapsible select of uploaded filenames → sends `filter: { filename }`.

### 8.3 Chat View

- **Message list**: user messages right-aligned (`bg-primary text-white rounded-lg`), assistant messages left-aligned (`bg-surface border`). 
- **Sources**: below each assistant answer, a collapsible `details`/list of `filename`, page, score chips.
- **`insufficient_context: true`**: render the friendly notice — "The system doesn't have enough information in the uploaded documents to answer that question." (with `-info` styles).
- **Latency**: subtle caption "Answered in 2.3s" under the answer.
- **Loading**: assistant message placeholder with `Spinner` while awaiting response.
- **Compose box**: bottom `TextArea` + send `Button`; disable send while empty/loading; Enter to submit, Shift+Enter for newline.

---

## 9. Feedback, Empty, and Error States

| State | Treatment |
|---|---|
| Loading | `Spinner` (centered for full-list, inline for buttons); disable relevant controls |
| Success | `notify.success` toast + green status badge or check icon |
| Error | `notify.error(message)` + inline `-error` text/badge where appropriate |
| Empty results | `EmptyState` component with contextual message |
| No documents uploaded | `EmptyState` "Upload some documents to get started." |
| Network failure | Error toast "Cannot reach server" + `retry` button that re-runs the last action |

All three views (upload/search/chat) must have explicit loading, error, and empty states. Never leave a view blank during an async operation.

---

## 10. Accessibility Checklist

- All interactive elements keyboard operable; visible focus ring (`ring-2 ring-primary/60`).
- Form fields: `label` bound via `htmlFor`/`id`; error text linked with `aria-describedby`.
- Icons: `aria-hidden="true"` when decorative; provide text for icon-only buttons via `aria-label`.
- Status changes announced to screen readers using `role="status"`/`aria-live="polite"` (toast container already does this via react-hot-toast).
- Color is never the sole conveyer of state — pair color with an icon or label (e.g. a ✅ text badge plus green).
- Contrast: meet WCAG AA (§2.3). 

---

## 11. Implementation Order (Design-Driven Build)

1. Set up Tailwind token theme (colors, radius, fonts) + shared `styles/`.
2. Build `src/components/` primitives (§7.1) + `src/lib/toast.ts`.
3. Scaffold layout: `AppLayout` with sticky header + responsive sidebar + Router v6 nav.
4. Upload view (§8.1).
5. Search view (§8.2).
6. Chat view (§8.3).
7. Polish: empty/loading/error states everywhere, responsive pass, toast wiring (`Toaster` mounted once at root).

---

## 12. Definition of Design Done

A view is "design done" when it:
- Uses only token colors/typography (§2, §3) — no hardcoded hex.
- Has loading, error, and empty states.
- Is fully keyboard accessible and passes AA contrast.
- Loads async actions with feedback, and surfaces errors as toasts + inline text.
- Renders correctly from 360px to desktop width.
- Passes `npm run lint` and `npm run typecheck`.
