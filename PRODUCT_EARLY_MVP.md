# Caliper - AI-Powered Sales Engagement Platform

## Product Vision

Caliper is an intelligent sales automation platform that combines AI-driven conversations with calendar management and lead prioritization. It enables businesses to engage with prospects 24/7 through conversational AI agents that can qualify leads, answer questions, and autonomously book meetings on behalf of sales teams.

**Tagline:** "Your AI Sales Representative That Never Sleeps"

## The Problem We're Solving

**Current Pain Points:**

- Sales teams miss leads outside business hours (60% of web traffic happens after 5 PM)
- Manual lead qualification wastes valuable sales time
- Meeting scheduling involves multiple back-and-forth emails
- Lead prioritization is subjective and inconsistent
- Sales reps spend 65% of time on non-selling activities

**Market Gap:**
Traditional chatbots are rule-based and frustrating. CRMs are passive tools. Caliper bridges the gap with intelligent, autonomous AI agents that actively engage, qualify, and convert leads.

## Core Product Idea

An AI-powered platform where businesses create "campaigns" - each campaign deploys a customizable AI agent on a shareable public link. The AI agent can:

1. **Engage** - Have natural conversations with prospects about products/services
2. **Qualify** - Score leads based on engagement, questions asked, and intent signals
3. **Schedule** - Check calendar availability and book meetings autonomously
4. **Convert** - Send follow-up emails, share resources, and nurture relationships

All conversations and actions happen through the owner's Google account (Calendar + Gmail), making it seamless for sales teams.

## Work Completed (Early MVP)

### Phase 1: Foundation ✅

- **Authentication:** Google OAuth 2.0 with token management
- **Database:** PostgreSQL with Prisma ORM (User, Campaign, Lead, Session, Meeting models)
- **UI:** Next.js 14 with shadcn/ui components
- **Deployment:** Vercel with production-ready infrastructure

### Phase 2: Campaign Management ✅

- **Campaign Types:** Book Meeting, Getting Signed Up, Promotions, Conversion Sales
- **Customization:** Custom greetings, brand colors, logo upload, AI instructions
- **Public Links:** Shareable campaign URLs (caliper.to/c/abc123)
- **Multi-Campaign:** Users can create and manage multiple campaigns

### Phase 3: AI Agent System ✅

- **Conversational AI:** Moonshot AI Kimi K2 model for natural conversations
- **Tool Execution:** 6 autonomous tools (check availability, book meeting, capture lead, share info, send email, reschedule)
- **Context Awareness:** Campaign-specific instructions and product knowledge
- **Session Management:** Persistent conversations with lead tracking

### Phase 4: Google Integration ✅

- **Calendar Sync:** Real-time availability checking via Google Calendar API
- **Meeting Booking:** Autonomous meeting creation with Google Meet links
- **Email Automation:** Send confirmations and follow-ups via Gmail API
- **Token Management:** Automatic refresh for 24/7 operation

### Phase 5: Lead Intelligence ✅

- **Priority Scoring:** Algorithmic scoring based on engagement metrics
- **Lead Status:** New, Scheduled, Converted, Archived tracking
- **Session Analytics:** Track devices, UTM parameters, referrers
- **Dashboard:** Real-time campaign performance metrics

### Phase 6: Security & Validation ✅

- **Zod Validation:** 8 schema files validating all user inputs
- **Server Actions:** 37 validated functions across 6 action files
- **Security Audit:** Comprehensive audit identifying 12 vulnerabilities
- **Token Security:** Secure OAuth flow with httpOnly cookies

## Current Features

### For Business Owners

- Create unlimited campaigns with custom branding
- Train AI agents with specific product knowledge and sales scripts
- View real-time analytics and lead prioritization
- Manage calendar and meetings from Google Calendar
- Track conversion metrics and ROI

### For Prospects (Public Experience)

- Chat with AI agent 24/7 without signup
- Get instant answers about products/services
- Book meetings instantly with real-time availability
- Receive meeting confirmations via email
- Natural, helpful conversations (not robotic)

### Technical Capabilities

- **Auto-Refresh Tokens:** Maintains 24/7 availability with Google API
- **Smart Scheduling:** IST timezone support, conflict detection
- **Lead Scoring:** Engagement-based priority calculation
- **Multi-Session:** Handle multiple concurrent conversations
- **Responsive Design:** Works on desktop, tablet, mobile

## Use Cases

### 1. B2B SaaS Sales

**Scenario:** Software company selling project management tool
**Flow:**

- Prospect visits landing page, clicks "Talk to Sales"
- AI agent explains features, pricing, and ROI
- Prospect asks specific questions about integrations
- AI provides detailed answers from product knowledge base
- Prospect agrees to demo, AI books meeting instantly
- Owner receives calendar invite and lead details

### 2. Consulting Services

**Scenario:** Business consultant offering strategic advisory
**Flow:**

- Visitor discovers consultant through LinkedIn
- Clicks public campaign link
- AI agent qualifies: company size, challenges, budget
- Shares case studies and success metrics
- Books discovery call at convenient time
- Sends pre-call questionnaire via email

### 3. Event Registrations

**Scenario:** Conference organizer promoting upcoming event
**Flow:**

