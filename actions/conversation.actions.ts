"use server";

import { prisma } from "@/lib/db";
import { validateOrThrow } from "@/lib/validations";
import type { ConversationMessage } from "@/types/conversation.type";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client/client";

const conversationSchema = z.object({
  sessionId: z.string(),
  campaignId: z.string(),
  leadId: z.string().optional().nullable(),
  messages: z.array(
    z.object({
      role: z.enum(["user", "assistant"]),
      content: z.string(),
      timestamp: z.string().optional(),
    })
  ),
});

/**
 * Store conversation messages for a session
 */
export async function storeConversation(input: unknown) {
  try {
    const validated = validateOrThrow(conversationSchema, input);

    const conversation = await prisma.conversation.create({
      data: {
        sessionId: validated.sessionId,
        campaignId: validated.campaignId,
        leadId: validated.leadId || undefined,
        messages: validated.messages,
      },
    });

    return {
      success: true,
      data: { conversationId: conversation.id },
    };
  } catch (error) {
    console.error("Error storing conversation:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to store conversation",
    };
  }
}

/**
 * Get conversations for a lead
 */
export async function getConversationsByLead(leadId: string) {
  try {
    const conversations = await prisma.conversation.findMany({
      where: { leadId },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        messages: true,
        createdAt: true,
      },
    });

    return conversations.map((conv) => ({
      id: conv.id,
      messages: conv.messages as unknown as ConversationMessage[],
      createdAt: conv.createdAt.toISOString(),
    }));
  } catch (error) {
    // Handle case where Conversation table doesn't exist yet
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2021") {
      console.warn("Conversation table does not exist yet. Run migrations.");
      return [];
    }
    console.error("Error fetching conversations:", error);
    return [];
  }
}

/**
 * Get recent conversations for a campaign (for comparison)
 */
export async function getRecentCampaignConversations(
  campaignId: string,
  limit: number = 10
) {
  try {
    const conversations = await prisma.conversation.findMany({
      where: {
        campaignId,
        leadId: { not: null }, // Only conversations with leads
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      select: {
        messages: true,
        leadId: true,
      },
    });

    return conversations.map((conv) => ({
      messages: conv.messages as unknown as ConversationMessage[],
      leadId: conv.leadId,
    }));
  } catch (error) {
    // Handle case where Conversation table doesn't exist yet
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2021") {
      console.warn("Conversation table does not exist yet. Run migrations.");
      return [];
    }
    console.error("Error fetching recent conversations:", error);
    return [];
  }
}

/**
 * Get the most recent conversation messages for a session
 * Returns messages in ConversationMessage format
 */
export async function getConversationMessagesBySession(sessionId: string) {
  try {
    const conversation = await prisma.conversation.findFirst({
      where: { sessionId },
      orderBy: { createdAt: "desc" },
      select: {
        messages: true,
      },
    });

    if (!conversation) {
      return [];
    }

    return conversation.messages as unknown as ConversationMessage[];
  } catch (error) {
    // Handle case where Conversation table doesn't exist yet
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2021") {
      console.warn("Conversation table does not exist yet. Run migrations.");
      return [];
    }
    console.error("Error fetching conversation messages:", error);
    return [];
  }
}

