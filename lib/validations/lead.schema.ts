import { z } from "zod";

// Lead Status Enum
export const leadStatusSchema = z.enum([
  "new",
  "contacted",
  "qualified",
  "converted",
  "lost",
]);

// Create Lead Schema
export const createLeadSchema = z.object({
  campaignId: z.string().min(1, "Campaign ID is required"),
  name: z.string().min(1).max(100).optional(),
  email: z.string().email("Invalid email address").optional(),
  phone: z
    .string()
    .regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number")
    .optional(),
  priorityScore: z.number().int().min(0).max(100).optional(),
});

// Update Lead Schema
export const updateLeadSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  email: z.string().email("Invalid email address").optional(),
  phone: z
    .string()
    .regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number")
    .optional(),
  priorityScore: z.number().int().min(0).max(100).optional(),
  status: leadStatusSchema.optional(),
});

// Lead ID Schema
export const leadIdSchema = z.string().min(1, "Lead ID is required");

// Priority Score Schema
export const priorityScoreSchema = z.object({
  leadId: z.string().min(1),
  score: z.number().int().min(0).max(100),
});

// Lead Signup Time Series Schema
export const leadSignupTimeSeriesSchema = z.object({
  campaignId: z.string().min(1),
  days: z.number().int().min(1).max(365).default(30),
});

// Export inferred types
export type CreateLeadInput = z.infer<typeof createLeadSchema>;
export type UpdateLeadInput = z.infer<typeof updateLeadSchema>;
export type LeadSignupTimeSeriesInput = z.infer<
  typeof leadSignupTimeSeriesSchema
>;