- Potential attendee sees event promotion
- AI agent shares agenda, speakers, ticket options
- Answers questions about venue, schedule, networking
- Captures attendee information
- Sends registration confirmation and calendar invite

### 4. Real Estate Showings

**Scenario:** Real estate agent scheduling property viewings
**Flow:**

- Homebuyer browses listings online
- Interested in property, clicks "Schedule Viewing"
- AI agent checks agent's availability
- Books showing at preferred time
- Sends directions and property details via email

## Target Audience

### Primary Markets

1. **B2B Sales Teams** (5-50 employees)

   - Software/SaaS companies
   - Consulting firms
   - Professional services
   - Annual spend: $5K-$50K on sales tools

2. **Solopreneurs & Small Businesses**

   - Coaches and consultants
   - Freelance professionals
   - Service providers
   - Budget: $100-$500/month

3. **Marketing Agencies**
   - Lead generation campaigns
   - Client onboarding
   - Event management
   - Enterprise pricing

### Ideal Customer Profile

- **Size:** 1-100 employees
- **Industry:** B2B services, SaaS, consulting
- **Problem:** Missing leads, slow response times
- **Tech-Savvy:** Uses Google Workspace, modern tools
- **Growth-Focused:** Willing to experiment with AI

## Product Workflow

### Setup Phase (One-Time)

1. Sign up with Google account
2. Create campaign (choose type, branding)
3. Configure AI instructions and product details
4. Get shareable public link
5. Embed on website or share via social media

### Operational Phase (Automated)

1. **Lead Discovery:** Prospect visits public campaign link
2. **Engagement:** AI agent initiates conversation
3. **Qualification:** AI asks questions, scores intent
4. **Action:** Books meeting, captures email, shares resources
5. **Notification:** Owner receives lead in dashboard
6. **Follow-Up:** AI sends confirmations, reminders

### Analytics Phase (Ongoing)

1. Monitor campaign performance
2. Review lead priority scores
3. Track conversion rates
4. Optimize AI instructions
5. Refine targeting and messaging

## Market Opportunity

### Market Size

- **TAM:** $50B (Global Sales Automation Market)
- **SAM:** $8B (AI-Powered Sales Tools)
- **SOM:** $200M (AI Chatbot + Scheduling Tools for SMBs)

### Competitive Landscape

**Direct Competitors:**

- Drift, Intercom (expensive, complex)
- Calendly (no AI, manual qualification)
- Chatbase (AI chat, no calendar integration)

**Our Differentiation:**

- ✅ Autonomous meeting booking (not just chat)
- ✅ Integrated with existing tools (Google)
- ✅ Lead prioritization built-in
- ✅ Simple setup, affordable pricing
- ✅ Campaign-focused (not account-wide)

## Technology Stack

**Frontend:**

- Next.js 14 (App Router, Server Components)
- TypeScript, Tailwind CSS
- shadcn/ui components
- Vercel deployment

**Backend:**

- Next.js API Routes (Server Actions)
- Prisma ORM with PostgreSQL
- Google APIs (Calendar, Gmail, OAuth)
- AI SDK (Vercel AI SDK)

**AI/ML:**

- Moonshot AI Kimi K2 model
- Tool-calling for autonomous actions
- Context management and memory

**Infrastructure:**

- Vercel (hosting, edge functions)
- PostgreSQL (database)
- Google Cloud (OAuth, APIs)

## Next Steps

### Immediate (Weeks 1-4)

- [ ] Deploy to production with custom domain
- [ ] Create onboarding tutorial video
- [ ] Add email notification system for owners
- [ ] Implement campaign templates (pre-configured)
- [ ] Add conversation export feature

### Short-Term (Months 1-3)

- [ ] Stripe integration for paid plans
- [ ] WhatsApp/SMS integration
- [ ] Advanced analytics dashboard
- [ ] A/B testing for AI prompts
- [ ] API for third-party integrations

### Long-Term (Months 4-6)

- [ ] Multi-language support
- [ ] Voice AI agents (phone calls)
- [ ] CRM integrations (HubSpot, Salesforce)
- [ ] Team collaboration features
- [ ] White-label solution for agencies

## Metrics to Track

**Product Metrics:**

- Active campaigns per user
- Conversations per campaign
- Meeting booking conversion rate
- Lead quality scores
- Response time (AI vs human)

**Business Metrics:**

- User signups (MoM growth)
- Activation rate (created first campaign)
- Retention (30-day, 90-day)
- Revenue per customer
- Churn rate

**Success Criteria (6 Months):**

- 500 active users
- 10,000+ conversations
- 2,000+ meetings booked
- $10K MRR
- 40%+ conversion rate (visitor → lead)

## Why We'll Win

1. **AI-First:** Built for autonomous operation, not manual workflows
2. **Integration-Native:** Works with tools businesses already use
3. **Simple Setup:** 5 minutes to launch, no coding required
4. **Affordable:** 10x cheaper than enterprise alternatives
5. **Results-Driven:** Measurable ROI (more meetings = more revenue)

---

**Current Status:** Early MVP complete and functional
**Team:** Solo founder + AI development
**Stage:** Pre-launch, seeking beta users
**Contact:** [Your contact information]
