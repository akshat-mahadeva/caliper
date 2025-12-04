import { createAgentUIStreamResponse, APICallError } from "ai";
import { createSessionAgent } from "@/agent/session-agent";
import { getCampaignByPublicId } from "@/actions/public.actions";
import { prisma } from "@/lib/db";
import { SessionContext } from "@/types/public.types";
import { updateLeadPriorityScore } from "@/actions/public.actions";
import { getTimezoneFromIP } from "@/lib/ip-timezone";
import { parseDeviceFromUserAgent } from "@/lib/device-detection";
import { headers } from "next/headers";
import { calculateLeadPriority } from "@/lib/lead-scoring";
import { getEffectiveCampaignStatus } from "@/lib/campaign-status";
import {
  storeConversation,
  getConversationMessagesBySession,
} from "@/actions/conversation.actions";
import type { ConversationMessage } from "@/types/conversation.type";
import { UIMessage } from "ai";

// GET handler to load messages for a session
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId");
    const publicId = searchParams.get("publicId");

    if (!sessionId || !publicId) {
      return new Response(
        JSON.stringify({ error: "Missing sessionId or publicId" }),
        { status: 400 }
      );
    }

    // Verify campaign exists
    const campaign = await getCampaignByPublicId(publicId);
    if (!campaign) {
      return new Response(
        JSON.stringify({ error: "Campaign not found" }),
        { status: 404 }
      );
    }

    // Load stored conversation messages (most recent conversation for this session)
    const storedMessages = await getConversationMessagesBySession(sessionId);

    // Convert ConversationMessage[] to UIMessage[] format
    const uiMessages: UIMessage[] = storedMessages.map((msg, index) => ({
      id: `msg-${sessionId}-${Date.now()}-${index}`, // Generate unique IDs
      role: msg.role,
      parts: [
        {
          type: "text",
          text: msg.content,
        },
      ],
    }));

    return new Response(JSON.stringify({ messages: uiMessages }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error loading messages:", error);
    return new Response(
      JSON.stringify({ error: "Failed to load messages" }),
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const {
      messages,
      publicId,
      sessionId,
      leadTimezone: clientTimezone,
      deviceType: clientDeviceType,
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

    // Get user agent and determine device type
    const userAgent = request.headers.get("user-agent") || undefined;
    const deviceType =
      clientDeviceType ||
      (userAgent ? parseDeviceFromUserAgent(userAgent) : undefined);

    if (!session) {
      // Create new session if doesn't exist
      session = await prisma.session.create({
        data: {
          id: sessionId,
          campaignId: fullCampaign.id,
          userAgent: userAgent,
          device: deviceType,
          timezone: leadTimezone,
        },
        include: { lead: true },
      });
    } else {
      // Update existing session with timezone and/or device if not already set
      const updateData: {
        timezone?: string;
        device?: string;
      } = {};

      if (leadTimezone && !session.timezone) {
        updateData.timezone = leadTimezone;
      }

      if (deviceType && !session.device) {
        updateData.device = deviceType;
      }

      if (Object.keys(updateData).length > 0) {
        await prisma.session.update({
          where: { id: sessionId },
          data: updateData,
        });

        if (updateData.timezone) {
          session.timezone = updateData.timezone;
        }
        if (updateData.device) {
          session.device = updateData.device;
        }
      }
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

    // Load previous messages from database (most recent conversation)
    const previousMessages = await getConversationMessagesBySession(sessionId);

    // Convert ConversationMessage[] to UIMessage[] format
    const previousUIMessages: UIMessage[] = previousMessages.map((msg, index) => ({
      id: `msg-${sessionId}-prev-${index}`,
      role: msg.role,
      parts: [{ type: "text", text: msg.content }],
    }));

    // Append new message(s) from request to previous messages
    // Messages from client are already in UIMessage format
    const allMessages = [...previousUIMessages, ...messages];

    // Track conversation metrics for lead scoring
    const conversationStart = Date.now();
    const messageCount = allMessages.length;

    // Stream response with consumeStream for disconnect handling
    // This ensures messages are saved even if client disconnects
    const response = createAgentUIStreamResponse({
      agent,
      messages: allMessages, // Use all messages including previous
      onFinish: async ({ messages: finalMessages }) => {
        // Save all messages to database after conversation completes
        // finalMessages might only contain the assistant response, not the full conversation
        try {
          // Debug logging to understand what we're receiving
          // console.log("onFinish called - finalMessages length:", finalMessages.length);
          // console.log("onFinish called - allMessages length:", allMessages.length);
          // console.log("onFinish - finalMessages roles:", finalMessages.map(m => m.role));
          // console.log("onFinish - allMessages roles:", allMessages.map(m => m.role));

          // Convert UIMessage[] to ConversationMessage[] for storage
          const conversationMessages: ConversationMessage[] = [];

          // finalMessages might only contain the assistant response
          // We need to ensure we have: previous messages + user message + assistant response
          // Check if user message is in finalMessages
          const hasUserMessage = finalMessages.some(m => m.role === "user");

          // Build complete message list: allMessages (has user) + new assistant response from finalMessages
          let messagesToSave: UIMessage[] = [];

          if (hasUserMessage && finalMessages.length >= allMessages.length) {
            // finalMessages contains full conversation
            messagesToSave = finalMessages;
          } else {
            // finalMessages only has assistant response, combine with allMessages
            // allMessages already includes previous + user message
            // finalMessages has the new assistant response
            const newAssistantMessages = finalMessages.filter(m => m.role === "assistant");
            messagesToSave = [...allMessages, ...newAssistantMessages];
          }

          // Extract and save text content from all messages
          for (const msg of messagesToSave) {
            let textParts = "";
            if (msg.parts) {
              for (const part of msg.parts) {
                if (part.type === "text" && "text" in part) {
                  const textPart = part as { text?: string };
                  if (textPart.text) {
                    textParts += (textParts ? " " : "") + textPart.text;
                  }
                }
              }
            }

            if (textParts && textParts.trim() !== "") {
              conversationMessages.push({
                role: msg.role === "user" ? "user" : "assistant",
                content: textParts.trim(),
                timestamp: new Date().toISOString(),
              });
            }
          }

          if (conversationMessages.length > 0) {
            await storeConversation({
              sessionId,
              campaignId: fullCampaign.id,
              leadId: session?.leadId || null,
              messages: conversationMessages,
            });
          }
        } catch (error) {
          console.error("Failed to save messages on finish:", error);
        }
      },
    });

    // Note: For agents, onFinish callback handles saving even on disconnect
    // consumeStream() is for streamText results, not agent responses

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

    // Handle Groq API token limit errors
    if (error instanceof APICallError) {
      const statusCode = error.statusCode || 500;
      const errorMessage = error.message || "";

      // Check for token limit error (413 or rate limit)
      if (
        statusCode === 413 ||
        errorMessage.includes("too large") ||
        errorMessage.includes("tokens") ||
        errorMessage.includes("TPM")
      ) {
        const userFriendlyMessage =
          "I apologize, but our conversation has become too long for me to process. Please start a new chat to continue. You can click 'New Chat' to begin fresh.";

        // Return a user-friendly error message as a text response
        return new Response(
          JSON.stringify({
            error: "token_limit",
            message: userFriendlyMessage,
            userMessage: userFriendlyMessage,
          }),
          {
            status: 413,
            headers: { "Content-Type": "application/json" },
          }
        );
      }

      // Handle other API errors
      return new Response(
        JSON.stringify({
          error: "api_error",
          message:
            errorMessage ||
            "An error occurred while processing your request. Please try again.",
        }),
        {
          status: statusCode,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Handle other errors
    return new Response(
      JSON.stringify({
        error: "internal_error",
        message: "An unexpected error occurred. Please try again later.",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
