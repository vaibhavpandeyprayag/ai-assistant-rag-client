# AGENTS.md — RAG Client (React + Vite)

## Role

You are the coding agent for the frontend client of the AI Assistant with RAG project.

This client is a React + Vite + TypeScript single-page application that connects to the RAG backend (`rag-backend`) to provide document upload, ingestion, semantic search, and grounded question answering.

The backend API documentation lives in `rag-backend/README.md` and `rag-backend/AGENTS.md`.

---

## Development Principles

- Analyze the existing project before making changes.
- Do not implement the entire project in one step unless explicitly requested.
- Prefer incremental implementation by phase or feature.
- Keep architecture modular and maintainable.
- Avoid unnecessary abstractions and dependencies.
- Do not rewrite working code without a clear reason.
- Preserve existing behavior unless a requirement explicitly changes it.
- When requirements are ambiguous and the ambiguity materially affects architecture or behavior, ask for clarification rather than guessing.
- Explain important technical trade-offs when proposing architectural decisions.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | React 18+ with TypeScript |
| Build tool | Vite |
| Routing | React Router v6+ (if multi-page) |
| HTTP client | Axios (preferred for interceptors, error typing, upload progress) |
| Styling | Tailwind CSS (or project-agreed CSS solution) |
| State management | React Context + hooks for light state; Zustand if complexity warrants |
| Testing | Vitest + React Testing Library |
| Linting | ESLint + Prettier |
| Package manager | npm (or pnpm — choose once and stay consistent) |

---

## Project Structure

```
rag-client/
├── public/
├── src/
│   ├── api/                  # API client layer (Axios instances, request/response types)
│   │   ├── client.ts         # Axios instance with baseURL, interceptors
│   │   ├── documents.ts      # Upload and ingest API calls
│   │   ├── search.ts         # Search API calls
│   │   ├── chat.ts           # Chat API calls
│   │   └── types.ts          # Shared API request/response TypeScript types
│   ├── components/           # Reusable UI components
│   ├── features/             # Feature-based modules (upload, search, chat)
│   ├── hooks/                # Shared custom hooks
│   ├── lib/                  # Utility functions, constants
│   ├── pages/                # Page-level route components
│   ├── styles/               # Global styles, Tailwind config
│   ├── types/                # App-wide TypeScript types
│   ├── App.tsx               # Root component, route definitions
│   └── main.tsx              # Entry point
├── .env.example              # Required env vars template
├── .eslintrc.cjs
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── AGENTS.md
```

Separate concerns into:

- **API layer** — all HTTP calls, typed request/response interfaces
- **Feature modules** — upload, search, chat each in their own directory
- **Components** — shared, reusable UI elements
- **Types** — shared TypeScript interfaces

Do not put API calls inside React components. Do not put business logic inside route handlers/components directly.

---

## Backend API Reference

The backend runs at `http://127.0.0.1:8000` by default. There is **no authentication** required. There is **no API version prefix** — all routes are at the root.

### Base URL Configuration

```
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Use this environment variable in the Axios client. Never hard-code the backend URL.

### CORS

The backend currently has **no CORS middleware**. For development, either:

1. Use Vite's built-in proxy (`vite.config.ts` proxy option — recommended), or
2. Request the backend team to add `CORSMiddleware`.

**Vite proxy config** (recommended approach):

```ts
// vite.config.ts
export default defineConfig({
  server: {
    proxy: {
      '/health': 'http://127.0.0.1:8000',
      '/documents': 'http://127.0.0.1:8000',
      '/search': 'http://127.0.0.1:8000',
      '/chat': 'http://127.0.0.1:8000',
    },
  },
});
```

When using the proxy, set `VITE_API_BASE_URL=""` (empty string) so requests go to the same origin.

### OpenAPI Docs

The backend exposes interactive API docs at `http://127.0.0.1:8000/docs` (Swagger UI). Use this during development to verify request/response shapes.

---

### Endpoint: `GET /health`

Check backend status and configuration.

**Request**: No body.

**Response** (`200 OK`):

```ts
interface HealthResponse {
  status: "ok";          // Always "ok"
  version: string;       // e.g. "0.1.0"
  embedding_model: string; // e.g. "sentence-transformers/all-MiniLM-L6-v2"
}
```

**Use case**: Display backend status on load, show embedding model info, verify connectivity.

---

### Endpoint: `POST /documents/upload`

