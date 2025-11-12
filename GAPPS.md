# Google Apps Integration

This document outlines the integration of Google Calendar and Gmail APIs into the AI Productivity Assistant.

## Overview

The application integrates with Google Workspace APIs to provide calendar and email management capabilities through an AI chat interface. All integrations follow Google's OAuth 2.0 security standards and API best practices.

## Authentication Setup

### Google Cloud Console Configuration

1. **Create a Google Cloud Project**:

   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing one

2. **Enable Required APIs**:

   - Google Calendar API
   - Gmail API
   - Google+ API (for OAuth)

3. **Create OAuth 2.0 Credentials**:

   - Go to "Credentials" in the left sidebar
   - Click "Create Credentials" → "OAuth 2.0 Client IDs"
   - Choose "Web application"
   - Add authorized redirect URIs:
     - `http://localhost:3000/api/auth/callback/google` (development)
     - Your production domain + `/api/auth/callback/google`

4. **Configure OAuth Consent Screen**:
   - Set user type (Internal or External)
   - Add required scopes:
     - `https://www.googleapis.com/auth/calendar`
     - `https://www.googleapis.com/auth/gmail.readonly`
     - `https://www.googleapis.com/auth/gmail.send`
     - `https://www.googleapis.com/auth/gmail.modify`

### Environment Variables

Add the following to your `.env.local` file:

```env
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
NEXTAUTH_SECRET=your_random_secret_here
NEXTAUTH_URL=http://localhost:3000
```

## Server Actions

### Google Calendar Actions (`actions/google-calendar.ts`)

#### `getEvents()`

- **Purpose**: Retrieve user's calendar events
- **Parameters**: None (uses default calendar)
- **Returns**: Array of GoogleCalendarEvent objects
- **Scopes Required**: `https://www.googleapis.com/auth/calendar.readonly`

#### `createEvent(eventData)`

- **Purpose**: Create a new calendar event
- **Parameters**:
  - `summary`: Event title
  - `description`: Event description
  - `start`: Start date/time
  - `end`: End date/time
  - `attendees`: Array of attendee emails (optional)
- **Returns**: Created event object or error
- **Scopes Required**: `https://www.googleapis.com/auth/calendar`
- **Notes**: Includes try-catch for error handling

#### `updateEvent(eventId, updates)`

- **Purpose**: Update an existing calendar event
- **Parameters**:
  - `eventId`: Google Calendar event ID
  - `updates`: Object with fields to update
- **Returns**: Updated event object
- **Scopes Required**: `https://www.googleapis.com/auth/calendar`

#### `deleteEvent(eventId)`

- **Purpose**: Delete a calendar event
- **Parameters**:
  - `eventId`: Google Calendar event ID
- **Returns**: Success confirmation
- **Scopes Required**: `https://www.googleapis.com/auth/calendar`

#### `listEventsFilteredDynamic(filter)`

- **Purpose**: Get events with dynamic filtering
- **Parameters**:
  - `filter`: Object with date range, search terms, etc.
- **Returns**: Filtered array of events
- **Scopes Required**: `https://www.googleapis.com/auth/calendar.readonly`

### Gmail Actions (`actions/google-email.ts`)

#### `listEmails()`

- **Purpose**: Retrieve user's recent emails
- **Parameters**: None
- **Returns**: Array of email objects with metadata
- **Scopes Required**: `https://www.googleapis.com/auth/gmail.readonly`

#### `getEmailById(emailId)`

- **Purpose**: Get full email content by ID
- **Parameters**:
  - `emailId`: Gmail message ID
- **Returns**: Complete email object with body
- **Scopes Required**: `https://www.googleapis.com/auth/gmail.readonly`

#### `sendEmail(emailData)`

- **Purpose**: Send a new email
- **Parameters**:
  - `to`: Recipient email addresses
  - `subject`: Email subject
  - `body`: Email body (HTML/text)
  - `cc`: CC recipients (optional)
  - `bcc`: BCC recipients (optional)
- **Returns**: Send confirmation
- **Scopes Required**: `https://www.googleapis.com/auth/gmail.send`
- **Notes**: Includes try-catch for error handling

#### `searchEmails(query)`

- **Purpose**: Search emails using Gmail search syntax
- **Parameters**:
  - `query`: Gmail search query string
- **Returns**: Array of matching emails
- **Scopes Required**: `https://www.googleapis.com/auth/gmail.readonly`

## Frontend Integration

### Authentication Flow

The app uses NextAuth.js for authentication:

```typescript
// app/api/auth/[...nextauth]/route.ts
import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          scope:
            "https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.send",
        },
      },
    }),
  ],
};
```

### API Route Usage

Server actions are called from React components using TanStack Query:

```typescript
// hooks/use-calendar.ts
import { useQuery, useMutation } from "@tanstack/react-query";
import { getEvents, createEvent } from "@/actions/google-calendar";

export function useEvents() {
  return useQuery({
    queryKey: ["events"],
    queryFn: getEvents,
  });
}

export function useCreateEvent() {
  return useMutation({
    mutationFn: createEvent,
    onSuccess: () => {
      // Invalidate and refetch events
      queryClient.invalidateQueries({ queryKey: ["events"] });
    },
  });
}
```

### Error Handling

All server actions include proper error handling:

```typescript
// Example from createEvent
try {
  const event = await calendar.events.insert({
    calendarId: "primary",
    requestBody: eventData,
  });
  return { success: true, data: event.data };
} catch (error) {
  console.error("Error creating event:", error);
  return { success: false, error: "Failed to create event" };
}
```

## Type Definitions

### Google Calendar Types (`types/google-calendar.type.ts`)

```typescript
export interface GoogleCalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: GoogleCalendarEventTime;
  end: GoogleCalendarEventTime;
  attendees?: GoogleCalendarAttendee[];
  status: string;
}

export interface GoogleCalendarEventTime {
  dateTime?: string;
  date?: string;
  timeZone?: string;
}
```

### Gmail Types (`types/google-email.type.ts`)

```typescript
export interface GoogleEmail {
  id: string;
  threadId: string;
  labelIds: string[];
  snippet: string;
  payload: {
    headers: GoogleEmailHeader[];
    body: GoogleEmailBody;
  };
}
```

## Security Considerations

- **Scope Limitation**: Only request necessary OAuth scopes
- **Token Storage**: NextAuth.js handles secure token storage
- **Error Sanitization**: Never expose internal errors to frontend
- **Rate Limiting**: Respect Google API quotas and implement client-side throttling
- **User Consent**: Clear OAuth consent screen explaining data usage

## API Limits and Quotas

- **Calendar API**: 1 billion requests/day, 10,000 requests/100 seconds per user
- **Gmail API**: 1 billion requests/day, 250 quota units/user/second
- **Implementation**: Include exponential backoff for rate limit handling

## Testing

Use Google's OAuth playground for testing API calls:

- [Calendar API](https://developers.google.com/calendar/api/v3/reference)
- [Gmail API](https://developers.google.com/gmail/api/reference/rest)

## Troubleshooting

### Common Issues

1. **OAuth Consent Screen**: Ensure all required scopes are added
2. **Redirect URIs**: Match exactly with Google Console configuration
3. **Token Expiration**: NextAuth.js handles automatic refresh
4. **API Errors**: Check Google Cloud Console for API enablement
5. **CORS Issues**: Ensure proper headers in API responses
