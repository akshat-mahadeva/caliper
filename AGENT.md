# AI Agent Configuration

This document details the AI agent implementation for the Cal productivity assistant, including tool definitions, approval flows, pagination support, and deep linking integration.

## Agent Overview

The application uses a ToolLoopAgent powered by AI SDK v6 and Groq API to provide conversational AI capabilities for managing Google Calendar and Gmail through natural language commands. The agent distinguishes between different types of event queries and handles pagination for large datasets.

## Agent Configuration (`agent/index.ts`)

```typescript
import { ToolLoopAgent } from "@copilotkit/runtime";
import { calendarTools } from "@/tools/calender.tools";
import { gmailTools } from "@/tools/gmail.tools";

export const agent = new ToolLoopAgent({
  instructions: `
    You are a helpful productivity assistant that can manage calendar events and emails.
    Always request user approval before performing sensitive actions like sending emails or creating calendar events.
    When creating events, ensure you have all required information: title, date/time, duration.
    For emails, always confirm recipient, subject, and content before sending.
    Distinguish between "upcoming events" (future events) and "recent events" or "last events" (past events).
    Provide clear, structured responses and use the appropriate tools for each request.
  `,
  tools: [...calendarTools, ...gmailTools],
  model: "groq/llama3-8b-8192",
  temperature: 0.7,
  maxTokens: 1000,
});
```

## Tool Definitions

### Calendar Tools (`tools/calender.tools.ts`)

#### `getUpcomingEvents`

- **Purpose**: Retrieve only upcoming calendar events (future events)
- **Parameters**: None
- **Returns**: Array of upcoming events with deep links
- **UI Component**: `DisplayEventToolInterface`
- **Approval Required**: No

```typescript
export const getUpcomingEventsTool: Tool = {
  name: "getUpcomingEvents",
  description: "Get upcoming calendar events (future events only)",
  parameters: {
    type: "object",
    properties: {},
  },
  execute: async () => {
    const events = await getEvents(true); // upcomingOnly = true
    return events.map((event) => ({
      id: event.id,
      summary: event.summary,
      start: event.start,
      end: event.end,
      htmlLink: event.htmlLink, // Deep linking support
      status: "upcoming",
    }));
  },
};
```

#### `getAllEvents`

- **Purpose**: Retrieve recent calendar events (past events, limited to last 10)
- **Parameters**: None
- **Returns**: Array of recent events with deep links
- **UI Component**: `DisplayEventToolInterface`
- **Approval Required**: No

```typescript
export const getAllEventsTool: Tool = {
  name: "getAllEvents",
  description: "Get recent calendar events (last 10 events including past)",
  parameters: {
    type: "object",
    properties: {},
  },
  execute: async () => {
    const events = await getEvents(false); // upcomingOnly = false
    return events.slice(0, 10).map((event) => ({
      id: event.id,
      summary: event.summary,
      start: event.start,
      end: event.end,
      htmlLink: event.htmlLink,
      status:
        new Date(event.start.dateTime || event.start.date) > new Date()
          ? "upcoming"
          : "past",
    }));
  },
};
```

#### `createEvent`

- **Purpose**: Create a new calendar event with approval flow
- **Parameters**:
  - `title`: Event title (required)
  - `description`: Event description (optional)
  - `startDateTime`: Start date and time in ISO format (required)
  - `endDateTime`: End date and time in ISO format (required)
  - `attendees`: Array of attendee email addresses (optional)
- **Returns**: Created event details with deep link
- **UI Component**: `AddEventToolInterface`
- **Approval Required**: Yes

