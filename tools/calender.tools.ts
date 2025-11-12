// @/tools/calender.tools.ts

import {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  listEventsFilteredDynamic,
  freeBusy,
} from "@/actions/google-calendar";
import type {
  CreateEventParams,
  UpdateEventParams,
  FreeBusyRequest,
} from "@/types/google-calendar.type";
import { z } from "zod";
import { tool } from "ai";

export const calendarTools = {
  getEvents: tool({
    description: "Fetch upcoming events from the primary Google Calendar.",
    inputSchema: z.object({}),
    needsApproval: false,
    async execute() {
      return await getEvents();
    },
  }),

  getEventById: tool({
    description: "Fetch a single calendar event by id.",
    inputSchema: z.object({ eventId: z.string() }),
    needsApproval: false,
    async execute({ eventId }: { eventId: string }) {
      return await getEventById({ eventId });
    },
  }),

  createEvent: tool({
    description:
      "Create a new calendar event in the primary calendar. Provide start and end as ISO 8601 strings (e.g., '2024-12-20T17:00:00Z' for UTC).",
    inputSchema: z.object({
      summary: z.string(),
      description: z.string().optional(),
      start: z.string(),
      end: z.string(),
      attendees: z.array(z.string()).optional(),
      sendCustomEmail: z.boolean().optional(),
    }),
    needsApproval: true,
    async execute(params: CreateEventParams) {
      return await createEvent(params as CreateEventParams);
    },
  }),

  updateEvent: tool({
    description: "Patch an existing calendar event.",
    inputSchema: z.object({
      eventId: z.string(),
      updates: z.record(z.string(), z.any()),
    }),
    needsApproval: false,
    async execute({
      eventId,
      updates,
    }: {
      eventId: string;
      updates: Record<string, unknown>;
    }) {
      return await updateEvent({
        eventId,
        updates,
      } as unknown as UpdateEventParams);
    },
  }),

  deleteEvent: tool({
    description: "Delete a calendar event by id.",
    inputSchema: z.object({ eventId: z.string() }),
    needsApproval: false,
    async execute({ eventId }: { eventId: string }) {
      await deleteEvent({ eventId });
      return { success: true };
    },
  }),

  listEventsFiltered: tool({
    description: `
      Dynamically filter calendar events using Google Calendar API.
      You can filter by date range, keyword, attendee email, or extended properties.
    `,
    inputSchema: z.object({
      timeMin: z
        .string()
        .optional()
        .describe("Start of the time range (ISO 8601)."),
      timeMax: z
        .string()
        .optional()
        .describe("End of the time range (ISO 8601)."),
      q: z
        .string()
        .optional()
        .describe(
          "Search query for event title, description, location, or attendee email."
        ),
      maxResults: z
        .number()
        .optional()
        .describe("Maximum number of results to return."),
      singleEvents: z
        .boolean()
        .optional()
        .describe("Expand recurring events into single instances."),
      orderBy: z
        .enum(["startTime", "updated"])
        .optional()
        .describe("Sort order for events."),
      showDeleted: z.boolean().optional().describe("Include deleted events."),
      showHiddenInvitations: z
        .boolean()
        .optional()
        .describe("Include hidden invitations."),
      privateExtendedProperty: z
        .string()
        .optional()
        .describe("Filter by private extended property."),
      sharedExtendedProperty: z
        .string()
        .optional()
        .describe("Filter by shared extended property."),
    }),
    needsApproval: false,
    async execute(params) {
      return await listEventsFilteredDynamic(params);
    },
  }),

  freeBusy: tool({
    description:
      "Check free/busy for calendars. Provide timeMin, timeMax and items array.",
    inputSchema: z.object({
      timeMin: z.string(),
      timeMax: z.string(),
      timeZone: z.string().optional(),
      groupExpansionMax: z.number().optional(),
      calendarExpansionMax: z.number().optional(),
      items: z.array(z.object({ id: z.string() })),
    }),
    needsApproval: false,
    async execute(params: FreeBusyRequest) {
      return await freeBusy(params);
    },
  }),
};
