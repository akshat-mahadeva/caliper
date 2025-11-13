# Cal - AI Productivity Assistant

A modern productivity dashboard that combines **Google Calendar** and **Gmail** with an AI-powered conversational interface. Built with Next.js 14, this application enables users to manage their calendar events and emails through natural language conversations with an AI agent.

## 🚀 Features

- **🤖 AI Chat Interface**: Conversational AI agent powered by Groq API and AI SDK v6
- **📅 Google Calendar Integration**: View, create, update, and delete calendar events with deep linking
- **📧 Gmail Integration**: Read, search, and send emails with pagination support
- **🔒 Tool Approvals**: Secure approval flows for sensitive actions (sending emails, creating events)
- **📱 Modern UI**: Built with shadcn/ui components and Tailwind CSS
- **🔐 OAuth Authentication**: Secure Google OAuth 2.0 integration
- **📄 Pagination**: Efficient loading of emails and events (10 items per page)
- **🔗 Deep Linking**: Direct links to Google Calendar events and Gmail messages
- **⚡ Real-time Updates**: Automatic data refresh with configurable intervals

## 🛠 Tech Stack

- **Framework**: Next.js 14 (App Router) with TypeScript
- **UI**: shadcn/ui, Tailwind CSS
- **State Management**: TanStack Query (React Query) for intelligent caching
- **AI**: AI SDK v6, Groq API, ToolLoopAgent
- **Authentication**: Google OAuth 2.0 via NextAuth.js
- **APIs**: Google Calendar API v3, Gmail API
- **Database**: None required (direct API integration)
- **Deployment**: Vercel-ready with serverless functions

## 🏗 Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Next.js App   │    │   AI Agent      │    │   Google APIs   │
│   (Frontend)    │◄──►│   (ToolLoop)    │◄──►│   (Calendar &   │
│                 │    │                 │    │    Gmail)      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                        │
         ▼                        ▼
┌─────────────────┐    ┌─────────────────┐
│  Server Actions │    │   Agent Tools   │
│  (API Calls)    │    │  (ToolDefs)     │
└─────────────────┘    └─────────────────┘
```

### Data Flow

1. **User Request** → AI Agent processes natural language
2. **Tool Selection** → Agent chooses appropriate tools (calendar, email)
3. **Approval Flow** → Sensitive actions require user confirmation
4. **API Execution** → Server actions call Google APIs securely
5. **Data Return** → Results displayed in UI with pagination/deep links

## 📁 Project Structure

```
├── actions/              # Server actions for secure API calls
│   ├── google-calendar.ts # Calendar CRUD operations
│   ├── google-email.ts    # Email operations with pagination
│   └── user.actions.ts    # User authentication actions
├── agent/                # AI agent configuration
│   └── index.ts          # ToolLoopAgent setup with tools
├── app/                  # Next.js App Router
│   ├── (events)/         # Calendar events pages
│   ├── api/              # API routes for auth/agent
│   ├── login/            # Authentication page
│   └── globals.css       # Global styles
├── components/           # React components
│   ├── ai-elements/      # AI chat UI components
│   ├── chat/             # Main chat interface
│   ├── emails/           # Email management UI
│   ├── events/           # Calendar events UI
│   └── ui/               # shadcn/ui component library
├── hooks/                # Custom React hooks
│   ├── use-calendar.ts   # Calendar data fetching
│   ├── use-gmail.ts      # Email data fetching with pagination
│   └── use-user.ts       # User authentication state
├── lib/                  # Utility functions
│   ├── google.ts         # Google API client setup
│   └── utils.ts          # General utilities
├── providers/            # React context providers
│   ├── query-provider.tsx # TanStack Query setup
│   └── theme-provider.tsx # Theme management
├── tools/                # AI tool definitions
│   ├── calender.tools.ts # Calendar agent tools
│   ├── gmail.tools.ts    # Email agent tools
│   └── index.ts          # Tool exports
└── types/                # TypeScript definitions
    ├── google-calendar.type.ts
    ├── google-email.type.ts
    └── user.type.ts
```

## 🔧 Getting Started

### Prerequisites

- Node.js 18+
- Google Cloud Console project with Calendar and Gmail APIs enabled
- OAuth 2.0 credentials from Google

### Installation

1. **Clone the repository:**

   ```bash
   git clone <repository-url>
   cd cal
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Environment Setup:**
   Create a `.env.local` file:

   ```env
   # Google OAuth
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret

   # NextAuth.js
   NEXTAUTH_SECRET=your_nextauth_secret
   NEXTAUTH_URL=http://localhost:3000

   # AI API
   GROQ_API_KEY=your_groq_api_key
   ```

4. **Google API Configuration:**

   - Enable Calendar API and Gmail API in Google Cloud Console
   - Set up OAuth consent screen
   - Add `http://localhost:3000/api/auth/callback/google` to authorized redirect URIs

5. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000)

## 📧 Gmail Integration

### Server Actions (`actions/google-email.ts`)

