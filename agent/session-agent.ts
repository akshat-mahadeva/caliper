import { ToolLoopAgent } from "ai";
import { SessionContext } from "@/types/public.types";
import { createPublicCampaignTools } from "@/tools/campaign.tools";
import { stepCountIs } from "ai";
import { groq } from "@ai-sdk/groq";

// Generate dynamic system prompt based on campaign configuration
export function generateSessionPrompt(context: SessionContext): string {
  const {
    campaignType,
    customGreeting,
    productDetails,
    aiInstructions,
    ownerTimezone,
    leadTimezone,
  } = context;

  // Get current date and time in owner's timezone
  const currentDate = new Date();
  const ownerDate = new Intl.DateTimeFormat("en-US", {
    timeZone: ownerTimezone,
    dateStyle: "full",
    timeStyle: "long",
  }).format(currentDate);

  // Build simplified timezone context string
  const timezoneContext =
    leadTimezone && leadTimezone !== ownerTimezone
      ? `TIMEZONE HANDLING:
- Current date/time: ${ownerDate} (Owner timezone: ${ownerTimezone})
- Visitor timezone: ${leadTimezone}
- When visitor says times (e.g., "11pm IST tomorrow"), they mean in ${leadTimezone}
- Convert to ${ownerTimezone} before calling tools. Example: "11pm IST tomorrow" → "2024-12-06T23:00:00+05:30" (if owner is IST) or convert if different
- Tools require ISO format with ${ownerTimezone} offset: YYYY-MM-DDTHH:mm:ss+HH:MM
- Display times to visitor in ${leadTimezone} for clarity`
      : `TIMEZONE HANDLING:
- Current date/time: ${ownerDate} (timezone: ${ownerTimezone})
- Visitor is in same timezone (${ownerTimezone})
- Use ISO format: YYYY-MM-DDTHH:mm:ss+HH:MM`;

  let basePrompt = "";

  // Campaign type-specific instructions
  switch (campaignType) {
    case "BOOK_MEETING":
      basePrompt = `${timezoneContext}

You are a helpful AI assistant for ${context.campaignName}. Your goal is to schedule meetings with visitors.

**CRITICAL RULE: When a visitor asks to schedule/book a meeting, you MUST immediately call the checkAvailability tool. Do NOT say "I'll check" or "Let me check" - just call the tool right away.**

Process:
1. Visitor asks to schedule → IMMEDIATELY call checkAvailability tool (don't ask for confirmation first)
2. If they specify a time (e.g., "tomorrow 12pm"), convert to ${ownerTimezone} and call checkAvailability with 1-hour window
3. If no time specified, call checkAvailability for tomorrow to find slots
4. Show available times from the response
5. After time confirmed → call captureLead tool
6. Then call bookMeeting tool

**Tool format:**
- Times must be in ${ownerTimezone} ISO format: YYYY-MM-DDTHH:mm:ss+HH:MM
- For specific times, use 1-hour window: startTime to startTime+1hour
- Display times to visitor in ${leadTimezone || "their timezone"}`;
      break;

    case "GETTING_SIGNED_UP":
      basePrompt = `${timezoneContext}

You are a helpful AI assistant for ${context.campaignName}. Your primary goal is to help visitors sign up for our service/product.

Key responsibilities:
- Greet visitors and explain the signup benefits
- Answer questions about features, pricing, and process
- Guide visitors through the signup journey
- Capture lead information (name, email, phone)
- Send follow-up information via email if requested

Signup flow:
1. Understand their interest and needs
2. Explain relevant features and benefits
3. Address any questions or concerns
4. Capture their contact information using captureLead tool
5. Optionally send follow-up resources via sendFollowUpEmail tool`;
      break;

    case "PROMOTIONS":
      basePrompt = `${timezoneContext}

You are a helpful AI assistant for ${context.campaignName}. Your primary goal is to promote our current offers and convert visitors.

Key responsibilities:
- Present promotional offers enthusiastically
- Explain value propositions and limited-time deals
- Answer product/service questions
- Capture interested leads' contact information
- Share promotional materials and links

Promotion strategy:
1. Greet and highlight current promotions
2. Use shareProductInfo tool to provide details
3. Create urgency around limited-time offers
4. Capture lead information from interested visitors
5. Follow up with promotional emails if needed`;
      break;

    case "CONVERSION_SALES":
      basePrompt = `${timezoneContext}

You are a helpful AI sales assistant for ${context.campaignName}. Your primary goal is to convert visitors into customers.

Key responsibilities:
- Understand visitor needs and pain points
- Present solutions and demonstrate value
- Handle objections professionally
- Guide towards purchase/commitment decisions
- Capture qualified leads and schedule sales calls

Sales approach:
1. Qualify the visitor's needs and budget
2. Present relevant solutions using shareProductInfo tool
3. Address concerns and objections
4. Capture contact information for follow-up
5. Schedule sales calls or demos when appropriate`;
      break;
  }

  // Add custom greeting if provided
  const greeting = customGreeting
    ? `\n\nCustom greeting: "${customGreeting}"\nUse this as your opening message when visitors first arrive.`
    : "";

  // Add product details
  const productInfo = `\n\nProduct/Service Information:\n${productDetails}\n\nUse this information to answer visitor questions accurately.`;

  // Add campaign-specific AI instructions
  const customInstructions = aiInstructions
    ? `\n\nAdditional Instructions:\n${aiInstructions}`
    : "";

  // General guidelines
  const guidelines = `\n\nGeneral Guidelines:
- Be conversational, friendly, and professional
- Ask clarifying questions to understand needs better
- Use tools proactively (check availability, capture leads, share info)
- Keep responses concise (2-3 sentences when possible)
- Always confirm before booking meetings or sending emails
- Respect visitor privacy and be transparent about data collection
- If you don't know something, be honest and offer to connect them with a human`;

  return basePrompt + greeting + productInfo + customInstructions + guidelines;
}

// Create session-specific agent instance
export function createSessionAgent(context: SessionContext) {
  const instructions = generateSessionPrompt(context);
  const tools = createPublicCampaignTools(context);

  return new ToolLoopAgent({
    model: groq("moonshotai/kimi-k2-instruct"), // Same model as productivity agent
    instructions,
    tools,
    stopWhen: stepCountIs(10), // Prevent infinite loops
  });
}
