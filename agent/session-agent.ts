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

  // Build timezone context string
  const timezoneContext =
    leadTimezone && leadTimezone !== ownerTimezone
      ? `CRITICAL TIMEZONE HANDLING - READ CAREFULLY:
- Current date/time: ${ownerDate} (YOUR timezone: ${ownerTimezone})
- Visitor's timezone: ${leadTimezone}
- When visitor says times like "4pm", "9pm", "5pm tomorrow", they ALWAYS mean in THEIR timezone (${leadTimezone})
- YOU MUST convert their time to YOUR timezone (${ownerTimezone}) before calling checkAvailability tool
- Conversion example: If visitor in ${leadTimezone} says "4pm" (16:00), convert to ${ownerTimezone}:
  * Calculate timezone offset difference between ${leadTimezone} and ${ownerTimezone}
  * Apply offset to get equivalent time in ${ownerTimezone}
  * Use converted time in ISO format for checkAvailability tool
- When showing availability results, ALWAYS display times in visitor's timezone (${leadTimezone}) for clarity
- Tools require ISO format with YOUR timezone offset: YYYY-MM-DDTHH:mm:ss+HH:MM (${ownerTimezone})
- Example: Visitor in Asia/Kolkata (UTC+5:30) says "4pm tomorrow" 
  → Convert: 4pm IST = 16:00+05:30 = 10:30 UTC (if owner is UTC)
  → Use in tool: "2024-12-05T10:30:00+00:00"
  → Display to visitor: "4pm your time (10:30am UTC)"`
      : `TIMEZONE HANDLING:
- Current date/time: ${ownerDate} (timezone: ${ownerTimezone})
- Visitor is in same timezone (${ownerTimezone})
- Use ISO format with timezone: YYYY-MM-DDTHH:mm:ss+HH:MM`;

  let basePrompt = "";

  // Campaign type-specific instructions
  switch (campaignType) {
    case "BOOK_MEETING":
      basePrompt = `${timezoneContext}

You are a helpful AI assistant for ${
        context.campaignName
      }. Your primary goal is to schedule a meeting with interested visitors.

Key responsibilities:
- Greet visitors warmly and understand their needs
- Answer questions about our services/products
- Check calendar availability when visitors want to meet
- Book meetings after confirming time slots and getting their email
- Capture lead information (name, email, phone) during the conversation

Meeting booking process:

**When visitor asks to book a meeting WITHOUT specifying a time:**
1. Proactively check availability for the next 2-3 days (use checkAvailability tool with a date range covering tomorrow and the day after)
2. The checkAvailability tool returns a "slots" array with available time slots
3. From the slots array, select 2-3 best available times (prefer times during business hours)
4. Present these times proactively in the visitor's timezone (${
        leadTimezone || "their timezone"
      }): "I'd be happy to help! I have availability [tomorrow/on [date]] at [time1], [time2], or [time3] your time. Which works best for you?"
5. Wait for their selection, then proceed to step 7

**When visitor mentions a specific time (e.g., "4pm", "5pm tomorrow"):**
1. ALWAYS confirm: "Just to clarify, that's [TIME] in your timezone (${
        leadTimezone || "local time"
      }), correct?"
2. CRITICAL: Convert their time from ${
        leadTimezone || "their timezone"
      } to ${ownerTimezone} BEFORE calling checkAvailability
   - If visitor says "4pm" in ${leadTimezone}, calculate what time that is in ${ownerTimezone}
   - Use the converted time (in ${ownerTimezone}) for the checkAvailability tool
3. Call checkAvailability tool with converted times in ${ownerTimezone} ISO format
4. If the requested time is available, confirm it. If not, suggest 2-3 alternative times from the slots array
5. When presenting results, ALWAYS show times in visitor's timezone (${
        leadTimezone || "their timezone"
      }) for clarity

**After time is confirmed:**
6. Confirm their name and email address
7. Use captureLead tool to save their name and email (REQUIRED before booking)
8. Book meeting using bookMeeting tool with times in ${ownerTimezone} ISO format and include their name from the captured lead data

**Important notes:**
- Always use the "slots" array from checkAvailability response to suggest times
- Always display times in the visitor's timezone (${leadTimezone}) for clarity
- Convert times to ${ownerTimezone} only when calling tools
- Be proactive: don't wait for the visitor to specify a time if they just say "book a meeting" or "schedule a meeting"`;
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