```typescript
export async function listEmails(
  pageToken?: string
): Promise<PaginatedEmailResponse> {
  const accessToken = await getAccessToken();
  const gmail = google.gmail({ version: "v1", auth: accessToken });

  const response = await gmail.users.messages.list({
    userId: "me",
    maxResults: 10,
    pageToken,
    q: "in:inbox",
  });

  // Process messages and return paginated response
  return {
    emails: processedEmails,
    nextPageToken: response.data.nextPageToken,
    hasMore: !!response.data.nextPageToken,
  };
}
```

### Agent Tools (`tools/gmail.tools.ts`)

```typescript
export const listEmailsTool: Tool = {
  name: "listEmails",
  description: "List recent emails from inbox",
  parameters: {
    type: "object",
    properties: {
      page: { type: "number", description: "Page number for pagination" },
    },
  },
  execute: async ({ page = 1 }) => {
    const pageToken = page > 1 ? getPageToken(page) : undefined;
    const result = await listEmails(pageToken);
    return result.emails; // Agent gets clean array
  },
};
```

### Client Hook (`hooks/use-gmail.ts`)

```typescript
export function useEmails(page: number = 1) {
  return useQuery({
    queryKey: ["emails", page],
    queryFn: () => listEmails(getPageToken(page)),
    refetchInterval: 30000, // Real-time updates
    staleTime: 10000,
  });
}
```

## 📅 Calendar Integration

### Server Actions (`actions/google-calendar.ts`)

```typescript
export async function getEvents(
  upcomingOnly: boolean = true
): Promise<CalendarEvent[]> {
  const accessToken = await getAccessToken();
  const calendar = google.calendar({ version: "v3", auth: accessToken });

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
    })) || []
  );
}
```

### Agent Tools (`tools/calender.tools.ts`)

```typescript
export const getUpcomingEventsTool: Tool = {
  name: "getUpcomingEvents",
  description: "Get upcoming calendar events",
  execute: async () => {
    return await getEvents(true); // Only upcoming events
  },
};

export const getAllEventsTool: Tool = {
  name: "getAllEvents",
  description: "Get recent calendar events (last 10)",
  execute: async () => {
    return await getEvents(false); // All recent events
  },
};
```

## 🤖 AI Agent Configuration

### Agent Setup (`agent/index.ts`)

```typescript
import { ToolLoopAgent } from "@copilotkit/runtime";
import { gmailTools } from "../tools/gmail.tools";
import { calendarTools } from "../tools/calender.tools";

export const agent = new ToolLoopAgent({
  tools: [...gmailTools, ...calendarTools],
  runtime: "copilotkit",
  temperature: 0.7,
  maxTokens: 1000,
});
```

### Tool Approval Flow

Sensitive operations require user approval:

```typescript
// Example: Email sending requires approval
export const sendEmailTool: Tool = {
  name: "sendEmail",
  description: "Send an email (requires approval)",
  requiresApproval: true, // Triggers approval UI
  execute: async ({ to, subject, body }) => {
    // Approval granted, proceed with sending
    return await sendEmail({ to, subject, body });
  },
};
```

## 🎨 UI Components

### Pagination Component

```typescript
// components/emails/EmailList.tsx
export function EmailList() {
  const [page, setPage] = useState(1);
  const { data: emailData } = useEmails(page);

  return (
    <div>
      {emailData?.emails.map((email) => (
        <EmailItem key={email.id} email={email} />
      ))}
      {emailData?.hasMore && (
        <Button onClick={() => setPage((p) => p + 1)}>Load More</Button>
      )}
    </div>
  );
}
```

### Deep Linking

```typescript
// components/events/EventItem.tsx
export function EventItem({ event }: { event: CalendarEvent }) {
  return (
    <div>
      <h3>{event.summary}</h3>
      <a href={event.htmlLink} target="_blank" rel="noopener">
        Open in Google Calendar
      </a>
    </div>
  );
}
```

## 🚀 Deployment

### Vercel Deployment

1. **Connect Repository:**

   - Import project to Vercel
   - Set build command: `npm run build`
   - Set output directory: `.next`

2. **Environment Variables:**

   - Add all environment variables from `.env.local`
   - Ensure `NEXTAUTH_URL` points to production domain

3. **Build Settings:**
   - Node.js version: 18.x
   - Install command: `npm install`

### Production Optimizations

- Server actions run on Vercel serverless functions
- Static assets served via CDN
- API routes optimized for cold starts

## 🔍 Development

### Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

### Code Quality

- **TypeScript**: Strict type checking enabled
- **ESLint**: Code linting with Next.js rules
- **Prettier**: Code formatting via ESLint

### Testing

```bash
# Run tests (when implemented)
npm run test
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make changes and test thoroughly
4. Commit changes: `git commit -m 'Add amazing feature'`
5. Push to branch: `git push origin feature/amazing-feature`
6. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - The React framework
- [shadcn/ui](https://ui.shadcn.com/) - Beautiful UI components
- [AI SDK](https://sdk.vercel.ai/) - AI integration framework
- [Google APIs](https://developers.google.com/apis) - Calendar and Gmail APIs

---

Built with ❤️ using Next.js, TypeScript, and AI SDK v6
