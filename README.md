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

The Gmail integration provides secure server actions for listing, searching, and sending emails with pagination support. Agent tools enable natural language email management, while client hooks handle data fetching with real-time updates.

## 📅 Calendar Integration

Calendar integration supports viewing, creating, updating, and deleting events through server actions. Agent tools allow conversational event management, with deep linking to Google Calendar for direct access.

## 🤖 AI Agent Configuration

The AI agent uses ToolLoopAgent with integrated Gmail and Calendar tools. Sensitive operations require user approval through a secure approval flow.

## 🎨 UI Components

The UI features paginated email and event lists, with deep linking support. Components are built using shadcn/ui for a modern, responsive interface.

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