```typescript
export const createEventTool: Tool = {
  name: "createEvent",
  description: "Create a new calendar event (requires approval)",
  parameters: {
    type: "object",
    properties: {
      title: { type: "string", description: "Event title" },
      description: { type: "string", description: "Event description" },
      startDateTime: {
        type: "string",
        description: "Start date/time in ISO format",
      },
      endDateTime: {
        type: "string",
        description: "End date/time in ISO format",
      },
      attendees: {
        type: "array",
        items: { type: "string" },
        description: "Attendee email addresses",
      },
    },
    required: ["title", "startDateTime", "endDateTime"],
  },
  requiresApproval: true,
  execute: async ({
    title,
    description,
    startDateTime,
    endDateTime,
    attendees,
  }) => {
    const result = await createEvent({
      summary: title,
      description,
      start: { dateTime: startDateTime },
      end: { dateTime: endDateTime },
      attendees: attendees?.map((email) => ({ email })),
    });

    return {
      success: true,
      event: {
        id: result.id,
        summary: result.summary,
        htmlLink: result.htmlLink,
        start: result.start,
        end: result.end,
      },
    };
  },
};
```

#### `deleteEvent`

- **Purpose**: Delete a calendar event with approval flow
- **Parameters**:
  - `eventId`: Event ID (required)
- **Returns**: Deletion confirmation
- **UI Component**: `DeleteEventToolInterface`
- **Approval Required**: Yes

```typescript
export const deleteEventTool: Tool = {
  name: "deleteEvent",
  description: "Delete a calendar event (requires approval)",
  parameters: {
    type: "object",
    properties: {
      eventId: { type: "string", description: "Event ID to delete" },
    },
    required: ["eventId"],
  },
  requiresApproval: true,
  execute: async ({ eventId }) => {
    await deleteEvent(eventId);
    return { success: true, message: "Event deleted successfully" };
  },
};
```

### Gmail Tools (`tools/gmail.tools.ts`)

#### `listEmails`

- **Purpose**: List recent emails with pagination support
- **Parameters**:
  - `page`: Page number for pagination (optional, defaults to 1)
- **Returns**: Array of email objects (max 10 per page)
- **UI Component**: `DisplayEmailToolInterface`
- **Approval Required**: No

```typescript
export const listEmailsTool: Tool = {
  name: "listEmails",
  description: "List recent emails from inbox with pagination",
  parameters: {
    type: "object",
    properties: {
      page: {
        type: "number",
        description: "Page number (10 emails per page)",
        default: 1,
      },
    },
  },
  execute: async ({ page = 1 }) => {
    const pageToken = page > 1 ? getPageToken(page) : undefined;
    const result = await listEmails(pageToken);

    return result.emails.map((email) => ({
      id: email.id,
      subject: email.subject,
      from: email.from,
      date: email.date,
      snippet: email.snippet,
      webLink: `https://mail.google.com/mail/u/0/#inbox/${email.id}`, // Deep linking
    }));
  },
};
```

#### `searchEmails`

- **Purpose**: Search emails using Gmail query syntax
- **Parameters**:
  - `query`: Search query string (required)
  - `page`: Page number for pagination (optional)
- **Returns**: Array of matching emails
- **UI Component**: `SearchEmailToolInterface`
- **Approval Required**: No

```typescript
export const searchEmailsTool: Tool = {
  name: "searchEmails",
  description: "Search emails using Gmail query syntax",
  parameters: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: 'Gmail search query (e.g., "from:john subject:meeting")',
      },
      page: { type: "number", description: "Page number", default: 1 },
    },
    required: ["query"],
  },
  execute: async ({ query, page = 1 }) => {
    const pageToken = page > 1 ? getPageToken(page) : undefined;
    const result = await searchEmails(query, pageToken);

    return result.emails.map((email) => ({
      id: email.id,
      subject: email.subject,
      from: email.from,
      date: email.date,
      snippet: email.snippet,
      webLink: `https://mail.google.com/mail/u/0/#search/${encodeURIComponent(
        query
      )}/${email.id}`,
    }));
  },
};
```

#### `sendEmail`

- **Purpose**: Send a new email with approval flow
- **Parameters**:
  - `to`: Recipient email addresses (required, array)
  - `subject`: Email subject (required)
  - `body`: Email body in plain text (required)
- **Returns**: Send confirmation with message ID
- **UI Component**: `SendEmailToolInterface`
- **Approval Required**: Yes

```typescript
export const sendEmailTool: Tool = {
  name: "sendEmail",
  description: "Send an email (requires approval)",
  parameters: {
    type: "object",
    properties: {
      to: {
        type: "array",
        items: { type: "string" },
        description: "Recipient email addresses",
      },
      subject: { type: "string", description: "Email subject" },
      body: { type: "string", description: "Email body content" },
    },
    required: ["to", "subject", "body"],
  },
  requiresApproval: true,
  execute: async ({ to, subject, body }) => {
    const result = await sendEmail({ to, subject, body });
    return {
      success: true,
      messageId: result.id,
      message: "Email sent successfully",
    };
  },
};
```

## Approval System

### Approval Flow Architecture

```
User Request → Agent Intent Detection → Tool Selection → Approval Check
       ↓                                                    ↓
   Approval Dialog ←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←← User Decision
       ↓                                                    ↓
   Tool Execution ←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←← Result Display
