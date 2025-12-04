import { z } from "zod";

// ISO DateTime Schema - accepts timezone offsets like +05:30
const isoDateTimeSchema = z
  .string()
  .datetime({ offset: true, message: "Invalid ISO datetime" });

// Create Event Schema
export const createEventSchema = z
  .object({
    summary: z.string().min(1, "Event title is required").max(200),
    description: z.string().max(5000).optional(),
    start: isoDateTimeSchema,
    end: isoDateTimeSchema,
    attendees: z.array(z.string().email()).max(50).optional(),
    sendCustomEmail: z.boolean().optional(),
  })
  .refine((data) => new Date(data.end) > new Date(data.start), {
    message: "End time must be after start time",
    path: ["end"],
  });

// Update Event Schema
export const updateEventSchema = z.object({
  eventId: z.string().min(1, "Event ID is required"),
  updates: z.object({
    summary: z.string().min(1).max(200).optional(),
    description: z.string().max(5000).optional(),
    start: z
      .object({
        dateTime: isoDateTimeSchema.optional(),
        date: z.string().optional(),
        timeZone: z.string().optional(),
      })
      .optional(),
    end: z
      .object({
        dateTime: isoDateTimeSchema.optional(),
        date: z.string().optional(),
        timeZone: z.string().optional(),
      })
      .optional(),
    attendees: z.array(z.object({ email: z.string().email() })).optional(),
    location: z.string().max(500).optional(),
  }),
});

// Delete Event Schema
export const deleteEventSchema = z.object({
  eventId: z.string().min(1, "Event ID is required"),
});

// Get Event By ID Schema
export const getEventByIdSchema = z.object({
  eventId: z.string().min(1, "Event ID is required"),
});

// List Events Schema
export const listEventsSchema = z.object({
  maxResults: z.number().int().min(1).max(250).optional(),
  pageToken: z.string().optional(),
  upcomingOnly: z.boolean().optional(),
  allEvents: z.boolean().optional(),
});

// FreeBusy Schema
export const freeBusySchema = z.object({
  timeMin: isoDateTimeSchema,
  timeMax: isoDateTimeSchema,
  timeZone: z.string().optional(),
  items: z
    .array(z.object({ id: z.string() }))
    .min(1, "At least one calendar required"),
});

// List Events Filtered Schema
export const listEventsFilteredSchema = z.object({
  timeMin: isoDateTimeSchema.optional(),
  timeMax: isoDateTimeSchema.optional(),
  q: z.string().optional(),
  singleEvents: z.boolean().optional(),
  maxResults: z.number().int().min(1).max(250).optional(),
  orderBy: z.enum(["startTime", "updated"]).optional(),
  showDeleted: z.boolean().optional(),
  showHiddenInvitations: z.boolean().optional(),
  privateExtendedProperty: z.string().optional(),
  sharedExtendedProperty: z.string().optional(),
  pageToken: z.string().optional(),
});

// Export inferred types
export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type DeleteEventInput = z.infer<typeof deleteEventSchema>;
export type GetEventByIdInput = z.infer<typeof getEventByIdSchema>;
export type ListEventsInput = z.infer<typeof listEventsSchema>;
export type FreeBusyInput = z.infer<typeof freeBusySchema>;
export type ListEventsFilteredInput = z.infer<typeof listEventsFilteredSchema>;
