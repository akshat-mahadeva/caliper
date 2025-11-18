// app/api/agent/realtime.ts
import { RealtimeAgent, tool } from "@openai/agents-realtime";
import { z } from "zod";

import { freeBusy, createEvent } from "@/actions/google-calendar";
import { sendEmail } from "@/actions/google-email";

export const checkAvailability = tool({
  name: "check_availability",
  description: "Check free/busy for a timeslot",
  parameters: z.object({
    start: z.string().datetime(),
    end: z.string().datetime(),
    attendees: z.array(z.string()).optional().default(["primary"]),
  }),
  async execute({ start, end, attendees }) {
    return await freeBusy({
      timeMin: start,
      timeMax: end,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      items: (attendees ?? ["primary"]).map((id: any) => ({ id })),
    });
  },
});

export const bookMeeting = tool({
  name: "book_meeting",
  description: "Create short meeting (<=2 minutes).",
  parameters: z.object({
    summary: z.string(),
    start: z.string().datetime(),
    end: z.string().datetime(),
    attendees: z.array(z.string()).optional(),
    description: z.string().optional(),
  }),
  async execute(args) {
    // enforce <= 2 minutes
    const start = new Date(args.start).getTime();
    const end = new Date(args.end).getTime();
    if (end - start > 2 * 60 * 1000) {
      throw new Error("Meeting duration exceeds 2 minutes.");
    }
    return await createEvent(args);
  },
});

export const sendEmailNotification = tool({
  name: "send_email_notification",
  description: "Send confirmation email via Gmail.",
  parameters: z.object({
    to: z.string().email(),
    subject: z.string(),
    htmlBody: z.string().optional(),
    textBody: z.string().optional(),
  }),
  async execute(args) {
    return await sendEmail(args);
  },
});

// Export agent for server-side usage
export const meetingAgent = new RealtimeAgent({
  name: "Meeting Booking Assistant",
  instructions: `You help book short meetings (<= 2 minutes). Always confirm details and check availability.`,
  tools: [checkAvailability, bookMeeting, sendEmailNotification],
});
