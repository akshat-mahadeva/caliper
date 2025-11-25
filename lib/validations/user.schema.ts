import { z } from "zod";

// User Profile Schema
export const userProfileSchema = z.object({
  email: z.string().email("Invalid email address"),
  name: z.string().min(1).max(100).optional(),
  picture: z.string().url().optional(),
  googleId: z.string().optional(),
  accessToken: z.string().optional(),
  refreshToken: z.string().optional(),
  expiresIn: z.number().int().optional(),
  timezone: z.string().optional(),
});

// User ID Schema
export const userIdSchema = z.string().min(1, "User ID is required");

// Email Schema
export const emailSchema = z.string().email("Invalid email address");

// Timezone Schema
export const timezoneSchema = z.string().min(1, "Timezone is required");

// Update User Profile Schema
export const updateUserProfileSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  timezone: z.string().optional(),
});

// Update Timezone Schema
export const updateTimezoneSchema = z.object({
  userId: z.string().min(1),
  timezone: z.string().min(1),
});

// Export inferred types
export type UserProfileInput = z.infer<typeof userProfileSchema>;
export type UpdateUserProfileInput = z.infer<typeof updateUserProfileSchema>;
export type UpdateTimezoneInput = z.infer<typeof updateTimezoneSchema>;