```

### Approval Types

- `createEvent`: Calendar event creation with attendee notifications
- `sendEmail`: Email sending with content preview
- `deleteEvent`: Event deletion with confirmation

### Approval UI Components

```typescript
// components/ai-elements/approval-dialog.tsx
interface ApprovalDialogProps {
  toolCall: ToolCall;
  onApprove: () => void;
  onReject: () => void;
}

export function ApprovalDialog({
  toolCall,
  onApprove,
  onReject,
}: ApprovalDialogProps) {
  const getApprovalContent = () => {
    switch (toolCall.name) {
      case "createEvent":
        return <EventApprovalPreview event={toolCall.parameters} />;
      case "sendEmail":
        return <EmailApprovalPreview email={toolCall.parameters} />;
      case "deleteEvent":
        return <DeleteApprovalPreview eventId={toolCall.parameters.eventId} />;
    }
  };

  return (
    <Dialog>
      <DialogHeader>
        <DialogTitle>Confirm Action</DialogTitle>
        <DialogDescription>
          Please review and confirm this action.
        </DialogDescription>
      </DialogHeader>
      {getApprovalContent()}
      <DialogFooter>
        <Button variant="outline" onClick={onReject}>
          Cancel
        </Button>
        <Button onClick={onApprove}>Confirm</Button>
      </DialogFooter>
    </Dialog>
  );
}
```

## Pagination Implementation

### Email Pagination

- **Page Size**: 10 emails per page
- **Token Management**: Uses Gmail API page tokens for efficient pagination
- **State Management**: Page tokens stored in memory with LRU cache

```typescript
// lib/pagination.ts
const pageTokenCache = new Map<string, string>();

export function getPageToken(page: number): string | undefined {
  return pageTokenCache.get(`page-${page}`);
}

export function setPageToken(page: number, token: string): void {
  pageTokenCache.set(`page-${page + 1}`, token);
}
```

### Calendar Pagination

- **Default Limit**: 10 events per request
- **Time-based Filtering**: Upcoming vs. all events
- **Sorting**: Events ordered by start time

## Deep Linking Integration

### Google Calendar Links

```typescript
interface CalendarEvent {
  id: string;
  summary: string;
  start: EventDateTime;
  end: EventDateTime;
  htmlLink: string; // Direct link to Google Calendar event
}
```

### Gmail Links

```typescript
interface Email {
  id: string;
  subject: string;
  from: string;
  date: string;
  snippet: string;
  webLink: string; // Direct link to Gmail message
}
```

### Link Generation

- **Calendar Events**: Uses `event.htmlLink` from Google Calendar API
- **Gmail Messages**: Constructs URLs using `https://mail.google.com/mail/u/0/#inbox/{messageId}`
- **Search Results**: Includes search query in URL for context

