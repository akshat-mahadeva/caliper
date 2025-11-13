# Google Apps Integration

This document outlines the comprehensive integration of Google Calendar and Gmail APIs into the Cal productivity assistant, including pagination, deep linking, and secure server actions.

## Overview

The application integrates with Google Workspace APIs to provide calendar and email management capabilities through an AI chat interface. All integrations follow Google's OAuth 2.0 security standards, implement pagination for large datasets, and include deep linking for seamless user experience.

## Authentication Setup

### Google Cloud Console Configuration

1. **Create a Google Cloud Project**:

   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing one

2. **Enable Required APIs**:

   - Google Calendar API
   - Gmail API
   - Google+ API (for OAuth - deprecated but still required)

3. **Create OAuth 2.0 Credentials**:

   - Go to "Credentials" in the left sidebar
   - Click "Create Credentials" → "OAuth 2.0 Client IDs"
   - Choose "Web application"
   - Add authorized redirect URIs:
     - `http://localhost:3000/api/auth/callback/google` (development)
     - `https://yourdomain.com/api/auth/callback/google` (production)

4. **Configure OAuth Consent Screen**:
   - Set user type (Internal or External)
   - Add required scopes:
     - `https://www.googleapis.com/auth/calendar` (read/write calendar)
     - `https://www.googleapis.com/auth/calendar.readonly` (read-only calendar)
     - `https://www.googleapis.com/auth/gmail.readonly` (read emails)
     - `https://www.googleapis.com/auth/gmail.send` (send emails)
     - `https://www.googleapis.com/auth/gmail.modify` (modify emails)

### Environment Variables

Add the following to your `.env.local` file:

```env
# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# NextAuth.js
NEXTAUTH_SECRET=your_random_secret_here
NEXTAUTH_URL=http://localhost:3000

# AI API
GROQ_API_KEY=your_groq_api_key_here
```

## Server Actions Architecture

### Authentication Helper (`lib/google.ts`)

```typescript
import { google } from "googleapis";
import { getServerSession } from "next-auth";

export async function getAccessToken(): Promise<string> {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    throw new Error("No access token available");
  }
  return session.accessToken as string;
}

export async function getGoogleClient(apiName: "calendar" | "gmail") {
  const accessToken = await getAccessToken();

  switch (apiName) {
    case "calendar":
      return google.calendar({ version: "v3", auth: accessToken });
    case "gmail":
      return google.gmail({ version: "v1", auth: accessToken });
    default:
      throw new Error(`Unknown API: ${apiName}`);
  }
}
```

### Google Calendar Actions (`actions/google-calendar.ts`)

#### `getEvents(upcomingOnly: boolean = true)`

- **Purpose**: Retrieve calendar events with filtering
- **Parameters**:
  - `upcomingOnly`: If true, only return future events; if false, return recent events
- **Returns**: Array of CalendarEvent objects with deep links
- **Scopes Required**: `https://www.googleapis.com/auth/calendar.readonly`
- **Pagination**: Returns up to 10 events, sorted by start time

```typescript
export async function getEvents(
  upcomingOnly: boolean = true
): Promise<CalendarEvent[]> {
  const calendar = await getGoogleClient("calendar");

  const timeMin = upcomingOnly ? new Date().toISOString() : undefined;

  const response = await calendar.events.list({
    calendarId: "primary",
    timeMin,
    maxResults: 10,
    singleEvents: true,
    orderBy: "startTime",
  });

  return (
    response.data.items?.map((event) => ({
      id: event.id!,
      summary: event.summary!,
      start: event.start!,
      end: event.end!,
      htmlLink: event.htmlLink!, // Deep linking support
      status: event.status!,
    })) || []
  );
}
```

#### `createEvent(eventData: CreateEventData)`

- **Purpose**: Create a new calendar event
- **Parameters**:
  - `summary`: Event title (required)
  - `description`: Event description (optional)
  - `start`: Start date/time object (required)
  - `end`: End date/time object (required)
  - `attendees`: Array of attendee objects (optional)
- **Returns**: Created CalendarEvent with deep link
- **Scopes Required**: `https://www.googleapis.com/auth/calendar`

