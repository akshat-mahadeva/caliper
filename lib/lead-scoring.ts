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
