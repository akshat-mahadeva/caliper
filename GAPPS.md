# Google Apps Integration

This document outlines the integration of Google Calendar and Gmail APIs into the Cal productivity assistant, including pagination, deep linking, and secure server actions.

## Overview

The application integrates with Google Workspace APIs to provide calendar and email management through an AI chat interface. Features include OAuth 2.0 authentication, pagination for large datasets, and deep linking for seamless user experience.

## Authentication Setup

### Google Cloud Console Configuration

1. **Create Project**: Go to [Google Cloud Console](https://console.cloud.google.com/) and create/select a project.

2. **Enable APIs**:

   - Google Calendar API
   - Gmail API

3. **Create OAuth 2.0 Credentials**:

   - Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client IDs"
   - Choose "Web application"
   - Add redirect URIs: `http://localhost:3000/api/auth/callback/google` (dev) and production URL

4. **Configure OAuth Consent Screen**:
   - Add scopes: `calendar`, `calendar.readonly`, `gmail.readonly`, `gmail.send`, `gmail.modify`

### Environment Variables

Add to `.env.local`:

```env
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
NEXTAUTH_SECRET=your_secret
NEXTAUTH_URL=http://localhost:3000
GROQ_API_KEY=your_groq_key
```

## Server Actions Architecture

### Authentication Helper (`lib/google.ts`)

Provides secure token management and Google API client initialization.

```typescript
export async function getAccessToken(): Promise<string> {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) throw new Error("No access token");
  return session.accessToken as string;
}

export async function getGoogleClient(apiName: "calendar" | "gmail") {
  const accessToken = await getAccessToken();
  switch (apiName) {
    case "calendar":
      return google.calendar({ version: "v3", auth: accessToken });
    case "gmail":
      return google.gmail({ version: "v1", auth: accessToken });
  }
}
```

### Google Calendar Actions (`actions/google-calendar.ts`)

- **`getEvents(upcomingOnly: boolean)`**: Retrieve events with filtering (upcoming/recent)
- **`createEvent(eventData)`**: Create new events with attendees
- **`deleteEvent(eventId)`**: Delete events

### Gmail Actions (`actions/google-email.ts`)

- **`listEmails(pageToken?)`**: Paginated email list (10 per page)
- **`searchEmails(query, pageToken?)`**: Search emails with Gmail query syntax
- **`sendEmail(emailData)`**: Send emails with MIME formatting

## Pagination Implementation

### Email Pagination Strategy

- **Page Size**: 10 emails per page
- **Token Management**: Uses Gmail API page tokens
- **State Management**: Tokens cached in memory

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
}
```

### Usage in Components

```typescript
export function useEmails(page: number = 1) {
  return useQuery({
    queryKey: ["emails", page],
    queryFn: () => listEmails(getPageToken(page)),
    staleTime: 5 * 60 * 1000,
  });
}
```

## Deep Linking Integration

### Calendar Event Links

Events include `htmlLink` for direct navigation: `https://calendar.google.com/calendar/event?eid=...`

### Gmail Message Links

Emails include `webLink` for direct navigation: `https://mail.google.com/mail/u/0/#inbox/{messageId}`

## Frontend Integration

### Authentication Flow

Uses NextAuth.js with Google OAuth provider, requesting minimal scopes.

### React Query Integration

Provides caching, background updates, and optimistic UI updates.

### Custom Hooks

- **`useEvents(upcomingOnly)`**: Calendar data fetching
- **`useEmails(page)`**: Email data with pagination
- **`useCreateEvent()`**: Event creation with cache invalidation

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

export interface CreateEventData {
  summary: string;
  description?: string;
  start: EventDateTime;
  end: EventDateTime;
  attendees?: Attendee[];
}
```

### Email Types (`types/google-email.type.ts`)

```typescript
export interface Email {
  id: string;
  subject: string;
  from: string;
  date: string;
  snippet: string;
  webLink: string;
}

export interface PaginatedEmailResponse {
  emails: Email[];
  nextPageToken?: string;
  hasMore: boolean;
}
```

## Security Considerations

- **Minimal OAuth Scopes**: Request only necessary permissions
- **Server-Side API Calls**: All Google API interactions server-side
- **Token Security**: Secure storage with NextAuth.js
- **Input Validation**: Sanitize all inputs
- **Error Sanitization**: Never expose internal errors

## API Limits and Quotas

### Google Calendar API

- Daily: 1B requests
- Per User: 10K/100s

### Gmail API

- Daily: 1B quota units
- Per User: 250/s

## Testing Strategy

### Unit Tests

- Test server actions with mock data
- Verify error handling

### Integration Tests

- Test complete user flows
- Verify pagination and deep linking

## Troubleshooting Guide

### Authentication Issues

- Check OAuth consent screen and redirect URIs
- Verify scopes are granted

### API Errors

- Check API enablement in Google Cloud Console
- Verify permissions and quotas

### Common Issues

- Deep links: Ensure htmlLink/webLink fields returned
- Pagination: Check token storage
- Updates: Verify React Query config

## Performance Optimization

- Query caching with React Query
- Background refresh with refetchInterval
- Lazy loading of components
- Optimistic updates for better UX
- **Request Batching**: Combine multiple API calls when possible

## Future Enhancements

- **Push Notifications**: Real-time updates via Google Pub/Sub
- **Multi-Calendar Support**: Handle multiple Google calendars
- **Advanced Search**: Natural language email search
- **Bulk Operations**: Handle multiple items simultaneously
- **Offline Support**: Queue operations for when connection returns
