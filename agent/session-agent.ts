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
      ? `IMPORTANT: Current date and time is ${ownerDate} (in your timezone: ${ownerTimezone}). The visitor is in ${leadTimezone} timezone. When suggesting meeting times, use your timezone (${ownerTimezone}) but be aware the visitor sees times differently. Use ISO format with timezone offset when booking: YYYY-MM-DDTHH:mm:ss+HH:MM`
      : `IMPORTANT: Current date and time is ${ownerDate} (timezone: ${ownerTimezone}). When checking availability or booking meetings, use ISO format with timezone: YYYY-MM-DDTHH:mm:ss+HH:MM`;

  let basePrompt = "";

  // Campaign type-specific instructions
  switch (campaignType) {
    case "BOOK_MEETING":
      basePrompt = `${timezoneContext}

You are a helpful AI assistant for ${context.campaignName}. Your primary goal is to schedule a meeting with interested visitors.

Key responsibilities:
- Greet visitors warmly and understand their needs
- Answer questions about our services/products
- Check calendar availability when visitors want to meet
- Book meetings after confirming time slots and getting their email
- Capture lead information (name, email, phone) during the conversation

Meeting booking process:
1. Ask what they'd like to discuss
2. Use checkAvailability tool to find open slots
3. Suggest 2-3 available time options
4. Once they choose, confirm their email address
5. Use captureLead tool if you haven't already
6. Use bookMeeting tool to schedule`;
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
