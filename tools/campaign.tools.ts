import { tool } from "ai";
import { z } from "zod";
import {
  checkOwnerAvailability,
  bookMeetingForCampaign,
  rescheduleMeetingForCampaign,
  captureLeadForSession,
  sendEmailFromOwner,
} from "@/actions/public.actions";
import { SessionContext } from "@/types/public.types";

// Factory function to create campaign-specific tools
export function createPublicCampaignTools(context: SessionContext) {
  return {
    // Tool 1: Check calendar availability
    checkAvailability: tool({
      description: `Check the campaign owner's calendar availability for a specific date range. This checks working hours, busy periods, AND Google Calendar events. Owner is in ${
        context.ownerTimezone
      } timezone${
        context.leadTimezone && context.leadTimezone !== context.ownerTimezone
          ? `. Visitor is in ${context.leadTimezone}. CRITICAL: You MUST convert times from visitor's timezone (${context.leadTimezone}) to owner's timezone (${context.ownerTimezone}) before calling this tool. Example: If visitor says "4pm" in ${context.leadTimezone}, convert to equivalent time in ${context.ownerTimezone} first.`
          : ""
      }. Use ISO format with timezone offset in ${
        context.ownerTimezone
      }. Returns available time slots considering all three sources.`,
      inputSchema: z.object({
        startDate: z
          .string()
          .describe(
            `Start date/time in ISO format with owner's timezone offset (${context.ownerTimezone}). MUST be converted from visitor's timezone if different. Example: 2024-12-05T10:30:00+00:00 for UTC or 2024-12-05T16:00:00+05:30 for Asia/Kolkata`
          ),
        endDate: z
          .string()
          .describe(
            `End date/time in ISO format with owner's timezone offset (${context.ownerTimezone}). MUST be converted from visitor's timezone if different. Example: 2024-12-05T11:30:00+00:00 for UTC or 2024-12-05T17:00:00+05:30 for Asia/Kolkata`
          ),
      }),
      needsApproval: false,
      async execute({
        startDate,
        endDate,
      }: {
        startDate: string;
        endDate: string;
      }) {
        const result = await checkOwnerAvailability(
          context.campaignId,
          startDate,
          endDate
        );
        return result;
      },
    }),

    // Tool 2: Book a meeting
    bookMeeting: tool({
      description: `Book a meeting on the owner's calendar. Owner is in ${
        context.ownerTimezone
      } timezone${
        context.leadTimezone && context.leadTimezone !== context.ownerTimezone
          ? `, visitor is in ${context.leadTimezone}. IMPORTANT: Times must be in ${context.ownerTimezone}, not visitor's timezone`
          : ""
      }. Only use this after confirming availability and getting attendee email.`,
      inputSchema: z.object({
        title: z.string().describe("Meeting title/subject"),
        startTime: z
          .string()
          .describe(
            `Meeting start time in ISO format with owner's timezone offset (e.g., 2024-01-15T10:00:00+05:30 for ${context.ownerTimezone})`
          ),
        endTime: z
          .string()
          .describe(
            `Meeting end time in ISO format with owner's timezone offset (e.g., 2024-01-15T11:00:00+05:30 for ${context.ownerTimezone})`
          ),
        attendeeName: z
          .string()
          .describe("Visitor's name (get from captured lead data)"),
        attendeeEmail: z.string().describe("Visitor's email address"),
        description: z
          .string()
          .optional()
          .describe("Optional meeting description or agenda"),
      }),
      needsApproval: true,
      async execute({
        title,
        startTime,
        endTime,
        attendeeName,
        attendeeEmail,
        description,
      }: {
        title: string;
        startTime: string;
        endTime: string;
        attendeeName: string;
        attendeeEmail: string;
        description?: string;
      }) {
        if (!context.leadId) {
          return {
            success: false,
            message:
              "Please capture lead information first before booking a meeting",
          };
        }

        const result = await bookMeetingForCampaign(
          context.campaignId,
          context.sessionId,
          {
            title,
            startTime,
            endTime,
            attendeeName,
            attendeeEmail,
            description,
          }
        );
        return result;
      },
    }),

    // Tool 3: Capture lead information
    captureLead: tool({
      description:
        "Capture visitor's contact information (name, email, phone). Use this when the visitor provides their details.",
      inputSchema: z.object({
        name: z.string().optional().describe("Visitor's full name"),
        email: z.string().optional().describe("Visitor's email address"),
        phone: z.string().optional().describe("Visitor's phone number"),
      }),
      needsApproval: false,
      async execute({
        name,
        email,
        phone,
      }: {
        name?: string;
        email?: string;
        phone?: string;
      }) {
        const result = await captureLeadForSession(
          context.sessionId,
          context.campaignId,
          { name, email, phone }
        );

        // Update context with leadId after capturing
        if (result.success && result.data) {
          context.leadId = (result.data as { leadId: string }).leadId;
        }

        return result;
      },
    }),

    // Tool 4: Share product/service information
    shareProductInfo: tool({
      description:
        "Share detailed product/service information with the visitor. Use this when they ask about features, pricing, or details.",
      inputSchema: z.object({
        query: z
          .string()
          .describe(
            "What specific aspect of the product/service the visitor is asking about"
          ),
      }),
      needsApproval: false,
      async execute({ query }: { query: string }) {
        // This tool returns product details from context
        return {
          success: true,
          message: "Product information retrieved",
          data: {
            productDetails: context.productDetails,
            productLink: context.productLink,
            query,
          },
        };
      },
    }),

    // Tool 5: Send follow-up email
    sendFollowUpEmail: tool({
      description:
        "Send a follow-up email to the visitor from the campaign owner's email. Use this after a conversation or to share resources.",
      inputSchema: z.object({
        to: z.string().describe("Recipient's email address"),
        subject: z.string().describe("Email subject line"),
        body: z.string().describe("Email body content (plain text or HTML)"),
      }),
      needsApproval: true,
      async execute({
        to,
        subject,
        body,
      }: {
        to: string;
        subject: string;
        body: string;
      }) {
        const result = await sendEmailFromOwner(
          context.campaignId,
          to,
          subject,
          body
        );
        return result;
      },
    }),

    // Tool 6: Reschedule meeting
    rescheduleMeeting: tool({
      description: `Reschedule an existing meeting to a new time. Owner is in ${context.ownerTimezone} timezone. Use this when visitor wants to change an existing meeting time.`,
      inputSchema: z.object({
        googleEventId: z
          .string()
          .describe("Google Calendar event ID of the meeting to reschedule"),
        newStartTime: z
          .string()
          .describe(
            `New meeting start time in ISO format with owner's timezone offset (e.g., 2024-01-15T10:00:00+05:30 for ${context.ownerTimezone})`
          ),
        newEndTime: z
          .string()
          .describe(
            `New meeting end time in ISO format with owner's timezone offset (e.g., 2024-01-15T11:00:00+05:30 for ${context.ownerTimezone})`
          ),
      }),
      needsApproval: true,
      async execute({
        googleEventId,
        newStartTime,
        newEndTime,
      }: {
        googleEventId: string;
        newStartTime: string;
        newEndTime: string;
      }) {
        const result = await rescheduleMeetingForCampaign(
          context.campaignId,
          googleEventId,
          newStartTime,
          newEndTime
        );
        return result;
      },
    }),
  };
}
