// Lead priority scoring algorithm
// Scores range from 0-100, higher = more qualified

export interface EngagementData {
  messagesExchanged: number;
  hadEmail: boolean;
  hadPhone: boolean;
  bookedMeeting: boolean;
  conversationDuration: number; // in seconds
}

export function calculateLeadPriority(data: EngagementData): number {
  let score = 0;

  // Base engagement score (0-30 points)
  // More messages = more engaged
  if (data.messagesExchanged >= 10) {
    score += 30;
  } else if (data.messagesExchanged >= 5) {
    score += 20;
  } else if (data.messagesExchanged >= 2) {
    score += 10;
  }

  // Contact information score (0-40 points)
  if (data.hadEmail) score += 20;
  if (data.hadPhone) score += 20;

  // Meeting booked (0-20 points) - highest intent
  if (data.bookedMeeting) score += 20;

  // Conversation duration (0-10 points)
  // Longer conversation = more interest
  if (data.conversationDuration >= 300) {
    // 5+ minutes
    score += 10;
  } else if (data.conversationDuration >= 120) {
    // 2+ minutes
    score += 5;
  }

  // Ensure score is between 0 and 100
  return Math.min(Math.max(score, 0), 100);
}

// Priority tier helpers
export function getPriorityTier(score: number): "high" | "medium" | "low" {
  if (score >= 80) return "high";
  if (score >= 50) return "medium";
  return "low";
}

export function getPriorityLabel(score: number): string {
  const tier = getPriorityTier(score);
  return tier.charAt(0).toUpperCase() + tier.slice(1);
}

// ============================================
// AI-BASED PRIORITY RANKING
// ============================================

import type {
  ConversationMessage,
  ConversationComparisonInput,
  ConversationComparisonResult,
} from "@/types/conversation.type";
import { groq } from "@ai-sdk/groq";
import { generateText } from "ai";

/**
 * Compare a new lead conversation with previous leads using AI
 * Returns a priority score (0-100) and reasoning
 */
export async function compareLeadWithPrevious(
  input: ConversationComparisonInput
): Promise<ConversationComparisonResult> {
  try {
    // Truncate conversations to limit tokens:
    // - Limit to last 5 previous conversations
    // - Limit to last 15 messages per conversation
    // - Truncate each message content to max 200 characters
    const truncatedPrevious: ConversationMessage[][] = input.previousConversations
      .slice(-5) // Only last 5 conversations
      .map((conv: ConversationMessage[]) =>
        conv
          .slice(-15) // Last 15 messages per conversation
          .map((msg: ConversationMessage) => ({
            ...msg,
            content: msg.content.substring(0, 200), // Max 200 chars
          }))
      );

    const truncatedNew: ConversationMessage[] = input.newConversation
      .slice(-15) // Last 15 messages
      .map((msg: ConversationMessage) => ({
        ...msg,
        content: msg.content.substring(0, 200), // Max 200 chars
      }));

    // Format previous conversations for comparison
    const previousConversationsText = truncatedPrevious
      .map((conv: ConversationMessage[], idx: number) => {
        const messagesText = conv
          .map((msg: ConversationMessage) => `${msg.role}: ${msg.content}`)
          .join("\n");
        return `Previous Lead ${idx + 1}:\n${messagesText}`;
      })
      .join("\n\n---\n\n");

    const newConversationText = truncatedNew
      .map((msg: ConversationMessage) => `${msg.role}: ${msg.content}`)
      .join("\n");

    const campaignContext = input.campaignContext
      ? `Campaign: ${input.campaignContext.name} (${input.campaignContext.type})
Product Details: ${input.campaignContext.productDetails || "N/A"}`
      : "Campaign context not available";

    const prompt = `You are an expert at analyzing sales conversations and ranking lead quality.

${campaignContext}

Here are ${truncatedPrevious.length} previous lead conversations from this campaign:

${previousConversationsText}

---

Here is the NEW lead conversation to rank:

${newConversationText}

---

Analyze this new conversation compared to the previous ones and provide:
1. A priority score from 0-100 (where 100 is highest priority/hottest lead)
2. Reasoning for the score
3. Comparison metrics (how many previous leads this is better/worse/similar to)

Consider:
- Engagement level and conversation depth
- Intent signals and buying indicators
- Questions asked (shows interest)
- Specificity of needs
- Urgency indicators
- Overall conversation quality

Respond in JSON format:
{
  "priorityScore": <number 0-100>,
  "reasoning": "<explanation>",
  "comparison": {
    "betterThan": <number>,
    "worseThan": <number>,
    "similarTo": <number>
  }
}`;

    const { text } = await generateText({
      model: groq("moonshotai/kimi-k2-instruct"),
      prompt,
      temperature: 0.3, // Lower temperature for more consistent scoring
    });

    // Parse JSON response
    try {
      const parsed = JSON.parse(text) as ConversationComparisonResult;

      // Validate and clamp priority score
      parsed.priorityScore = Math.min(Math.max(parsed.priorityScore || 50, 0), 100);

      // Ensure comparison numbers are valid
      parsed.comparison = {
        betterThan: Math.max(0, parsed.comparison?.betterThan || 0),
        worseThan: Math.max(0, parsed.comparison?.worseThan || 0),
        similarTo: Math.max(0, parsed.comparison?.similarTo || 0),
      };

      return parsed;
    } catch (parseError) {
      console.error("Failed to parse AI comparison response:", parseError);
      console.error("Raw response:", text);

      // Fallback: use basic scoring if AI parsing fails
      return {
        priorityScore: calculateLeadPriority({
          messagesExchanged: input.newConversation.length,
          hadEmail: false,
          hadPhone: false,
          bookedMeeting: false,
          conversationDuration: 0,
        }),
        reasoning: "AI comparison failed, using basic scoring",
        comparison: {
          betterThan: 0,
          worseThan: input.previousConversations.length,
          similarTo: 0,
        },
      };
    }
  } catch (error) {
    console.error("Error in AI lead comparison:", error);

    // Fallback to basic scoring
    return {
      priorityScore: calculateLeadPriority({
        messagesExchanged: input.newConversation.length,
        hadEmail: false,
        hadPhone: false,
        bookedMeeting: false,
        conversationDuration: 0,
      }),
      reasoning: "AI comparison error, using basic scoring",
      comparison: {
        betterThan: 0,
        worseThan: input.previousConversations.length,
        similarTo: 0,
      },
    };
  }
}
