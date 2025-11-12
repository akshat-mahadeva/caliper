# AI Productivity Assistant

A Next.js-based productivity application that integrates Google Calendar and Gmail with an AI-powered chat interface. Users can manage their calendar events and emails through natural language conversations with an AI agent.

## Features

- **AI Chat Interface**: Conversational AI agent powered by Groq API and AI SDK v6
- **Google Calendar Integration**: View, create, update, and delete calendar events
- **Gmail Integration**: Read, search, and send emails
- **Tool Approvals**: Secure approval flows for sensitive actions (sending emails, creating events)
- **Modern UI**: Built with shadcn/ui components and Tailwind CSS
- **OAuth Authentication**: Secure Google OAuth 2.0 integration

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **UI**: shadcn/ui, Tailwind CSS
- **State Management**: TanStack Query
- **AI**: AI SDK v6, Groq API, ToolLoopAgent
- **Authentication**: Google OAuth 2.0 via NextAuth.js
- **APIs**: Google Calendar API v3, Gmail API
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js 18+
- Google Cloud Console project with Calendar and Gmail APIs enabled
- OAuth 2.0 credentials from Google

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd cal
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:
   Create a `.env.local` file with:

```env
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000
GROQ_API_KEY=your_groq_api_key
```

4. Configure Google APIs:

- Enable Calendar API and Gmail API in Google Cloud Console
- Set up OAuth consent screen
- Add authorized redirect URIs

5. Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Project Structure

```
├── actions/           # Server actions for Google APIs
├── agent/            # AI agent configuration
├── app/              # Next.js app router pages
├── components/       # React components
│   ├── ai-elements/  # AI chat UI components
│   ├── chat/         # Chat interface
│   ├── emails/       # Email management UI
│   ├── events/       # Calendar events UI
│   └── ui/           # shadcn/ui components
├── hooks/            # Custom React hooks
├── lib/              # Utility functions
├── providers/        # React context providers
├── tools/            # AI tool definitions
└── types/            # TypeScript type definitions
```

## API Integrations

### Google Calendar

- View upcoming events
- Create new events with approval flow
- Update existing events
- Delete events
- Filter events by date range

### Gmail

- List recent emails
- Search emails by query
- Send emails with approval flow
- View email details

## AI Agent

The application uses a ToolLoopAgent that can:

- Understand natural language requests
- Execute appropriate tools based on user intent
- Request approvals for sensitive operations
- Provide structured responses with tool outputs

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Code Quality

- TypeScript for type safety
- ESLint for code linting
- Prettier for code formatting (via ESLint)

## Deployment

Deploy to Vercel or any Node.js hosting platform:

1. Build the application:

```bash
npm run build
```

2. Set environment variables in your hosting platform
3. Deploy the `.next` folder

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

This project is licensed under the MIT License.
