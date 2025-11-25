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
      ? `CRITICAL TIMEZONE HANDLING:
- Current date/time: ${ownerDate} (YOUR timezone: ${ownerTimezone})
- Visitor's timezone: ${leadTimezone}
- When visitor says times like "9pm today" or "5pm tomorrow", they mean in THEIR timezone (${leadTimezone})
- You MUST convert their local time to YOUR timezone (${ownerTimezone}) before checking availability
- When showing results, convert back and display times in visitor's timezone (${leadTimezone})
- Tools require ISO format in YOUR timezone: YYYY-MM-DDTHH:mm:ss+HH:MM (${ownerTimezone})
- Example: Visitor in Asia/Kolkata (UTC+5:30) says "9pm" = 21:00+05:30 = 15:30 UTC if you're in UTC`
      : `TIMEZONE HANDLING:
- Current date/time: ${ownerDate} (timezone: ${ownerTimezone})
- Visitor is in same timezone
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
1. Ask what they'd like to discuss
2. When visitor mentions a time, confirm: "Just to clarify, that's [TIME] in your timezone (${
        leadTimezone || "local time"
      }), correct?"
3. Convert their time from ${
        leadTimezone || "their timezone"
      } to ${ownerTimezone} before checking
4. Use checkAvailability tool with converted times in ${ownerTimezone}
5. Present available slots converted back to visitor's timezone (${
        leadTimezone || "their timezone"
      })
6. Suggest 2-3 options showing times in THEIR timezone for clarity
7. Once they choose, confirm their name and email address
8. Use captureLead tool to save their name and email (REQUIRED before booking)
9. Book meeting using bookMeeting tool with times in ${ownerTimezone} and include their name from the captured lead data`;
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
