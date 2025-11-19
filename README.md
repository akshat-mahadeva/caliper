# Cal — README (expanded for LLM context)

Cal is an AI productivity assistant that combines Google Calendar and Gmail with conversational interfaces (text and voice). This README summarizes core functionality, setup, architecture, and developer notes useful for LLMs and engineers.

Core features

- Conversational agent that reads, searches, creates, updates, and deletes calendar events and emails.
- Approval flows for sensitive actions (send email, create/delete events).
- Email and calendar pagination with deep links into Google UIs.

Tech stack

- Framework: Next.js 16 (App Router) + TypeScript
- UI: shadcn/ui + Tailwind CSS
- State & Caching: TanStack Query
- AI: AI SDK v6 + Groq models via `ToolLoopAgent`
- Auth: NextAuth.js (Google OAuth)

Architecture overview

- Next.js frontend ↔ server actions ↔ Google APIs. Agents orchestrate tool calls and approvals.
- Key folders:
  - `actions/` — server action implementations (Google Calendar, Gmail)
  - `agent/` — agent configuration and runtime
  - `tools/` — tool definitions invoked by agents
  - `app/`, `components/` — UI, pages, and components

Getting started (dev)

1. Clone and install dependencies: `npm install`
2. Create `.env.local` with required variables:
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
   - `NEXTAUTH_SECRET`, `NEXTAUTH_URL`
   - `GROQ_API_KEY` (if using Groq)
3. Enable Calendar & Gmail APIs in Google Cloud and configure OAuth consent and redirect URIs.
4. Run: `npm run dev` and open `http://localhost:3000`.

Running and testing

- Dev server: `npm run dev`
- Build: `npm run build` → Start: `npm run start`
- Lint: `npm run lint`

Agent & tool notes

- Agents use explicit tool names; tools perform server actions. Keep tool signatures stable to avoid mis-invocations.
- Sensitive operations require approval UI: present a clear preview (event details or email content) and require user confirmation.

Pagination & context

- Email default page size: 10. Store Gmail page tokens per session to navigate pages reliably.
- Calendar queries default to 10 items sorted by start time; tools can accept explicit limits.

Security and deployment

- Never expose OAuth tokens to the client. Server actions must perform all authenticated API calls.
- Limit OAuth scopes to the minimum necessary. For production, register exact redirect URIs and verify consent screen compliance.

LLM usage guidance

Troubleshooting quick tips

- "Tool execution failed": check server logs and ensure valid OAuth tokens are present for the user.
- "Empty results" from calendar or gmail: verify API is enabled and the user granted necessary scopes.

Common developer commands

```bash
npm install
npm run dev
npm run build
npm run start
npm run lint
```

Passing context to LLMs

- Include `AGENT.md`, `CONVERSATION_README.md`, and `GAPPS.md` (these files) when constructing LLM prompts to provide tooling and integration context.
- Keep each file focused: tool signatures, example usages, approval rules, and pagination behavior are most important.

Where to look for implementation

- `agent/` for agent config
- `tools/` for tool signatures and descriptions

- `actions/` for server-side API calls

License: MIT
Next.js App ↔ AI Agent ↔ Google APIs