```typescript
export async function createEvent(
  eventData: CreateEventData
): Promise<CalendarEvent> {
  const calendar = await getGoogleClient("calendar");

  const response = await calendar.events.insert({
    calendarId: "primary",
    requestBody: {
      summary: eventData.summary,
      description: eventData.description,
      start: eventData.start,
      end: eventData.end,
      attendees: eventData.attendees,
    },
  });

  return {
    id: response.data.id!,
    summary: response.data.summary!,
    start: response.data.start!,
    end: response.data.end!,
    htmlLink: response.data.htmlLink!,
    status: response.data.status!,
  };
}
```

#### `deleteEvent(eventId: string)`

- **Purpose**: Delete a calendar event
- **Parameters**:
  - `eventId`: Google Calendar event ID
- **Returns**: Success confirmation
- **Scopes Required**: `https://www.googleapis.com/auth/calendar`

```typescript
export async function deleteEvent(eventId: string): Promise<void> {
  const calendar = await getGoogleClient("calendar");
  await calendar.events.delete({
    calendarId: "primary",
    eventId,
  });
}
```

### Gmail Actions (`actions/google-email.ts`)

#### `listEmails(pageToken?: string): Promise<PaginatedEmailResponse>`

- **Purpose**: Retrieve paginated email list
- **Parameters**:
  - `pageToken`: Token for pagination (optional)
- **Returns**: PaginatedEmailResponse with emails array and pagination info
- **Scopes Required**: `https://www.googleapis.com/auth/gmail.readonly`
- **Pagination**: 10 emails per page, inbox only

```typescript
export interface PaginatedEmailResponse {
  emails: Email[];
  nextPageToken?: string;
  hasMore: boolean;
}

export async function listEmails(
  pageToken?: string
): Promise<PaginatedEmailResponse> {
  const gmail = await getGoogleClient("gmail");

  const response = await gmail.users.messages.list({
    userId: "me",
    maxResults: 10,
    pageToken,
    q: "in:inbox",
  });

  if (!response.data.messages) {
    return { emails: [], hasMore: false };
  }

  // Fetch full message details for each message
  const emails = await Promise.all(
    response.data.messages.map(async (msg) => {
      const detail = await gmail.users.messages.get({
        userId: "me",
        id: msg.id!,
      });

      return parseEmailMessage(detail.data);
    })
  );

  return {
    emails,
    nextPageToken: response.data.nextPageToken,
    hasMore: !!response.data.nextPageToken,
  };
}
```

#### `searchEmails(query: string, pageToken?: string): Promise<PaginatedEmailResponse>`

- **Purpose**: Search emails using Gmail query syntax
- **Parameters**:
  - `query`: Gmail search query (e.g., "from:john subject:meeting")
  - `pageToken`: Token for pagination (optional)
- **Returns**: PaginatedEmailResponse with matching emails
- **Scopes Required**: `https://www.googleapis.com/auth/gmail.readonly`

```typescript
export async function searchEmails(
  query: string,
  pageToken?: string
): Promise<PaginatedEmailResponse> {
  const gmail = await getGoogleClient("gmail");

  const response = await gmail.users.messages.list({
    userId: "me",
    maxResults: 10,
    pageToken,
    q: query,
  });

  // Similar processing as listEmails but with search query
  // Returns emails with webLink for deep linking to search results
}
```

#### `sendEmail(emailData: SendEmailData)`

- **Purpose**: Send a new email with MIME formatting
- **Parameters**:
  - `to`: Array of recipient email addresses
  - `subject`: Email subject
  - `body`: Email body in plain text
- **Returns**: Send confirmation with message ID
- **Scopes Required**: `https://www.googleapis.com/auth/gmail.send`

```typescript
export async function sendEmail({ to, subject, body }: SendEmailData) {
  const gmail = await getGoogleClient("gmail");

  // Create MIME message
  const mimeMessage = [
    "Content-Type: text/plain; charset=utf-8",
    "MIME-Version: 1.0",
    `To: ${to.join(", ")}`,
    `Subject: ${subject}`,
    "",
    body,
  ].join("\r\n");

  // Base64 encode
  const encodedMessage = Buffer.from(mimeMessage)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  const response = await gmail.users.messages.send({
    userId: "me",
    requestBody: {
      raw: encodedMessage,
    },
  });

  return {
    id: response.data.id,
    threadId: response.data.threadId,
    labelIds: response.data.labelIds,
  };
}
```

## Pagination Implementation

### Email Pagination Strategy

