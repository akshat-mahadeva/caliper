# AI Agent Configuration

This document details the AI agent implementation for the productivity assistant, including tool definitions, approval flows, and UI component mappings.

## Agent Overview

The application uses a ToolLoopAgent powered by AI SDK v6 and Groq API to provide conversational AI capabilities for managing Google Calendar and Gmail through natural language commands.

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
    Provide clear, structured responses and use the appropriate tools for each request.
  `,
  tools: [...calendarTools, ...gmailTools],
  model: "groq/llama3-8b-8192",
});
```

## Tool Definitions

### Calendar Tools (`tools/calender.tools.ts`)

#### `getEvents`

- **Purpose**: Retrieve user's calendar events
- **Parameters**: None
- **Returns**: List of upcoming events
- **UI Component**: `DisplayEventToolInterface`
- **Approval Required**: No

```typescript
{
  name: 'getEvents',
  description: 'Get upcoming calendar events',
  parameters: {},
  handler: async () => {
    const events = await getEvents()
    return {
      success: true,
      events: events.map(event => ({
        id: event.id,
        title: event.summary,
        start: event.start.dateTime || event.start.date,
        end: event.end.dateTime || event.end.date,
        description: event.description
      }))
    }
  }
}
```

#### `createEvent`

- **Purpose**: Create a new calendar event
- **Parameters**:
  - `title`: Event title (required)
  - `description`: Event description (optional)
  - `startDateTime`: Start date and time (required)
  - `endDateTime`: End date and time (required)
  - `attendees`: Email addresses of attendees (optional)
- **Returns**: Created event details
- **UI Component**: `AddEventToolInterface`
- **Approval Required**: Yes

```typescript
{
  name: 'createEvent',
  description: 'Create a new calendar event (requires approval)',
  parameters: {
    type: 'object',
    properties: {
      title: { type: 'string', description: 'Event title' },
      description: { type: 'string', description: 'Event description' },
      startDateTime: { type: 'string', description: 'Start date/time in ISO format' },
      endDateTime: { type: 'string', description: 'End date/time in ISO format' },
      attendees: { type: 'array', items: { type: 'string' }, description: 'Attendee email addresses' }
    },
    required: ['title', 'startDateTime', 'endDateTime']
  },
  handler: async (params) => {
    // Request approval first
    const approval = await requestApproval({
      type: 'createEvent',
      data: params
    })

    if (!approval.approved) {
      return { success: false, message: 'Event creation cancelled by user' }
    }

    const result = await createEvent(params)
    return result
  }
}
```

#### `updateEvent`

- **Purpose**: Update an existing calendar event
- **Parameters**:
  - `eventId`: Event ID (required)
  - `updates`: Object with fields to update
- **Returns**: Updated event details
- **UI Component**: `UpdateEventToolInterface`
- **Approval Required**: No

#### `deleteEvent`

- **Purpose**: Delete a calendar event
- **Parameters**:
  - `eventId`: Event ID (required)
- **Returns**: Deletion confirmation
- **UI Component**: `DeleteEventToolInterface`
- **Approval Required**: Yes

### Gmail Tools (`tools/gmail.tools.ts`)

#### `listEmails`

- **Purpose**: List recent emails
- **Parameters**: None
- **Returns**: List of recent emails with metadata
- **UI Component**: `DisplayEmailToolInterface`
- **Approval Required**: No

```typescript
{
  name: 'listEmails',
  description: 'List recent emails',
  parameters: {},
  handler: async () => {
    const emails = await listEmails()
    return {
      success: true,
      emails: emails.map(email => ({
        id: email.id,
        subject: email.payload.headers.find(h => h.name === 'Subject')?.value,
        from: email.payload.headers.find(h => h.name === 'From')?.value,
        date: email.payload.headers.find(h => h.name === 'Date')?.value,
        snippet: email.snippet
      }))
    }
  }
}
```

#### `sendEmail`

- **Purpose**: Send a new email
- **Parameters**:
  - `to`: Recipient email addresses (required)
  - `subject`: Email subject (required)
  - `body`: Email body (required)
  - `cc`: CC recipients (optional)
  - `bcc`: BCC recipients (optional)
- **Returns**: Send confirmation
- **UI Component**: `SendEmailToolInterface`
- **Approval Required**: Yes

