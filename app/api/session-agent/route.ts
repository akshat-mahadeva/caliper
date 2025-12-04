import { createAgentUIStreamResponse } from "ai";
import { createSessionAgent } from "@/agent/session-agent";
import { getCampaignByPublicId } from "@/actions/public.actions";
import { prisma } from "@/lib/db";
import { SessionContext } from "@/types/public.types";
import { updateLeadPriorityScore } from "@/actions/public.actions";
import { getTimezoneFromIP } from "@/lib/ip-timezone";
import { headers } from "next/headers";
import { calculateLeadPriority } from "@/lib/lead-scoring";
import { getEffectiveCampaignStatus } from "@/lib/campaign-status";
import { storeConversation } from "@/actions/conversation.actions";
import type { ConversationMessage } from "@/types/conversation.type";

export async function POST(request: Request) {
  try {
    const {
      messages,
      publicId,
      sessionId,
      leadTimezone: clientTimezone,
    } = await request.json();

    if (!publicId || !sessionId) {
      return new Response(
        JSON.stringify({ error: "Missing publicId or sessionId" }),
        { status: 400 }
      );
    }

    // Fetch campaign data
    const campaign = await getCampaignByPublicId(publicId);
    if (!campaign) {
      return new Response(
        JSON.stringify({ error: "Campaign not found or inactive" }),
        { status: 404 }
      );
    }

    // Get full campaign details including campaignId and ownerId
    const fullCampaign = await prisma.campaign.findUnique({
      where: { publicId },
      include: {
        user: {
          select: { timezone: true },
        },
      },
    });

    if (!fullCampaign) {
      return new Response(JSON.stringify({ error: "Campaign not found" }), {
        status: 404,
      });
    }

    // Get owner's timezone (default to UTC if not set)
    const ownerTimezone = fullCampaign.user?.timezone || "UTC";

    // Determine lead timezone (client > IP fallback > null)
    let leadTimezone = clientTimezone || null;
    if (!leadTimezone) {
      try {
        const headersList = await headers();
        const forwardedFor = headersList.get("x-forwarded-for");
        const ip = forwardedFor?.split(",")[0]?.trim() || null;
        if (ip) {
          leadTimezone = await getTimezoneFromIP(ip);
        }
      } catch (error) {
        console.error("Failed to detect timezone from IP:", error);
      }
    }

    // Get or create session
    let session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: { lead: true },
    });

    // Check if session has expired based on campaign endDay
    if (session && fullCampaign.endDay !== 9999) {
      const sessionAge = Date.now() - new Date(session.createdAt).getTime();
      const sessionAgeDays = sessionAge / (1000 * 60 * 60 * 24);

      if (sessionAgeDays > fullCampaign.endDay) {
        return new Response(
          JSON.stringify({
            error: "Session expired",
            message: `This campaign's sessions expire after ${fullCampaign.endDay} days. Please start a new conversation.`,
          }),
          { status: 410 }
        );
      }
    }

    // Check campaign status
    const effectiveStatus = getEffectiveCampaignStatus({
      status: fullCampaign.status,
      endDay: fullCampaign.endDay,
      createdAt: fullCampaign.createdAt,
    });

    if (
      effectiveStatus === "closed" ||
      effectiveStatus === "paused" ||
      effectiveStatus === "completed"
    ) {
      return new Response(
        JSON.stringify({
          error: "Campaign not available",
          message: `This campaign is currently ${effectiveStatus}.`,
        }),
        { status: 403 }
      );
    }

    if (!session) {
      // Create new session if doesn't exist
      session = await prisma.session.create({
        data: {
          id: sessionId,
          campaignId: fullCampaign.id,
          userAgent: request.headers.get("user-agent") || undefined,
          timezone: leadTimezone,
        },
        include: { lead: true },
      });
    } else if (leadTimezone && !session.timezone) {
      // Update existing session with timezone if not already set
      await prisma.session.update({
        where: { id: sessionId },
        data: { timezone: leadTimezone },
      });
      session.timezone = leadTimezone;
    }

    // Build session context
    const context: SessionContext = {
      sessionId,
      campaignId: fullCampaign.id,
      publicId: campaign.publicId,
      campaignName: campaign.name,
      campaignType: campaign.campaignType,
      ownerId: fullCampaign.ownerId,
      ownerTimezone,
      leadTimezone: session.timezone || leadTimezone,
      aiInstructions: campaign.aiInstructions,
      productDetails: campaign.productDetails,
      customGreeting: campaign.customGreeting,
      productLink: campaign.productLink,
      leadId: session.leadId || undefined,
    };

    // Create agent with session context
    const agent = createSessionAgent(context);

    // Track conversation metrics for lead scoring
    const conversationStart = Date.now();
    const messageCount = messages.length;

    // Stream response
    const response = createAgentUIStreamResponse({
      agent,
      messages,
    });

    // Store conversation asynchronously (don't block response)
    // Convert messages to ConversationMessage format
    // Handle various message structures from AI SDK
    const conversationMessages: ConversationMessage[] = messages
      .map((msg: {
        role?: string;
        content?: string | Array<{ type?: string; text?: string; content?: string }> | { text?: string };
        text?: string;
      }) => {
        // Extract text content from various message formats
        let content = "";

        if (typeof msg.content === "string") {
          content = msg.content;
        } else if (Array.isArray(msg.content)) {
          // Extract text from parts array (AI SDK format)
          content = msg.content
            .filter((part) => part.type === "text")
            .map((part) => part.text || part.content || "")
            .join(" ");
        } else if (msg.content && typeof msg.content === "object" && "text" in msg.content) {
          content = msg.content.text || "";
        } else if (msg.text) {
          content = msg.text;
        } else if (msg.content && typeof msg.content === "object") {
          // Try to stringify object content as fallback
          content = JSON.stringify(msg.content);
        }

        // Skip messages without content
        if (!content || content.trim() === "") {
          return null;
        }

        return {
          role: (msg.role === "user" ? "user" : "assistant") as "user" | "assistant",
          content: content.trim(),
          timestamp: new Date().toISOString(),
        };
      })
      .filter((msg: ConversationMessage | null): msg is ConversationMessage => msg !== null);

    // Store conversation in background
    storeConversation({
      sessionId,
      campaignId: fullCampaign.id,
      leadId: session.leadId || null,
      messages: conversationMessages,
    }).catch((error) => {
      console.error("Failed to store conversation:", error);
      // Don't fail the request if conversation storage fails
    });

    // After conversation, update lead priority score if lead exists
    if (session.leadId) {
      // Calculate conversation duration (approximate)
      const conversationDuration = Math.floor(
        (Date.now() - conversationStart) / 1000
      );

      // Check if lead has email and phone
      const lead = session.lead;
      const hadEmail = !!lead?.email;
      const hadPhone = !!lead?.phone;

      // Check if any meetings were booked
      const bookedMeeting = await prisma.meeting.findFirst({
        where: { leadId: session.leadId },
      });

      // Calculate priority score
      const priorityScore = calculateLeadPriority({
        messagesExchanged: messageCount,
        hadEmail,
        hadPhone,
        bookedMeeting: !!bookedMeeting,
        conversationDuration,
      });

      // Update priority score asynchronously (don't block response)
      updateLeadPriorityScore(
        fullCampaign.id,
        session.leadId,
        priorityScore
      ).catch((error) =>
        console.error("Failed to update lead priority:", error)
      );
    }

    return response;
  } catch (error) {
    console.error("Session agent error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
    });
  }
}