Upload a document file to the backend. This only stores the file — it does **not** index it.

**Request**: `multipart/form-data`

| Field | Type | Required | Description |
|---|---|---|---|
| `file` | `File` | Yes | A PDF, DOCX, TXT, or Markdown file. Max 20 MB. |

The multipart field name **must** be exactly `file`.

**Response** (`201 Created`):

```ts
interface UploadResponse {
  filename: string;       // Sanitized filename (e.g. "report.pdf")
  document_id: string;    // 32-char hex ID (stable — same file always produces same ID)
  size_bytes: number;     // File size in bytes
  status: "stored";       // Always "stored"
}
```

**Error responses**:

| Status | Code | Meaning |
|---|---|---|
| 413 | `file_too_large` | File exceeds 20 MB limit |
| 415 | `unsupported_format` | Extension not in {`.pdf`, `.docx`, `.txt`, `.md`} |

**Frontend behavior**:

- Show upload progress (use Axios `onUploadProgress`).
- Validate file extension and size client-side **before** uploading to give instant feedback.
- After successful upload, store the `document_id` and `filename` for the ingest step.
- Display errors from `response.data.code` and `response.data.message`.

---

### Endpoint: `POST /documents/ingest`

Index stored documents into the vector database. This is a **separate step** after upload.

**Request** (`application/json`):

```ts
interface IngestRequest {
  filenames?: string[] | null;  // Optional. Specific filenames to index.
                                 // Omit or null = ingest ALL stored files.
                                 // Empty array = no-op (returns empty results).
}
```

**Response** (`200 OK`):

```ts
interface IngestResponse {
  results: IngestResultItem[];
  elapsed_ms: number;  // Total batch processing time
}

interface IngestResultItem {
  filename: string;
  document_id: string;  // Empty string on failure
  n_chunks: number;     // Number of chunks stored in vector DB
  status: string;       // "ok", "empty", or "error: <ExceptionType>"
  error: string | null; // Null on success; error text on failure
}
```

**Frontend behavior**:

- After uploading, prompt the user to ingest (or auto-ingest if that's the UX).
- Show per-file progress/results (each file's status and chunk count).
- Highlight files that failed (`status` starts with `"error:"`).
- Display `elapsed_ms` as a timing indicator.

---

### Endpoint: `POST /search`

Semantic similarity search over ingested documents.

**Request** (`application/json`):

```ts
interface SearchRequest {
  query: string;               // Required. Non-blank search text.
  top_k?: number | null;       // Optional. Default 5. Min 1.
  filter?: Record<string, any> | null; // Optional. Metadata equality filter.
                                        // e.g. { filename: "report.pdf" }
                                        // e.g. { document_id: "abc123..." }
}
```

**Response** (`200 OK`):

```ts
interface SearchResponse {
  results: SearchResultItem[];
}

interface SearchResultItem {
  text: string;       // The chunk text content
  score: number;      // Cosine similarity [0, 1]. Higher = more relevant.
  metadata: ChunkMetadata;
}

interface ChunkMetadata {
  chunk_id: string;     // "{document_id}::{index}"
  document_id: string;
  filename: string;
  source: string;       // Absolute file path on server
  chunk_index: number;  // Zero-based position in document
  page_number: number | null; // 1-based page, or null for TXT/MD
}
```

**Frontend behavior**:

- Show a search input with a submit button.
- Display results ranked by score (highest first).
- Show chunk text, filename, page number (if available), and score.
- Optional: highlight the query terms in the result text.
- Optional: allow filtering by specific documents (dropdown populated from uploaded filenames).
- Handle empty results gracefully — show "No results found" message.

---

### Endpoint: `POST /chat`

Grounded question answering using RAG.

**Request** (`application/json`):

```ts
interface ChatRequest {
  query: string;              // Required. Non-blank question.
  top_k?: number | null;      // Optional. Default 5. Min 1.
}
```

**Response** (`200 OK`):

```ts
interface ChatResponse {
  answer: string;              // LLM-generated answer grounded in context
  sources: ChatSource[];       // Supporting source chunks
  insufficient_context: boolean; // true = no relevant docs found, LLM was NOT called
  latency_ms: number;          // End-to-end pipeline latency
}

interface ChatSource {
  chunk_id: string;     // "{document_id}::{index}"
  filename: string;
  page_number: number | null;
  score: number;        // Cosine similarity of the retrieved chunk
}
```

**Frontend behavior**:

- Chat-style UI: user input at bottom, messages displayed in a conversation list.
- Show the answer with proper formatting (markdown rendering for the answer text).
- Display sources below or beside the answer — show filename, page number, and score.
- When `insufficient_context` is `true`, display a user-friendly message: "The system doesn't have enough information in the uploaded documents to answer that question."
- Show `latency_ms` as a subtle indicator (e.g. "Answered in 2.3s").
- Handle loading state while waiting for the response (no streaming — single JSON response).
- Show error state if the request fails.

---

### Error Response Format

All backend errors return a uniform JSON shape:

```ts
interface ApiError {
  code: string;    // Machine-readable error code
  message: string; // Human-readable description
}
```

**Known error codes**:

| Code | HTTP Status | Meaning |
|---|---|---|
| `document_not_found` | 404 | Referenced filename doesn't exist in uploads |
| `file_too_large` | 413 | File exceeds size limit |
| `unsupported_format` | 415 | File extension not supported |
| `validation_error` | 422 | Invalid request body |
| `document_parse_error` | 422 | Corrupt/unparseable document |
| `empty_document` | 422 | Document has no extractable text |
| `internal_error` | 500 | Generic server error |
| `embedding_error` | 500 | Embedding generation failed |
| `vector_store_error` | 500 | Vector database operation failed |
| `configuration_error` | 500 | Missing server config |
| `llm_auth_error` | 503 | LLM API authentication failed |
| `llm_unavailable` | 503 | LLM service unreachable |

**Frontend behavior**:

- Always check `response.data.code` and `response.data.message` from Axios error responses.
- Display `message` to the user in a toast/alert.
- Log `code` for debugging.
- Never assume the response is successful — always handle the error path.

---

## API Client Architecture

### Axios Instance

Create a single Axios instance with:

- `baseURL` from `VITE_API_BASE_URL` env var (or empty string when using Vite proxy)
- Request interceptor: attach any future headers (e.g. if auth is added later)
- Response interceptor: unwrap errors into a normalized `ApiError` type
- Timeout: 60 seconds (file ingestion can be slow)

```ts
// src/api/client.ts
import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "",
  timeout: 60_000,
  headers: {
    "Content-Type": "application/json",
  },
});
```

### Type Safety

Define all request/response types in `src/api/types.ts`. Every API function should be fully typed — no `any` in the API layer.

### API Modules

Organize API functions by domain:

- `src/api/documents.ts` — `uploadDocument(file: File)`, `ingestDocuments(filenames?: string[])`
- `src/api/search.ts` — `searchDocuments(query: string, topK?: number, filter?: Record<string, any>)`
- `src/api/chat.ts` — `sendChatMessage(query: string, topK?: number)`

Each function returns a typed Promise. Never call Axios directly from components — always go through these modules.

---

## Component Architecture

### Feature Modules

Organize by feature, not by type:

- `src/features/upload/` — `DocumentUpload.tsx`, `UploadProgress.tsx`, `useUpload.ts`
- `src/features/search/` — `SearchView.tsx`, `SearchResults.tsx`, `useSearch.ts`
- `src/features/chat/` — `ChatView.tsx`, `ChatMessage.tsx`, `SourceList.tsx`, `useChat.ts`

### Custom Hooks

Encapsulate API calls and related state in custom hooks:

- `useUpload()` — handles file selection, upload progress, ingest trigger, result state
- `useSearch()` — handles query input, search execution, results state
- `useChat()` — handles message submission, response state, conversation history

Hooks manage loading states, error states, and response data. Components consume hooks and render UI.

### Page Layout

A sensible initial layout:

```
┌─────────────────────────────────────────┐
│  Header: "RAG Assistant"                │
├──────────┬──────────────────────────────┤
│ Sidebar  │  Main Content Area           │
│          │                              │
│ [Upload] │  (Upload / Search / Chat)    │
│ [Search] │                              │
│ [Chat]   │                              │
│          │                              │
└──────────┴──────────────────────────────┘
```

Use React Router for navigation between Upload, Search, and Chat views.

---

## Upload Workflow

The upload workflow is a **two-step process**:

1. **Upload** (`POST /documents/upload`) — stores the file on the server.
2. **Ingest** (`POST /documents/ingest`) — indexes the file into the vector database.

The user must complete both steps before the document is searchable/chattable.

**Recommended UX flow**:

1. User selects one or more files.
2. Client validates extensions (`.pdf`, `.docx`, `.txt`, `.md`) and size (≤ 20 MB) before uploading.
3. Client uploads files one at a time (or in parallel), showing per-file progress.
4. On successful upload, display a list of uploaded files with their status.
5. Provide an "Ingest" button that triggers indexing for the uploaded files.
6. Show per-file ingest results (status, chunk count, errors).
7. After ingestion, the documents are available for search and chat.

---

## Configuration

### Environment Variables

Create `.env` based on `.env.example`:

```
VITE_API_BASE_URL=http://127.0.0.1:8000
# Or empty string when using Vite proxy:
# VITE_API_BASE_URL=
```

Only `VITE_`-prefixed env vars are exposed to the client bundle by Vite.

Never expose secrets (API keys, etc.) in the frontend. All LLM/API key handling happens server-side.

### Vite Config

Key settings in `vite.config.ts`:

- Dev server port (default 5173)
- Proxy configuration for backend API routes
- Path aliases (`@/` → `src/`)

---

## Coding Style

### TypeScript

- Use strict TypeScript — enable `strict: true` in `tsconfig.json`.
- Define explicit types for all props, state, API responses, and function signatures.
- Prefer `interface` for object shapes; use `type` for unions/intersections.
- Avoid `any` — use `unknown` and narrow with type guards.
- Use discriminated unions for variant types.

### React

- Use functional components with hooks exclusively.
- Use named exports (not default exports) for components.
- Keep components small and focused on one responsibility.
- Extract complex logic into custom hooks.
- Use `React.FC` sparingly — prefer explicit prop types via function parameters.

### Styling

- Use Tailwind CSS utility classes for styling.
- Keep styles co-located with components.
- Use consistent spacing, color, and typography from a shared theme/design tokens.
- Ensure responsive design — mobile-first approach.

### Naming Conventions

- Components: `PascalCase` (e.g. `DocumentUpload.tsx`)
- Hooks: `camelCase` with `use` prefix (e.g. `useUpload.ts`)
- API functions: `camelCase` (e.g. `uploadDocument`, `searchDocuments`)
- Types/Interfaces: `PascalCase` (e.g. `UploadResponse`, `SearchRequest`)
- Files: `PascalCase` for components, `camelCase` for hooks/utilities
- Constants: `UPPER_SNAKE_CASE`

---

## Error Handling

### API Errors

- Wrap all API calls in try/catch blocks.
- Use the Axios response interceptor to normalize errors into `ApiError`.
- Display user-friendly messages from `error.message` in the UI.
- Log `error.code` for debugging.
- Handle specific error codes with tailored UI (e.g. "File too large" vs "Unsupported format").

### Network Errors

- Detect network failures (no response from backend).
- Show a "Cannot reach server" message with a retry button.
- The health endpoint can be used to check connectivity.

### Loading States

- Show loading spinners/skeletons during API calls.
- Disable submit buttons while a request is in progress.
- For file uploads, show a progress bar using Axios `onUploadProgress`.

### Empty States

- Search with no results: "No matching documents found."
- Chat with `insufficient_context: true`: "The system doesn't have enough information to answer that question."
- No documents uploaded: "Upload some documents to get started."

---

## File Upload Validation

Validate **client-side** before sending to the backend:

```ts
const ALLOWED_EXTENSIONS = [".pdf", ".docx", ".txt", ".md"];
const MAX_FILE_SIZE_MB = 20;
```

- Check file extension (case-insensitive).
- Check file size against `MAX_FILE_SIZE_MB * 1024 * 1024`.
- Show immediate feedback on validation failure without making a network request.

---

## Testing

Use Vitest + React Testing Library.

### What to Test

**API Layer**:

- API functions return correctly typed data on success.
- API functions throw typed errors on failure.
- Multipart upload sends the correct field name (`file`).

**Components**:

- Components render without crashing.
- User interactions (click, type, submit) trigger expected behavior.
- Loading, success, and error states render correctly.
- File validation rejects invalid files before upload.

**Hooks**:

- State transitions (idle → loading → success/error).
- API calls are made with correct parameters.
- Cleanup on unmount.

**Integration**:

- Upload → Ingest → Search/Chat full workflow.
- Error propagation from API to UI.

### Test File Convention

Co-locate test files next to the source:

```
src/
├── api/
│   ├── documents.ts
│   └── documents.test.ts
├── features/
│   └── upload/
│       ├── DocumentUpload.tsx
│       └── DocumentUpload.test.tsx
```

### Running Tests

```bash
npm run test        # Run all tests
npm run test:watch  # Watch mode
npm run test:coverage  # With coverage
```

---

## Linting and Formatting

```bash
npm run lint        # ESLint
npm run format      # Prettier
npm run typecheck   # tsc --noEmit
```

Run all three before committing. Fix all errors before completing a task.

---

## Security

- Never hard-code API keys or secrets in the frontend code.
- Only `VITE_`-prefixed env vars are exposed to the client bundle.
- Validate file types and sizes client-side before upload (defense in depth).
- Sanitize any user-generated content before rendering (prevent XSS).
- Do not expose backend internals, stack traces, or internal paths in the UI.
- The `source` field in search metadata contains an **absolute server path** — never display it directly to the user; use `filename` instead.

---

## Agent Workflow

### For planning tasks

1. Read this `AGENTS.md`.
2. Read `rag-backend/README.md` and `rag-backend/AGENTS.md` for backend context.
3. Inspect the existing frontend repository.
4. Identify requirements, constraints, and dependencies.
5. Propose the architecture and implementation plan.
6. Break implementation into logical phases.
7. Do not write implementation code unless explicitly requested.

### For implementation tasks

1. Read this `AGENTS.md` and backend docs.
2. Inspect relevant existing code.
3. Confirm which phase/feature is being implemented.
4. Make the smallest coherent set of changes.
5. Run type checking, linting, and tests.
6. Fix failures caused by the changes.
7. Review the resulting code for consistency.
8. Update documentation when behavior or setup changes.
9. Summarize what changed and what remains.

### For debugging tasks

1. Reproduce or inspect the reported problem.
2. Identify the root cause before changing code.
3. Avoid unrelated refactoring.
4. Implement the smallest appropriate fix.
5. Add or update a regression test where practical.
6. Run the relevant test suite.

---

## Implementation Phases

### Phase 1: Project Setup

- Scaffold React + Vite + TypeScript project.
- Configure Tailwind CSS.
- Set up ESLint + Prettier.
- Create `.env.example` with `VITE_API_BASE_URL`.
- Configure Vite proxy for backend API routes.
- Verify dev server starts and can reach the backend health endpoint.

### Phase 2: API Layer

- Create Axios client instance with typed configuration.
- Define all request/response TypeScript types in `src/api/types.ts`.
- Implement `src/api/documents.ts` (upload, ingest).
- Implement `src/api/search.ts`.
- Implement `src/api/chat.ts`.
- Implement error interceptor that normalizes `ApiError` responses.

### Phase 3: Document Upload

- Build file selection UI with drag-and-drop and file picker.
- Client-side validation (extension, size).
- Upload with progress tracking.
- Ingest trigger with per-file results display.
- Uploaded documents list with status indicators.

### Phase 4: Search

- Search input with submit.
- Results display with score, filename, page number.
- Optional: metadata filter controls.
- Empty results state.

### Phase 5: Chat

- Chat message list UI.
- User input with send button.
- Answer display with markdown rendering.
- Source attribution panel.
- `insufficient_context` handling.
- Loading and latency indicator.

### Phase 6: Polish

- Responsive design.
- Error toasts/notifications.
- Empty states for all views.
- Loading skeletons.
- Keyboard accessibility.

---

## Scope Control

The frontend is focused on connecting to the RAG backend. Do not introduce:

- Backend-specific logic (embedding, chunking, LLM calls) — this is the backend's responsibility.
- Authentication/login screens (not required currently).
- Complex state management libraries unless complexity warrants it.
- Third-party UI component libraries (use Tailwind + custom components) unless explicitly requested.
- WebSockets or real-time features (the backend has no streaming endpoints).
- Server-side rendering (SSR) — this is a client-side SPA.

---

## Definition of Done

A feature is considered complete when:

- The implementation satisfies its requirement.
- The code follows the project's architecture and style.
- TypeScript compiles without errors.
- ESLint passes without errors.
- Tests exist and pass.
- Error handling covers network, validation, and API error cases.
- Loading and empty states are implemented.
- The feature works end-to-end with the running backend.
