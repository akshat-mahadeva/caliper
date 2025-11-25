import { z } from "zod";

// Re-use schemas from other files
export { campaignIdSchema } from "./campaign.schema";
export { userIdSchema } from "./user.schema";

// Timeframe Schema for date ranges
export const timeframeSchema = z.object({
  start: z.coerce.date(),
  end: z.coerce.date(),
});

// Dashboard Metrics Schema
export const dashboardMetricsSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
  timeframe: timeframeSchema.optional(),
});

// Campaign Filters Schema (for paged listing)
export const campaignFiltersSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
  status: z.enum(["active", "paused", "completed", "draft"]).optional(),
  campaignType: z
    .enum([
      "BOOK_MEETING",
      "GETTING_SIGNED_UP",
      "PROMOTIONS",
      "CONVERSION_SALES",
    ])
    .optional(),
});

// Recent Leads Schema
export const recentLeadsSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
  limit: z.number().int().min(1).max(100).default(10),
  campaignId: z.string().optional(),
});

// Analytics Time Series Schema
export const analyticsTimeSeriesSchema = z.object({
  campaignId: z.string().min(1, "Campaign ID is required"),
  userId: z.string().min(1, "User ID is required"),
  metric: z.enum(["leads", "sessions", "meetings", "conversions"]),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  interval: z.enum(["day", "week", "month"]).default("day"),
});

// Upcoming Meetings Schema
export const upcomingMeetingsSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
  days: z.number().int().min(1).max(90).default(7),
});

// Top Campaign Schema
export const topCampaignSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
  metric: z
    .enum(["leads", "sessions", "meetings", "conversions"])
    .default("leads"),
  timeframe: timeframeSchema.optional(),
});

// Campaign Status Distribution Schema
export const campaignStatusDistributionSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
});

// Export inferred types
export type TimeframeInput = z.infer<typeof timeframeSchema>;
export type DashboardMetricsInput = z.infer<typeof dashboardMetricsSchema>;
export type CampaignFiltersInput = z.infer<typeof campaignFiltersSchema>;
export type RecentLeadsInput = z.infer<typeof recentLeadsSchema>;
export type AnalyticsTimeSeriesInput = z.infer<
  typeof analyticsTimeSeriesSchema
>;
export type UpcomingMeetingsInput = z.infer<typeof upcomingMeetingsSchema>;
export type TopCampaignInput = z.infer<typeof topCampaignSchema>;
export type CampaignStatusDistributionInput = z.infer<
  typeof campaignStatusDistributionSchema
>;
