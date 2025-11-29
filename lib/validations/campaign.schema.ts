import { z } from "zod";

// Campaign Type Enum
export const campaignTypeSchema = z.enum([
  "BOOK_MEETING",
  "GETTING_SIGNED_UP",
  "PROMOTIONS",
  "CONVERSION_SALES",
]);

// Campaign Status Enum
export const campaignStatusSchema = z.enum([
  "active",
  "paused",
  "completed",
  "draft",
]);

// Create Campaign Schema
export const createCampaignSchema = z.object({
  ownerId: z.string().min(1, "Owner ID is required"),
  name: z
    .string()
    .min(1, "Campaign name is required")
    .max(100, "Campaign name too long"),
  type: z.string().optional(),
  poolSize: z.number().int().min(0).max(10000).optional(),
  aiInstructions: z.string().max(5000).optional(),
  productDetails: z.string().max(5000).optional(),
  endDay: z.number().int().min(1).max(365).optional(),
  campaignType: campaignTypeSchema.optional(),
  customGreeting: z.string().max(500).optional(),
  productLink: z.string().url().optional().or(z.literal("")),
  brandColor: z
    .string()
    .regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "Invalid hex color")
    .optional()
    .or(z.literal("")),
  logoUrl: z
    .string()
    .url("Logo is required for branding")
    .min(1, "Logo is required"),
});

// Update Campaign Schema (all fields optional)
export const updateCampaignSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  type: z.string().optional(),
  poolSize: z.number().int().min(0).max(10000).optional(),
  aiInstructions: z.string().max(5000).optional(),
  productDetails: z.string().max(5000).optional(),
  endDay: z.number().int().min(1).max(365).optional(),
  campaignType: campaignTypeSchema.optional(),
  status: campaignStatusSchema.optional(),
  customGreeting: z.string().max(500).optional(),
  productLink: z.string().url().optional().or(z.literal("")),
  brandColor: z
    .string()
    .regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)
    .optional()
    .or(z.literal("")),
  logoUrl: z.string().url().optional().or(z.literal("")),
});

// Campaign ID Schema
export const campaignIdSchema = z.string().min(1, "Campaign ID is required");

// Public ID Schema
export const publicIdSchema = z.string().min(1, "Public ID is required");

// Pagination Schema
export const paginationSchema = z.object({
  limit: z.number().int().min(1).max(100).optional(),
  cursor: z.string().optional().nullable(),
  q: z.string().optional().nullable(),
  campaignType: campaignTypeSchema.optional().nullable(),
});

// Export inferred types
export type CreateCampaignInput = z.infer<typeof createCampaignSchema>;
export type UpdateCampaignInput = z.infer<typeof updateCampaignSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
