"use server";

import { getAccessToken, getCurrentUser } from "./user.actions";
import { validateOrThrow } from "@/lib/validations";
import {
  createEventSchema,
  updateEventSchema,
  deleteEventSchema,
  getEventByIdSchema,
  listEventsSchema,
  freeBusySchema,
  listEventsFilteredSchema,
} from "@/lib/validations";
import type {
  GoogleCalendarEvent,
  FreeBusyResponse,
  PaginatedEventsResponse,
} from "@/types/google-calendar.type";
import { env } from "@/lib/env";

const GOOGLE_CALENDAR_API = env.GOOGLE_CALENDAR_API;

export async function getEvents(
  params?: unknown
): Promise<PaginatedEventsResponse> {
  const validated = params
    ? validateOrThrow(listEventsSchema, params)
    : undefined;
  const accessToken = await getAccessToken();
  const url = new URL(`${GOOGLE_CALENDAR_API}/calendars/primary/events`);

  // Filter for upcoming events only if flag is set
  if (validated?.upcomingOnly) {
    url.searchParams.set("timeMin", new Date().toISOString());
    url.searchParams.set("singleEvents", "true");
    url.searchParams.set("orderBy", "startTime");
  }

  // For all events (including past), set orderBy to updated to get most recent
  if (validated?.allEvents) {
    url.searchParams.set("singleEvents", "true");
    url.searchParams.set("orderBy", "updated");
  }

  if (validated?.maxResults)
    url.searchParams.set("maxResults", String(validated.maxResults));
  if (validated?.pageToken)
    url.searchParams.set("pageToken", validated.pageToken);

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });

  if (!res.ok) throw new Error("Failed to fetch events");
  const data = await res.json();
  return {
    items: data.items || [],
    nextPageToken: data.nextPageToken,
  };
}

export async function getEventById(
  input: unknown
): Promise<GoogleCalendarEvent> {
  const { eventId } = validateOrThrow(getEventByIdSchema, input);
  const accessToken = await getAccessToken();
  const res = await fetch(
    `${GOOGLE_CALENDAR_API}/calendars/primary/events/${eventId}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!res.ok) throw new Error("Failed to fetch event");
  return res.json();
}

export async function createEvent(
  data: unknown
): Promise<{ success: boolean; event?: GoogleCalendarEvent; error?: string }> {
  try {
    const validated = validateOrThrow(createEventSchema, data);
    const accessToken = await getAccessToken();

    // Get user's timezone from database
    const user = await getCurrentUser();
    // Use user's timezone or default to Asia/Kolkata (IST)
    const userTimezone = user?.timezone && user.timezone !== "UTC"
      ? user.timezone
      : "Asia/Kolkata";

    const res = await fetch(`${GOOGLE_CALENDAR_API}/calendars/primary/events`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        summary: validated.summary,
        description: validated.description,
        start: {
          dateTime: validated.start,
          timeZone: userTimezone,
        },
        end: {
          dateTime: validated.end,
          timeZone: userTimezone,
        },
        attendees: validated.attendees?.map((email) => ({ email })),
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      return { success: false, error: `Failed to create event: ${errorText}` };
    }

    const event = await res.json();
    return { success: true, event };
  } catch (error) {
    console.error("createEvent error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export async function updateEvent(
  input: unknown
): Promise<GoogleCalendarEvent> {
  const validated = validateOrThrow(updateEventSchema, input);
  const accessToken = await getAccessToken();
  const res = await fetch(
    `${GOOGLE_CALENDAR_API}/calendars/primary/events/${validated.eventId}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(validated.updates),
    }
  );

  if (!res.ok) throw new Error("Failed to update event");
  return res.json();
}

export async function deleteEvent(input: unknown): Promise<void> {
  const { eventId } = validateOrThrow(deleteEventSchema, input);
  const accessToken = await getAccessToken();
  const res = await fetch(
    `${GOOGLE_CALENDAR_API}/calendars/primary/events/${eventId}`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!res.ok) throw new Error("Failed to delete event");
}

export async function listEventsFilteredDynamic(
  params?: unknown
): Promise<PaginatedEventsResponse> {
  const validated = params
    ? validateOrThrow(listEventsFilteredSchema, params)
    : undefined;
  const accessToken = await getAccessToken();
  const url = new URL(`${GOOGLE_CALENDAR_API}/calendars/primary/events`);
  if (validated?.timeMin) url.searchParams.set("timeMin", validated.timeMin);
  if (validated?.timeMax) url.searchParams.set("timeMax", validated.timeMax);
  if (validated?.q) url.searchParams.set("q", validated.q);
  if (validated?.singleEvents !== undefined)
    url.searchParams.set("singleEvents", String(!!validated.singleEvents));
  if (validated?.maxResults)
    url.searchParams.set("maxResults", String(validated.maxResults));
  if (validated?.orderBy) url.searchParams.set("orderBy", validated.orderBy);
  if (validated?.showDeleted !== undefined)
    url.searchParams.set("showDeleted", String(validated.showDeleted));
  if (validated?.showHiddenInvitations !== undefined)
    url.searchParams.set(
      "showHiddenInvitations",
      String(validated.showHiddenInvitations)
    );
  if (validated?.privateExtendedProperty)
    url.searchParams.set(
      "privateExtendedProperty",
      validated.privateExtendedProperty
    );
  if (validated?.sharedExtendedProperty)
    url.searchParams.set(
      "sharedExtendedProperty",
      validated.sharedExtendedProperty
    );
  if (validated?.pageToken)
    url.searchParams.set("pageToken", validated.pageToken);

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!res.ok) {
    const txt = await res.text();
    console.error("listEventsFilteredDynamic failed:", res.status, txt);
    throw new Error("Failed to fetch filtered events");
  }
  const data = await res.json();
  return {
    items: data.items || [],
    nextPageToken: data.nextPageToken,
  };
}
/** freeBusy: check availability for a set of calendars (attendees)
 * items: [{ id: 'primary' } | { id: 'attendeeEmail' }]
 */
export async function freeBusy(params: unknown): Promise<FreeBusyResponse> {
  const validated = validateOrThrow(freeBusySchema, params);
  const accessToken = await getAccessToken();
  const res = await fetch(`${GOOGLE_CALENDAR_API}/freeBusy`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(validated),
  });

  if (!res.ok) {
    const txt = await res.text();
    console.error("freeBusy failed:", res.status, txt);
    throw new Error("Failed to run freeBusy");
  }

  const json = (await res.json()) as FreeBusyResponse;
  return json;
}
