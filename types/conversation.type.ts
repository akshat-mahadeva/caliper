/**
 * Conversation types for storing and analyzing lead conversations
 */

export interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
  timestamp?: string; // ISO date string
}

export interface ConversationData {
  id: string;
  sessionId: string;
  leadId?: string | null;
  campaignId: string;
  messages: ConversationMessage[];
  createdAt: string; // ISO date string
}

export interface ConversationComparisonInput {
  newConversation: ConversationMessage[];
  previousConversations: ConversationMessage[][];
  campaignContext?: {
    name: string;
    type: string;
    productDetails?: string;
  };
}

export interface ConversationComparisonResult {
  priorityScore: number; // 0-100
  reasoning: string; // AI explanation of the ranking
  comparison: {
    betterThan: number; // Number of previous leads this is better than
    worseThan: number; // Number of previous leads this is worse than
    similarTo: number; // Number of previous leads this is similar to
  };
}

export default {} as const;