```typescript
// lib/pagination.ts
class PaginationManager {
  private pageTokens = new Map<string, string>();

  setPageToken(key: string, token: string): void {
    this.pageTokens.set(key, token);
  }

  getPageToken(key: string): string | undefined {
    return this.pageTokens.get(key);
  }

  clearTokens(): void {
    this.pageTokens.clear();
  }
}

export const paginationManager = new PaginationManager();
```

### Usage in Components

```typescript
// hooks/use-gmail.ts
export function useEmails(page: number = 1) {
  return useQuery({
    queryKey: ["emails", page],
    queryFn: async () => {
      const pageToken = paginationManager.getPageToken(`emails-${page - 1}`);
      const result = await listEmails(pageToken);

      if (result.nextPageToken) {
        paginationManager.setPageToken(`emails-${page}`, result.nextPageToken);
      }

      return result;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
```

## Deep Linking Integration

### Calendar Event Links

```typescript
interface CalendarEvent {
  id: string;
  summary: string;
  start: EventDateTime;
  end: EventDateTime;
  htmlLink: string; // Direct link: https://calendar.google.com/calendar/event?eid=...
  status: string;
}
```

### Gmail Message Links

```typescript
interface Email {
  id: string;
  subject: string;
  from: string;
  date: string;
  snippet: string;
  webLink: string; // Direct link: https://mail.google.com/mail/u/0/#inbox/{id}
}
```

### Link Generation Logic

```typescript
// For Gmail search results
export function generateGmailSearchLink(
  query: string,
  messageId: string
): string {
  const encodedQuery = encodeURIComponent(query);
  return `https://mail.google.com/mail/u/0/#search/${encodedQuery}/${messageId}`;
}

// For Gmail inbox messages
export function generateGmailInboxLink(messageId: string): string {
  return `https://mail.google.com/mail/u/0/#inbox/${messageId}`;
}
```

## Frontend Integration

### Authentication Flow (`app/api/auth/[...nextauth]/route.ts`)

```typescript
import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          scope: [
            "https://www.googleapis.com/auth/calendar",
            "https://www.googleapis.com/auth/gmail.readonly",
            "https://www.googleapis.com/auth/gmail.send",
          ].join(" "),
          access_type: "offline",
          prompt: "consent",
        },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account }) {
      if (account) {
        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      return session;
    },
  },
};
```

### React Query Integration

```typescript
// providers/query-provider.tsx
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000, // 5 minutes
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
```

### Custom Hooks

```typescript
// hooks/use-calendar.ts
export function useEvents(upcomingOnly: boolean = true) {
  return useQuery({
    queryKey: ["events", upcomingOnly ? "upcoming" : "recent"],
    queryFn: () => getEvents(upcomingOnly),
    refetchInterval: 10 * 60 * 1000, // Refresh every 10 minutes
  });
}

export function useCreateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
    },
  });
}
```

## Type Definitions

### Calendar Types (`types/google-calendar.type.ts`)

```typescript
export interface CalendarEvent {
  id: string;
  summary: string;
  start: EventDateTime;
  end: EventDateTime;
  htmlLink: string;
  status: EventStatus;
}

export interface EventDateTime {
  dateTime?: string; // For timed events
  date?: string; // For all-day events
  timeZone?: string;
}

export interface CreateEventData {
  summary: string;
  description?: string;
  start: EventDateTime;
  end: EventDateTime;
  attendees?: Attendee[];
}

export interface Attendee {
  email: string;
  displayName?: string;
}
```

### Email Types (`types/google-email.type.ts`)

```typescript
export interface Email {
  id: string;
  threadId: string;
  subject: string;
  from: string;
  to: string[];
  date: string;
  snippet: string;
  webLink: string;
  isRead: boolean;
}

export interface PaginatedEmailResponse {
  emails: Email[];
  nextPageToken?: string;
  hasMore: boolean;
}

export interface SendEmailData {
  to: string[];
  subject: string;
  body: string;
}
```

## Error Handling & Resilience

### API Error Handling

```typescript
export async function executeWithRetry<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (attempt === maxRetries) throw error;

      // Exponential backoff with jitter
      const delay = baseDelay * Math.pow(2, attempt) + Math.random() * 1000;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}
