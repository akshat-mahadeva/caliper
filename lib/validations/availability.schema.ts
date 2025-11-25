import { z } from "zod";

// Time format regex for HH:MM format
const timeFormatRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

// Working Hours Input Schema
export const workingHoursInputSchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  startTime: z.string().regex(timeFormatRegex, "Invalid time format (HH:MM)"),
  endTime: z.string().regex(timeFormatRegex, "Invalid time format (HH:MM)"),
  isEnabled: z.boolean(),
});

// Working Hours Update Schema (partial)
export const workingHoursUpdateSchema = z.object({
  startTime: z
    .string()
    .regex(timeFormatRegex, "Invalid time format (HH:MM)")
    .optional(),
  endTime: z
    .string()
    .regex(timeFormatRegex, "Invalid time format (HH:MM)")
    .optional(),
  isEnabled: z.boolean().optional(),
});

// Busy Period Input Schema
export const busyPeriodInputSchema = z.object({
  startTime: z.coerce.date(),
  endTime: z.coerce.date(),
  reason: z.string().max(500).optional(),
  isRecurring: z.boolean().optional(),
});

// Busy Period Update Schema (partial)
export const busyPeriodUpdateSchema = z.object({
  startTime: z.coerce.date().optional(),
  endTime: z.coerce.date().optional(),
  reason: z.string().max(500).optional(),
  isRecurring: z.boolean().optional(),
});

// Busy Period ID Schema
export const busyPeriodIdSchema = z
  .string()
  .min(1, "Busy period ID is required");

// Day of Week Schema
export const dayOfWeekSchema = z.number().int().min(0).max(6);

// Get Busy Periods Schema
export const getBusyPeriodsSchema = z.object({
  userId: z.string().min(1),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
});

// Delete Busy Period Schema
export const deleteBusyPeriodSchema = z.object({
  busyPeriodId: z.string().min(1),
  userId: z.string().min(1),
});

// Daily Break Settings Schema
export const breakSettingsSchema = z.object({
  breakEnabled: z.boolean(),
  breakStartTime: z
    .string()
    .regex(timeFormatRegex, "Invalid time format (HH:MM)"),
  breakEndTime: z
    .string()
    .regex(timeFormatRegex, "Invalid time format (HH:MM)"),
});

// Export inferred types
export type WorkingHoursInput = z.infer<typeof workingHoursInputSchema>;
export type WorkingHoursUpdate = z.infer<typeof workingHoursUpdateSchema>;
export type BusyPeriodInput = z.infer<typeof busyPeriodInputSchema>;
export type BusyPeriodUpdate = z.infer<typeof busyPeriodUpdateSchema>;
export type GetBusyPeriodsInput = z.infer<typeof getBusyPeriodsSchema>;
export type DeleteBusyPeriodInput = z.infer<typeof deleteBusyPeriodSchema>;
export type BreakSettings = z.infer<typeof breakSettingsSchema>;
