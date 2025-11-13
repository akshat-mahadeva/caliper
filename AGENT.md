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
  instructions: `You are a helpful productivity assistant...`,
  tools: [...calendarTools, ...gmailTools],
  model: "groq/llama3-8b-8192",
  temperature: 0.7,
  maxTokens: 1000,
});
```

## Tool Definitions

### Calendar Tools (`tools/calender.tools.ts`)

- **`getUpcomingEvents`**: Retrieve only upcoming calendar events (future events)
- **`getAllEvents`**: Retrieve recent calendar events (past events, limited to last 10)
- **`createEvent`**: Create a new calendar event with approval flow
- **`deleteEvent`**: Delete a calendar event with approval flow

### Gmail Tools (`tools/gmail.tools.ts`)

- **`listEmails`**: List recent emails with pagination support
- **`searchEmails`**: Search emails using Gmail query syntax
- **`sendEmail`**: Send a new email with approval flow

## Approval System

### Approval Flow Architecture

```
User Request → Agent Intent Detection → Tool Selection → Approval Check
       ↓                                                    ↓
   Approval Dialog ←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←← User Decision
       ↓                                                    ↓
   Tool Execution ←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←←← Result Display
```

### Approval Types

- `createEvent`: Calendar event creation with attendee notifications
- `sendEmail`: Email sending with content preview
- `deleteEvent`: Event deletion with confirmation

## Pagination Implementation

### Email Pagination

- **Page Size**: 10 emails per page
- **Token Management**: Uses Gmail API page tokens for efficient pagination
- **State Management**: Page tokens stored in memory with LRU cache

```typescript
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

Events include `htmlLink` field for direct navigation: `https://calendar.google.com/calendar/event?eid=...`

### Gmail Links

Emails include `webLink` field for direct navigation: `https://mail.google.com/mail/u/0/#inbox/{messageId}`

## UI Component Mappings

### Calendar Components

- `DisplayEventToolInterface`: Renders event lists with deep links
- `AddEventToolInterface`: Event creation form with date/time pickers
- `DeleteEventToolInterface`: Deletion confirmation with event preview

### Email Components

- `DisplayEmailToolInterface`: Email list with pagination controls
- `SendEmailToolInterface`: Email composition with recipient validation
- `SearchEmailToolInterface`: Search form with Gmail query syntax help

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

Components loaded on demand to improve initial page load performance.

## Testing Strategy

### Unit Tests

```typescript
describe("getUpcomingEventsTool", () => {
  it("should return only future events", async () => {
    // Test implementation
  });
});
```

### Integration Tests

- **End-to-End Flows**: Complete user journeys
- **API Mocking**: Google API responses simulation
- **Approval Flows**: User interaction simulation

## Troubleshooting

### Common Issues

1. **"Tool execution failed"**: Check API credentials and permissions
2. **Empty results**: Verify Gmail/Calendar API access
3. **Approval stuck**: Check for modal overlay issues
4. **Links not working**: Ensure proper OAuth scopes

### Debug Mode

Enable debug logging in development to track tool execution and API responses.
