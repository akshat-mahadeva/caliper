# Caliper - AI-Powered CRM Platform

## Overview

Caliper is an AI-first CRM platform that revolutionizes lead qualification and meeting scheduling through conversational AI. Instead of traditional forms, businesses create AI-powered campaign pages where prospects engage in natural conversations that qualify leads, capture information, and book meetings automatically.

## The Problem We Solve

- **For Business Owners**: Spending hours on unqualified leads and manual meeting scheduling
- **For Prospects**: Filling tedious forms and waiting for callbacks
- **Current Solutions**: Static forms, chatbots without intelligence, or expensive sales teams

## Our Solution

1. **Create Campaign**: Business owner sets up a campaign with AI instructions and qualification criteria
2. **Share Link**: Get a public shareable link (e.g., `caliper.app/c/investor-outreach`)
3. **AI Conversations**: Prospects chat with AI that qualifies them based on conversation quality
4. **Auto-Booking**: Qualified leads get meetings booked directly to owner's Google Calendar
5. **Smart Dashboard**: View leads with priority scores, conversation transcripts, and analytics

## Core Features (MVP)

### Campaign Management

- Create unlimited campaigns with custom AI personalities
- Generate unique shareable links per campaign
- Configure qualification criteria (keywords, scoring rules)
- Enable/disable meeting booking per campaign
- Customize branding (colors, logo, welcome message)

### AI-Powered Conversations

- **Text Chat** (MVP): Natural language conversations using Groq LLMs
- **Voice Chat** (Future): ElevenLabs integration for voice-based qualification
- Context-aware responses based on campaign instructions
- Automatic email capture during conversation
- Smart intent detection and sentiment analysis

### Lead Qualification & Scoring

- Real-time scoring based on conversation quality (0-100)
- Keyword matching for qualification
- Meeting booking bonus points
- Priority ranking (Low, Medium, High, Urgent)
- Auto-qualification when threshold is met

### Meeting Scheduling

- Direct integration with Google Calendar
- Book meetings during AI conversation
- Configurable meeting duration
- Automatic calendar invites
- Meeting status tracking (scheduled, confirmed, completed, no-show)

### Analytics & Tracking

- **Attribution**: UTM parameters, referrer tracking, device/browser detection
- **Engagement**: Message count, conversation duration, response time
- **Conversion**: Visit → Lead → Qualified → Meeting funnel
- **Demographics**: Device breakdown, geographic data (IP-based)
- **Campaign Performance**: Total visits, leads, qualified rate, meeting booking rate

### Dashboard

- Campaign overview with key metrics
- Lead list with qualification scores
- Conversation transcript viewer
- Device and source analytics
- Time-series charts (7/30/180/365 days)

## Tech Stack

### Frontend

- **Framework**: Next.js 16 (App Router) - Server components, streaming
- **Language**: TypeScript - Type safety
- **UI Components**: shadcn/ui - Accessible, customizable components
- **Styling**: Tailwind CSS - Utility-first styling
- **Charts**: Recharts - Data visualization
- **State Management**: TanStack Query - Server state caching

### Backend & API

- **Server Actions**: Next.js Server Actions - Type-safe API layer
- **Database**: PostgreSQL (Supabase) - Relational data
- **ORM**: Prisma - Type-safe database client
- **Authentication**: Custom Google OAuth - Session-based auth

### AI & Integrations

- **AI SDK**: Vercel AI SDK v6 - Streaming, tool calling
- **LLM Provider**: Groq (Kimi K2 Instruct) - Fast inference
- **Voice**: ElevenLabs - TTS/STT for voice campaigns (future)
- **Calendar**: Google Calendar API - Meeting scheduling
- **Email**: Gmail API - Email integration (future)

### Infrastructure

- **Hosting**: Vercel - Edge deployment, serverless functions
- **Database**: Supabase Postgres - Managed PostgreSQL
- **Edge Runtime**: Vercel Edge Functions - Low latency globally

## Database Schema (Scalable)

### User

- Basic info: email, name, image, timezone
- OAuth: googleId, tokens, expiry
- Audit: createdAt, updatedAt, lastLoginAt

### Campaign

- Metadata: name, slug, description, type
- AI Config: instructions, model, temperature, system prompt
- Voice Config: voiceEnabled, voiceAgentId, greeting
- Qualification: keywords, scoring rules, threshold
- Settings: collectEmail, enableMeetingBooking, duration
- Branding: colors, logo, welcome message
- Analytics: totalVisits, totalLeads, totalQualified, totalMeetingsBooked

### Lead

- Contact: email, name, phone, company, role
- Scoring: qualificationScore (0-100), status, priority
- Tracking: referrer, UTM params, device, browser, OS, IP, geo
- Engagement: messageCount, duration, responseTime, sentiment
- Meeting: meetingBooked, scheduledAt, calendarEventId, status
- Metadata: customData (JSON), tags

### Conversation

- Relationship: One-to-one with Lead
- Content: Full message history
- Analysis: AI-generated summary, topics, sentiment, intent
- Voice: voiceSessionId, audioTranscript (future)

### Message

- Content: role (user/assistant/system), text
- Voice: audioUrl, transcription (future)
- Metadata: toolCalls (JSON), tokenCount, latency, sentiment

### CampaignEvent (Analytics)

- Event tracking: PAGE_VIEW, CHAT_STARTED, EMAIL_CAPTURED, etc.
- Metadata: sessionId, IP, userAgent
- Flexible: eventData (JSON) for custom tracking

## Scalability & Future Features

### Multi-Channel (Planned)

- ✅ TEXT_CHAT (MVP)
- 🔄 VOICE_CALL (ElevenLabs integration)
- 📧 EMAIL (Gmail API follow-ups)
- 💬 SMS/WhatsApp (Twilio integration)

### Advanced AI (Roadmap)

- Multiple LLM providers (OpenAI, Anthropic, custom)
- Fine-tuned models on conversation data
- A/B testing different AI personalities
- Multi-language support

### Enterprise Features

- Team collaboration (user assignment, internal notes)
- Custom fields builder
- Webhooks for CRM integration
- API for headless implementation
- White-label options

## Competitive Edge

1. **AI-First Design**: Not a chatbot addon - built from ground up for AI conversations
2. **Voice-Ready**: Architecture supports voice from day one
3. **Contextual Intelligence**: Scores based on conversation quality, not just keywords
4. **Direct Calendar Integration**: No middleware - books directly to Google Calendar
5. **Developer-Friendly**: Clean API, TypeScript throughout, documented

## Target Market

- **Primary**: SaaS founders, consultants, agencies doing outbound
- **Secondary**: Recruiting firms, venture capital firms, event organizers
- **Future**: E-commerce (product recommendations), support teams

## Pricing Strategy (Future)

- **Free**: 1 campaign, 50 conversations/month
- **Starter** ($29/mo): 5 campaigns, 500 conversations/month
- **Pro** ($99/mo): Unlimited campaigns, 5000 conversations/month, voice
- **Enterprise**: Custom pricing, white-label, dedicated support