## UI Component Mappings

### Calendar Components

- `DisplayEventToolInterface`: Renders event lists with deep links
- `AddEventToolInterface`: Event creation form with date/time pickers
- `DeleteEventToolInterface`: Deletion confirmation with event preview

### Email Components

- `DisplayEmailToolInterface`: Email list with pagination controls
- `SendEmailToolInterface`: Email composition with recipient validation
- `SearchEmailToolInterface`: Search form with Gmail query syntax help

### Component Architecture

```typescript
interface ToolInterfaceProps<T = any> {
  toolCall: ToolCall;
  onResult: (result: T) => void;
  onApproval?: (approved: boolean) => void;
}

export function DisplayEventToolInterface({
  toolCall,
  onResult,
}: ToolInterfaceProps<CalendarEvent[]>) {
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  useEffect(() => {
    if (toolCall.state === "executing") {
      // Show loading state
    } else if (toolCall.result) {
      setEvents(toolCall.result);
      onResult(toolCall.result);
    }
  }, [toolCall, onResult]);

  return (
    <div className="event-list">
      {events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}
```

## Error Handling & Resilience

### API Error Handling

```typescript
export async function executeWithRetry<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3
): Promise<T> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (attempt === maxRetries) throw error;

      // Exponential backoff
      await new Promise((resolve) =>
        setTimeout(resolve, Math.pow(2, attempt) * 1000)
      );
    }
  }
}
```

### User-Friendly Error Messages

- **Authentication Errors**: Clear login prompts
- **Rate Limiting**: Automatic retry with backoff
- **Network Issues**: Offline detection and retry
- **Validation Errors**: Specific field-level feedback

## Performance Optimizations

### Caching Strategy

- **React Query**: Intelligent caching with stale-while-revalidate
- **Background Updates**: Automatic refetch for real-time data
- **Optimistic Updates**: Immediate UI feedback for actions

### Lazy Loading

```typescript
const DisplayEventToolInterface = lazy(
  () => import("./DisplayEventToolInterface")
);

export function ToolInterfaceRenderer({ toolCall }: { toolCall: ToolCall }) {
  return (
    <Suspense fallback={<Skeleton />}>
      <DisplayEventToolInterface toolCall={toolCall} />
    </Suspense>
  );
}
```

## Testing Strategy

### Unit Tests

```typescript
describe("getUpcomingEventsTool", () => {
  it("should return only future events", async () => {
    const mockEvents = [
      { start: { dateTime: "2024-01-01T10:00:00Z" } }, // Past
      { start: { dateTime: "2024-12-01T10:00:00Z" } }, // Future
    ];

    // Mock getEvents to return mockEvents
    const result = await getUpcomingEventsTool.execute({});

    expect(result).toHaveLength(1);
    expect(result[0].status).toBe("upcoming");
  });
});
```

### Integration Tests

- **End-to-End Flows**: Complete user journeys
- **API Mocking**: Google API responses simulation
- **Approval Flows**: User interaction simulation

## Future Enhancements

- **Advanced Natural Language**: Better intent recognition
- **Bulk Operations**: Handle multiple emails/events at once
- **Smart Suggestions**: AI-powered scheduling recommendations
- **Voice Commands**: Integration with speech recognition
- **Multi-Account Support**: Handle multiple Google accounts
- **Offline Mode**: Queue actions for when connection returns

## Troubleshooting

### Common Issues

1. **"Tool execution failed"**: Check API credentials and permissions
2. **Empty results**: Verify Gmail/Calendar API access
3. **Approval stuck**: Check for modal overlay issues
4. **Links not working**: Ensure proper OAuth scopes

### Debug Mode

Enable debug logging:

```typescript
const DEBUG = process.env.NODE_ENV === "development";

if (DEBUG) {
  console.log("Tool execution:", toolCall);
  console.log("API response:", response);
}
```
