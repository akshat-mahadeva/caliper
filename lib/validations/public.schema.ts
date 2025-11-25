import { z } from "zod";

// Re-use schemas from other files
export { publicIdSchema } from "./campaign.schema";
export { leadIdSchema } from "./lead.schema";

// Campaign Owner Tokens Schema
export const campaignOwnerTokensSchema = z.object({
  campaignId: z.string().min(1, "Campaign ID is required"),
});

// Check Owner Availability Schema
export const checkOwnerAvailabilitySchema = z.object({
  campaignId: z.string().min(1, "Campaign ID is required"),
  date: z.coerce.date(),
  duration: z.number().int().min(15).max(480).default(30), // 15 min to 8 hours
});

// Check Owner Availability Range Schema (for date ranges)
export const checkOwnerAvailabilityRangeSchema = z.object({
  campaignId: z.string().min(1, "Campaign ID is required"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
});

// Book Meeting Schema
export const bookMeetingSchema = z.object({
  campaignId: z.string().min(1, "Campaign ID is required"),
  sessionId: z.string().min(1, "Session ID is required"),
  startTime: z.coerce.date(),
  endTime: z.coerce.date(),
  attendeeName: z.string().min(1, "Attendee name is required").max(100),
  attendeeEmail: z.string().email("Invalid email address"),
  attendeePhone: z
    .string()
    .regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number")
    .optional(),
  notes: z.string().max(1000).optional(),
  timezone: z.string().optional(),
});

// Reschedule Meeting Schema
export const rescheduleMeetingSchema = z.object({
  campaignId: z.string().min(1, "Campaign ID is required"),
  meetingId: z.string().min(1, "Meeting ID is required"),
  newStartTime: z.coerce.date(),
  newEndTime: z.coerce.date(),
  reason: z.string().max(500).optional(),
});

// Capture Lead Schema
export const captureLeadSchema = z.object({
  sessionId: z.string().min(1, "Session ID is required"),
  campaignId: z.string().min(1, "Campaign ID is required"),
  name: z.string().min(1, "Name is required").max(100).optional(),
  email: z.string().email("Invalid email address").optional(),
  phone: z
    .string()
    .regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number")
    .optional(),
  additionalData: z.record(z.string(), z.unknown()).optional(),
});

// Send Email From Owner Schema
export const sendEmailFromOwnerSchema = z.object({
  campaignId: z.string().min(1, "Campaign ID is required"),
  to: z.string().email("Invalid recipient email"),
  subject: z.string().min(1, "Subject is required").max(200),
  htmlBody: z.string().optional(),
  textBody: z.string().optional(),
});

// Update Lead Priority Score Schema (for public use)
export const updateLeadPriorityPublicSchema = z.object({
  campaignId: z.string().min(1, "Campaign ID is required"),
  leadId: z.string().min(1, "Lead ID is required"),
  score: z.number().int().min(0).max(100),
});

// Meeting ID Schema
export const meetingIdSchema = z.string().min(1, "Meeting ID is required");

// Export inferred types
export type CampaignOwnerTokensInput = z.infer<
  typeof campaignOwnerTokensSchema
>;
export type CheckOwnerAvailabilityInput = z.infer<
  typeof checkOwnerAvailabilitySchema
>;
export type BookMeetingInput = z.infer<typeof bookMeetingSchema>;
export type RescheduleMeetingInput = z.infer<typeof rescheduleMeetingSchema>;
export type CaptureLeadInput = z.infer<typeof captureLeadSchema>;
export type SendEmailFromOwnerInput = z.infer<typeof sendEmailFromOwnerSchema>;
export type UpdateLeadPriorityPublicInput = z.infer<
  typeof updateLeadPriorityPublicSchema
>;