```

### User-Friendly Error Messages

```typescript
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    // Handle specific Google API errors
    if (error.message.includes("access_denied")) {
      return "Access denied. Please check your permissions.";
    }
    if (error.message.includes("quota_exceeded")) {
      return "API quota exceeded. Please try again later.";
    }
    return error.message;
  }
  return "An unexpected error occurred.";
}
```

## Security Considerations

- **Minimal Scopes**: Request only necessary OAuth scopes
- **Token Security**: NextAuth.js handles secure token storage and refresh
- **Server-Side Execution**: All API calls happen server-side via server actions
- **Input Validation**: Sanitize all user inputs before API calls
- **Error Sanitization**: Never expose internal errors or tokens to frontend
- **Rate Limiting**: Implement client-side throttling and respect API quotas

## API Limits and Quotas

### Google Calendar API

- **Daily Limit**: 1 billion requests
- **Per User Limit**: 10,000 requests per 100 seconds
- **Per Calendar Limit**: 5,000 events per calendar

### Gmail API

- **Daily Limit**: 1 billion quota units
- **Per User Limit**: 250 quota units per second
- **Quota Units**: Different operations cost different units (send=100, list=5, etc.)

### Implementation Strategy

```typescript
// lib/rate-limiter.ts
export class RateLimiter {
  private requests = new Map<string, number[]>();

  async throttle(
    key: string,
    maxRequests: number,
    windowMs: number
  ): Promise<void> {
    const now = Date.now();
    const windowStart = now - windowMs;

    const userRequests = this.requests.get(key) || [];
    const recentRequests = userRequests.filter((time) => time > windowStart);

    if (recentRequests.length >= maxRequests) {
      const oldestRequest = Math.min(...recentRequests);
      const waitTime = windowMs - (now - oldestRequest);
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }

    recentRequests.push(now);
    this.requests.set(key, recentRequests);
  }
}
```

## Testing Strategy

### Unit Tests

```typescript
describe("Google Calendar Actions", () => {
  it("should create event with valid data", async () => {
    const eventData = {
      summary: "Test Event",
      start: { dateTime: "2024-01-01T10:00:00Z" },
      end: { dateTime: "2024-01-01T11:00:00Z" },
    };

    const result = await createEvent(eventData);
    expect(result.id).toBeDefined();
    expect(result.htmlLink).toContain("calendar.google.com");
  });
});
```

### Integration Tests

```typescript
describe("Email Pagination", () => {
  it("should return paginated results", async () => {
    const result1 = await listEmails();
    expect(result1.emails).toHaveLength(10);
    expect(result1.hasMore).toBe(true);

    const result2 = await listEmails(result1.nextPageToken);
    expect(result2.emails).toHaveLength(10);
    expect(result2.emails[0].id).not.toBe(result1.emails[0].id);
  });
});
```

## Troubleshooting Guide

### Authentication Issues

1. **"Access blocked: This app's request is invalid"**

   - Check OAuth consent screen configuration
   - Verify redirect URIs match exactly

2. **"Invalid scope" errors**

   - Ensure all required scopes are added to OAuth consent screen
   - Check scope URLs are correct

3. **Token expiration**
   - NextAuth.js handles automatic refresh
   - Check NEXTAUTH_SECRET is set

### API Errors

1. **403 Forbidden**

   - Verify API is enabled in Google Cloud Console
   - Check user has granted required permissions

2. **429 Too Many Requests**

   - Implement exponential backoff
   - Check API quotas in Google Cloud Console

3. **500 Internal Server Error**
   - Check server logs for detailed error messages
   - Verify environment variables are set correctly

### Common Integration Issues

1. **Deep links not working**

   - Ensure htmlLink/webLink fields are properly returned
   - Check for proper URL encoding

2. **Pagination not working**

   - Verify page tokens are stored and retrieved correctly
   - Check for token expiration

3. **Real-time updates not working**
   - Verify refetchInterval is set in React Query
   - Check network connectivity

## Performance Optimization

- **Query Caching**: Leverage React Query's intelligent caching
- **Background Refresh**: Use refetchInterval for automatic updates
- **Lazy Loading**: Load components and data on demand
- **Optimistic Updates**: Immediate UI feedback for better UX
- **Request Batching**: Combine multiple API calls when possible

## Future Enhancements

- **Push Notifications**: Real-time updates via Google Pub/Sub
- **Multi-Calendar Support**: Handle multiple Google calendars
- **Advanced Search**: Natural language email search
- **Bulk Operations**: Handle multiple items simultaneously
- **Offline Support**: Queue operations for when connection returns
