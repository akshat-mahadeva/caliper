"use server";

import { getAccessToken } from "./user.actions";
import type {
  CreateEventParams,
  UpdateEventParams,
  DeleteEventParams,
  GetEventByIdParams,
  GoogleCalendarEvent,
  FreeBusyRequest,
  FreeBusyResponse,
  PaginatedEventsResponse,
} from "@/types/google-calendar.type";

const GOOGLE_CALENDAR_API = process.env.GOOGLE_CALENDAR_API;

export async function getEvents(params?: {
  maxResults?: number;
  pageToken?: string;
  upcomingOnly?: boolean;
  allEvents?: boolean;
}): Promise<PaginatedEventsResponse> {
  const accessToken = await getAccessToken();
  const url = new URL(`${GOOGLE_CALENDAR_API}/calendars/primary/events`);

  // Filter for upcoming events only if flag is set
  if (params?.upcomingOnly) {
    url.searchParams.set("timeMin", new Date().toISOString());
    url.searchParams.set("singleEvents", "true");
    url.searchParams.set("orderBy", "startTime");
  }

  // For all events (including past), set orderBy to updated to get most recent
  if (params?.allEvents) {
    url.searchParams.set("singleEvents", "true");
    url.searchParams.set("orderBy", "updated");
  }

  if (params?.maxResults)
    url.searchParams.set("maxResults", String(params.maxResults));
  if (params?.pageToken) url.searchParams.set("pageToken", params.pageToken);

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

export async function getEventById({
  eventId,
}: GetEventByIdParams): Promise<GoogleCalendarEvent> {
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
  data: CreateEventParams
): Promise<{ success: boolean; event?: GoogleCalendarEvent; error?: string }> {
  try {
    const accessToken = await getAccessToken();
    const res = await fetch(`${GOOGLE_CALENDAR_API}/calendars/primary/events`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        summary: data.summary,
        description: data.description,
        start: {
          dateTime: data.start,
          timeZone: "Asia/Kolkata", // ✅ ADD THIS
        },
        end: {
          dateTime: data.end,
          timeZone: "Asia/Kolkata", // ✅ ADD THIS
        },
        attendees: data.attendees?.map((email) => ({ email })),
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

export async function updateEvent({
  eventId,
  updates,
}: UpdateEventParams): Promise<GoogleCalendarEvent> {
  const accessToken = await getAccessToken();
  const res = await fetch(
    `${GOOGLE_CALENDAR_API}/calendars/primary/events/${eventId}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updates),
    }
  );

  if (!res.ok) throw new Error("Failed to update event");
  return res.json();
}

export async function deleteEvent({
  eventId,
}: DeleteEventParams): Promise<void> {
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

export async function listEventsFilteredDynamic(params?: {
  timeMin?: string; // ISO
  timeMax?: string; // ISO
  q?: string;
  singleEvents?: boolean;
  maxResults?: number;
  orderBy?: "startTime" | "updated";
  showDeleted?: boolean;
  showHiddenInvitations?: boolean;
  privateExtendedProperty?: string;
  sharedExtendedProperty?: string;
  pageToken?: string;
}): Promise<PaginatedEventsResponse> {
  const accessToken = await getAccessToken();
  const url = new URL(`${GOOGLE_CALENDAR_API}/calendars/primary/events`);
  if (params?.timeMin) url.searchParams.set("timeMin", params.timeMin);
  if (params?.timeMax) url.searchParams.set("timeMax", params.timeMax);
  if (params?.q) url.searchParams.set("q", params.q);
  if (params?.singleEvents !== undefined)
    url.searchParams.set("singleEvents", String(!!params.singleEvents));
  if (params?.maxResults)
    url.searchParams.set("maxResults", String(params.maxResults));
  if (params?.orderBy) url.searchParams.set("orderBy", params.orderBy);
  if (params?.showDeleted !== undefined)
    url.searchParams.set("showDeleted", String(params.showDeleted));
  if (params?.showHiddenInvitations !== undefined)
    url.searchParams.set(
      "showHiddenInvitations",
      String(params.showHiddenInvitations)
    );
  if (params?.privateExtendedProperty)
    url.searchParams.set(
      "privateExtendedProperty",
      params.privateExtendedProperty
    );
  if (params?.sharedExtendedProperty)
    url.searchParams.set(
      "sharedExtendedProperty",
      params.sharedExtendedProperty
    );
  if (params?.pageToken) url.searchParams.set("pageToken", params.pageToken);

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
export async function freeBusy(
  params: FreeBusyRequest
): Promise<FreeBusyResponse> {
  const accessToken = await getAccessToken();
  const res = await fetch(`${GOOGLE_CALENDAR_API}/freeBusy`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const txt = await res.text();
    console.error("freeBusy failed:", res.status, txt);
    throw new Error("Failed to run freeBusy");
  }

  const json = (await res.json()) as FreeBusyResponse;
  return json;
}
