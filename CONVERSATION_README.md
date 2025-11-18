# Conversation — Expanded LLM Reference

Purpose: detailed description of the conversational interfaces (text and voice), tools available to agents, approval and security considerations, and common usage patterns.

Modes of Interaction

- Text Chat

  - Powered by Groq models via AI SDK v6 and the `ToolLoopAgent` orchestration.
  - Supports multi-turn dialogues, clarifying questions, and approval flows for sensitive actions.
  - Typically limits conversation planning steps to reduce hallucination (example: max 10 steps).

- Voice Conversations
  - Uses ElevenLabs for TTS and STT, connected via WebSockets for low latency.
  - Some tools are executed client-side to speed responses, but sensitive ops still route to server actions.

Agent Tooling (summary)

- Calendar tools (server-side): `getEvents`, `getAllEvents`, `getEventById`, `createEvent`, `updateEvent`, `deleteEvent`, `listEventsFiltered`, `freeBusy`.
- Email tools (server-side): `listEmails`, `getEmailById`, `searchEmails`, `sendEmail`, `modifyMessageLabels`, `markAsRead`.

Usage patterns and examples

- User: "Schedule meeting tomorrow at 2pm with Alice" → agent: parse time/attendee → show event preview (time, length, attendees) → request approval → on confirm, call `createEvent`.
- User: "Show unread emails from Bob" → agent: call `listEmails` with a search filter → return snippets and `webLink` for each thread.
- Voice example: short voice request triggers `bookMeetings` which suggests short event times and asks for confirmation.

Approvals and UX

- Any action that modifies user data or sends messages must show a clear preview and require explicit confirmation.
- Approval UI should include: action summary, change impact, deep links, and a cancel option.
- Agents should never auto-execute sensitive tools without approval.

Security and Data Flow

- Server actions perform authenticated calls to Google APIs; client only sees limited data and confirmation prompts.
- OAuth tokens are stored server-side and never sent to the client.
- Query invalidation: after write operations, invalidate relevant TanStack Query caches to keep UI consistent.

Integration notes

- APIs: Google Calendar API v3, Gmail API. Use minimal scopes for each feature.
- Authentication: NextAuth.js with Google provider; ensure redirect URIs match OAuth credentials.

Error handling and fallback

- On API failures, surface readable messages and suggest steps (re-auth, retry later).
- For rate limits, implement backoff and inform users about retries.

Best practices for LLM prompts

- Provide explicit tool names and required params when expecting tool invocation.
- Limit context to recent relevant items (events/emails) and use tools to fetch detailed content as needed.

Notes

- Keep a small, stable subset of these lines as the main context passed to the LLM. For deeper context, allow the agent to fetch via tools.

Keep summaries concise and stable to avoid context drift when used by LLMs.

Memory policy and context window

- Short-term memory: keep last 3 user-agent turns (intent + confirmation) in conversation context.
- Long-term memory: do not store PII or credentials. Store only minimal user preferences (default calendar id, preferred timezone) if required and with user consent.

Example prompts (deterministic tool usage)

- "List my upcoming events for tomorrow" → call `getUpcomingEvents({timeMin: "2025-11-20T00:00:00Z", limit:10})`.
- "Send email to team about release" → agent composes draft, shows preview, request approval, then `sendEmail` on confirm.

Developer workflow notes

- To add a new tool: implement server action in `actions/`, expose a thin wrapper in `tools/`, update agent tool list in `agent/index.ts` and add unit tests.
- Tests: mock Google API responses for deterministic unit tests of tools and agent behavior.

Conversation examples (short)

- Text flow: user asks, agent clarifies ambiguous times, agent presents preview, user approves, tool executes, agent reports success.
- Voice flow: user issues concise command; agent may ask a 1-question clarification; on confirm, executes.
  Security & Flow
- Sensitive actions require explicit user approval
- Server actions handle API calls; client invalidates queries after changes

Integration

- Google Calendar API v3, Gmail API, NextAuth OAuth
- State: TanStack Query for caching and background refresh

Usage Examples

- Text: "Schedule meeting tomorrow 2 PM" → intent → createEvent → approval → created
- Voice: "Book 15-min with John" → bookMeetings → created

Notes

- Keep tool names stable when invoking from agents.
- Use server actions for any operation requiring OAuth tokens.
  <parameter name="filePath">/Users/mr.codiator/Documents/Web Dev Projects/cal/CONVERSATION_README.md