```typescript
{
  name: 'sendEmail',
  description: 'Send an email (requires approval)',
  parameters: {
    type: 'object',
    properties: {
      to: { type: 'array', items: { type: 'string' }, description: 'Recipient email addresses' },
      subject: { type: 'string', description: 'Email subject' },
      body: { type: 'string', description: 'Email body content' },
      cc: { type: 'array', items: { type: 'string' }, description: 'CC recipients' },
      bcc: { type: 'array', items: { type: 'string' }, description: 'BCC recipients' }
    },
    required: ['to', 'subject', 'body']
  },
  handler: async (params) => {
    // Request approval
    const approval = await requestApproval({
      type: 'sendEmail',
      data: params
    })

    if (!approval.approved) {
      return { success: false, message: 'Email sending cancelled by user' }
    }

    const result = await sendEmail(params)
    return result
  }
}
```

#### `searchEmails`

- **Purpose**: Search emails using Gmail query syntax
- **Parameters**:
  - `query`: Search query string (required)
- **Returns**: Matching emails
- **UI Component**: `SearchEmailToolInterface`
- **Approval Required**: No

#### `getEmailDetails`

- **Purpose**: Get full content of a specific email
- **Parameters**:
  - `emailId`: Email ID (required)
- **Returns**: Complete email with full body
- **UI Component**: `EmailDetailsToolInterface`
- **Approval Required**: No

## Approval System

Sensitive operations require user approval before execution:

### Approval Flow

1. Agent requests approval with operation details
2. UI displays approval dialog with action preview
3. User confirms or cancels the action
4. Agent proceeds based on user decision

### Approval Types

- `createEvent`: Calendar event creation
- `sendEmail`: Email sending
- `deleteEvent`: Event deletion

## UI Component Mappings

Each tool has a corresponding UI component for displaying results and handling interactions:

### Calendar Components (`components/chat/tools/`)

- `DisplayEventToolInterface.tsx`: Shows list of calendar events
- `AddEventToolInterface.tsx`: Form for creating new events
- `UpdateEventToolInterface.tsx`: Form for updating events
- `DeleteEventToolInterface.tsx`: Confirmation for event deletion

### Email Components (`components/chat/tools/`)

- `DisplayEmailToolInterface.tsx`: Shows list of emails
- `SendEmailToolInterface.tsx`: Form for composing emails
- `SearchEmailToolInterface.tsx`: Search interface for emails
- `EmailDetailsToolInterface.tsx`: Full email content display

### Component Structure

Each tool interface component follows this pattern:

```typescript
interface ToolInterfaceProps {
  toolCall: ToolCall;
  onResult: (result: any) => void;
}

export function ToolInterface({ toolCall, onResult }: ToolInterfaceProps) {
  // Handle tool execution and UI rendering
  const handleExecute = async () => {
    const result = await executeTool(toolCall);
    onResult(result);
  };

  return <div className="tool-interface">{/* Tool-specific UI */}</div>;
}
```

## Error Handling

The agent includes comprehensive error handling:

- **API Errors**: Graceful handling of Google API failures
- **Validation Errors**: Input validation with clear error messages
- **Network Errors**: Retry logic with exponential backoff
- **User Errors**: Clear feedback for invalid requests

## Response Formatting

Tool responses follow a consistent structure:

```typescript
interface ToolResponse {
  success: boolean;
  data?: any;
  error?: string;
  message?: string;
}
```

## Agent Instructions

The agent follows these behavioral guidelines:

1. **Safety First**: Always request approval for sensitive actions
2. **Clarity**: Provide clear, structured responses
3. **Completeness**: Gather all required information before acting
4. **Helpfulness**: Offer suggestions and alternatives when appropriate
5. **Transparency**: Explain what actions are being taken

## Integration with Chat Interface

The agent integrates with the chat system through:

- **Tool Call Detection**: Automatic detection of user intents
- **UI Rendering**: Dynamic rendering of appropriate tool interfaces
- **State Management**: Real-time updates of conversation state
- **Approval Dialogs**: Modal overlays for user confirmations

## Performance Optimization

- **Caching**: Query results cached with TanStack Query
- **Debouncing**: Input debouncing for search operations
- **Lazy Loading**: Components loaded on demand
- **Background Processing**: Non-blocking tool executions

## Testing and Debugging

- **Tool Validation**: Unit tests for each tool function
- **UI Testing**: Component tests for tool interfaces
- **Integration Tests**: End-to-end testing of agent flows
- **Error Simulation**: Mock error scenarios for robustness

## Future Enhancements

- **Multi-calendar Support**: Handle multiple Google calendars
- **Advanced Search**: Natural language email search
- **Smart Scheduling**: AI-powered meeting suggestions
- **Bulk Operations**: Handle multiple items at once
- **Voice Integration**: Voice commands for hands-free operation
