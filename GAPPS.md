# Google Apps Integration — Expanded LLM Reference

Purpose: details required for Google Calendar and Gmail integration, including auth, server actions, pagination, deep links, and common troubleshooting. This file supplies LLM-friendly operational details.

Authentication & Setup

- In Google Cloud Console: enable Calendar API and Gmail API for your project.
- Create OAuth 2.0 credentials (type: Web application). Add redirect URI: `http://localhost:3000/api/auth/callback/google` (adjust for deployment).
- Minimal scopes recommended: calendar.events, gmail.readonly, gmail.send, gmail.modify. Request only what features require.

Environment variables (examples)

- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` — OAuth client credentials.
- `NEXTAUTH_SECRET` and `NEXTAUTH_URL` — NextAuth configuration.
- `GROQ_API_KEY` — API key used by the AI SDK (if applicable).

Server Actions and Responsibilities

- `lib/google.ts` — initializes Google API clients and centralizes token refresh/management.
- `actions/google-calendar.ts` — functions: `getEvents`, `getAllEvents`, `getEventById`, `createEvent`, `updateEvent`, `deleteEvent`, `freeBusy`.
- `actions/google-email.ts` — functions: `listEmails` (paginated), `searchEmails`, `getEmailById`, `sendEmail` (MIME), `modifyMessageLabels`, `markAsRead`.

Pagination and Token Management

- Email pagination: default page size 10; use Gmail API page tokens for subsequent pages.
- Maintain an in-memory (or session-backed) token cache keyed by user and page number; an LRU cache helps manage memory.
- Example behavior: store token for page N after request; fetch token for page N+1 when user navigates.

Deep Links and Navigation

- Calendar events include an `htmlLink` — open directly in Google Calendar in user session.
- Gmail messages include `webLink` to open messages in Gmail UI.

Frontend Integration

- Use NextAuth.js to manage sign-in flow and OAuth exchange server-side.
- Client fetches data via server actions (not directly using Google tokens).
- TanStack Query is used to cache queries and perform background refreshes; invalidate caches after writes.

Security & Best Practices

- Never expose raw OAuth tokens to the browser. All sensitive calls must be server-side.
- Validate and sanitize inputs (emails, time ranges) before sending to Google APIs.
- Limit scopes and check consent screens in Google Cloud Console for deployed domains.

API Quotas & Limits

- Calendar and Gmail quotas vary; handle rate limits by retry+backoff and surface messages to users.

Troubleshooting Checklist

- Auth errors: verify OAuth credentials, redirect URIs, and requested scopes.
- Empty results: check account access and API enablement.
- Pagination issues: ensure page tokens are correctly stored and passed between calls.
- Links not opening: confirm `htmlLink` / `webLink` presence.

Notes for LLMs

- When instructing agents, specify required params (calendar id, time range, page size) and indicate if approval is required.
- Prefer server action names for deterministic behavior rather than free-form instructions that might be misinterpreted.

Keep server action names and parameter formats stable to ensure predictable agent behavior.

Environment validation (example)

```
if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
	throw new Error('Missing Google OAuth credentials');
}
```

Page token cache example (in-memory)

```ts
const pageTokenCache = new Map<string, string>();
export function setPageToken(userId: string, page: number, token?: string) {
  if (!token) return;
  pageTokenCache.set(`${userId}:page:${page}`, token);
}
export function getPageToken(userId: string, page: number) {
  return pageTokenCache.get(`${userId}:page:${page}`);
}
```

Deployment notes

- For production, store page tokens in a small key-value store (Redis) instead of memory to support multiple instances and persistence.
- Ensure OAuth redirect URIs are configured for the deployed domain and that the consent screen is approved for required scopes.

Common troubleshooting steps

- Recreate OAuth credentials and update environment variables when moving domains.
- Use Google Cloud Console logs to inspect API access issues and quota usage.
