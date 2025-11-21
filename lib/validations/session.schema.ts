import { z } from "zod";

// Create Session Schema
export const createSessionSchema = z.object({
  campaignId: z.string().min(1, "Campaign ID is required"),
  device: z.string().max(100).optional(),
  userAgent: z.string().max(500).optional(),
  referrer: z.string().url().max(500).optional().or(z.literal("")),
  utmSource: z.string().max(100).optional(),
  utmMedium: z.string().max(100).optional(),
  utmCampaign: z.string().max(100).optional(),
});

// Session ID Schema
export const sessionIdSchema = z.string().min(1, "Session ID is required");

// Update Session Lead Schema
export const updateSessionLeadSchema = z.object({
  sessionId: z.string().min(1),
  leadId: z.string().min(1),
});

// Session Pagination Schema
export const sessionPaginationSchema = z.object({
  limit: z.number().int().min(1).max(100).optional(),
  cursor: z.string().optional().nullable(),
});

// Export inferred types
export type CreateSessionInput = z.infer<typeof createSessionSchema>;
export type UpdateSessionLeadInput = z.infer<typeof updateSessionLeadSchema>;
export type SessionPaginationInput = z.infer<typeof sessionPaginationSchema>;
