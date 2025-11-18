# Agent — LLM-focused reference (expanded)

Purpose: a concise but detailed reference for agent behavior, tools, approval flows, pagination, deep links, and error handling. Designed to be passed to language models as context.

Overview

- Agent type: `ToolLoopAgent` (AI SDK v6), configured in `agent/index.ts`.
- Typical run: user utterance → intent detection → tool selection → optional approval → server action execution → UI update.
- Model examples: Groq variants (e.g., `groq/llama3-8b-8192`). Temperature and max tokens should be tuned per use-case.

Tools (summary)

- Calendar tools (see `tools/calender.tools.ts`):

  - `getUpcomingEvents`: fetch future events; optional filters: calendarId, timeMin, maxResults
  - `getAllEvents`: recent events including past (limited), useful for context/history
  - `createEvent`: builds event object, supports attendees and reminders; requires approval
  - `deleteEvent`: deletes by eventId; requires approval and confirmation

- Gmail tools (see `tools/gmail.tools.ts`):
  - `listEmails`: paginated list; returns message snippets, `webLink`, and thread ids
  - `searchEmails`: accepts Gmail search query; returns matching threads/messages
  - `sendEmail`: formats MIME, sends message; requires approval and preview

Approval Details

- Approval types: `createEvent`, `sendEmail`, `deleteEvent`.
- Approval flow: agent prompts UI with action summary → user confirms or cancels → server action runs if approved.
- UI must include a clear preview (event details or email body) and note possible side effects (notifications sent to attendees, email recipients).

Pagination & State

- Email pagination: default page size 10. Use Gmail page tokens for next/previous pages.
- Token cache: in-memory Map/LRU keyed by user/session to store page tokens between requests.
- Calendar pagination: default limit is 10 events; clients may request larger limits, but agent should keep responses compact.

Deep Linking

- Calendar events include `htmlLink` (open in Google Calendar).
- Gmail messages include `webLink` for direct navigation to the message in Gmail.

Error Handling Patterns

- Retry policy: exponential backoff with up to 3 attempts for transient errors.
- Failure types and messages:
  - Authentication: instruct user to re-authenticate or check OAuth scopes.
  - Rate limiting: indicate retry or slow-down; use backoff.
  - Network: suggest retry and show cached data where appropriate.
  - Validation: surface field-level errors (invalid emails, time ranges).

Security & Best Practices

- Only call sensitive APIs (send email, write events) from server-side actions protected by OAuth tokens.
- Validate and sanitize user input passed to APIs.
- Keep minimal OAuth scopes required for features.

Notes for LLM usage

- Use consistent tool names from `tools/` to allow reliable tool invocation.
- Provide only necessary context to reduce token usage: tool signatures, approval flags, pagination hints, and deep links.
- For long conversations, include recent events or emails as context up to token limits; otherwise rely on agent tools to fetch details.

Reference locations

- `agent/` — agent setup
- `tools/` — tool definitions
- `actions/` — server action implementations

Tool signatures (recommended brief forms)

- `getUpcomingEvents({calendarId?: string, timeMin?: string, limit?: number}) -> {events: Event[]}`
- `getAllEvents({calendarId?: string, timeRange?: {from:string,to:string}, limit?: number}) -> {events: Event[]}`
- `createEvent({calendarId:string, event: Partial<Event>}) -> {eventId:string, htmlLink?:string}`
- `deleteEvent({calendarId:string, eventId:string}) -> {success:boolean}`
- `listEmails({query?:string, pageSize?:number, pageToken?:string}) -> {messages: Message[], nextPageToken?:string}`
- `searchEmails({query:string, maxResults?:number}) -> {messages: Message[]}`
- `sendEmail({to:string[], cc?:string[], subject:string, body:string}) -> {messageId:string, threadId?:string}`

Example tool call (agent -> server action)

1. Agent decides to call `createEvent` with parsed params.
2. Agent prepares payload with ISO-8601 datetimes, attendees, and reminders.
3. Agent requests approval UI with a short preview.
4. On approval, server action `actions/google-calendar.createEvent` runs and returns confirmation.

Sample response shapes

- Event: `{id, summary, start:{dateTime}, end:{dateTime}, attendees?:[], htmlLink?:string}`
- Message snippet: `{id, threadId, snippet, subject, from, date, webLink}`

Diagnostics & Logging

- Log levels: `debug` for tool inputs/outputs (no tokens), `info` for approvals and executions, `error` for failures.
- Include request IDs and user IDs in logs to trace execution across services.

Conventions for LLM Context

- When passing this file to LLMs, prefer the Tool Signatures and Example Tool Call sections to enable deterministic tooling.
- Avoid sending full user data; include only summaries or IDs and let tools fetch details as needed.
