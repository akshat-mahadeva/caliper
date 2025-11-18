// agent/meeting-agent.ts
import { z } from "zod";

/**
 * Centralized tool schemas and helpers for the meeting agent.
 * These use the exact server actions you already have.
 *
 * You can import these types elsewhere to keep validation consistent.
 */

/** Book meeting parameters */
export const BookMeetingSchema = z.object({
  summary: z.string(),
  start: z.string().datetime(),
  end: z.string().datetime(),
  attendees: z.array(z.string()).optional(),
  description: z.string().optional(),
});

/** Cancel meeting params */
export const CancelMeetingSchema = z.object({
  eventId: z.string(),
});

/** Send email params */
export const SendEmailSchema = z.object({
  to: z.string().email(),
  subject: z.string(),
  htmlBody: z.string().optional(),
  textBody: z.string().optional(),
});

/** Export typed shapes */
export type BookMeetingParams = z.infer<typeof BookMeetingSchema>;
export type CancelMeetingParams = z.infer<typeof CancelMeetingSchema>;
export type SendEmailParams = z.infer<typeof SendEmailSchema>;

/** Tool list (for reference / server-side registration if you later run agent server-side) */
export const TOOL_SPECS = [
  {
    name: "book_meeting",
    description: "Create a Google Calendar event (max 2 minutes).",
    parameters: BookMeetingSchema,
  },
  {
    name: "cancel_meeting",
    description: "Cancel a calendar event by id.",
    parameters: CancelMeetingSchema,
  },
  {
    name: "send_email_notification",
    description: "Send an email confirmation.",
    parameters: SendEmailSchema,
  },
];
