"use server";

import { getAccessToken } from "./user.actions";
import type {
  CreateEventParams,
  UpdateEventParams,
  DeleteEventParams,
  GetEventByIdParams,
  GoogleCalendarListResponse,
  GoogleCalendarEvent,
  FreeBusyRequest,
  FreeBusyResponse,
} from "@/types/google-calendar.type";

const GOOGLE_CALENDAR_API = process.env.GOOGLE_CALENDAR_API;

export async function getEvents(): Promise<GoogleCalendarListResponse> {
  const accessToken = await getAccessToken();
  const res = await fetch(`${GOOGLE_CALENDAR_API}/calendars/primary/events`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });

  if (!res.ok) throw new Error("Failed to fetch events");
  return res.json();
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
        start: { dateTime: data.start },
        end: { dateTime: data.end },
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

/** listEventsFiltered - allow agent to specify time range + query */
export async function listEventsFiltered(opts?: {
  timeMin?: string; // ISO
  timeMax?: string; // ISO
  q?: string;
  singleEvents?: boolean;
  maxResults?: number;
}): Promise<GoogleCalendarListResponse> {
  const accessToken = await getAccessToken();
  const url = new URL(`${GOOGLE_CALENDAR_API}/calendars/primary/events`);
  if (opts?.timeMin) url.searchParams.set("timeMin", opts.timeMin);
  if (opts?.timeMax) url.searchParams.set("timeMax", opts.timeMax);
  if (opts?.q) url.searchParams.set("q", opts.q);
  if (opts?.singleEvents !== undefined)
    url.searchParams.set("singleEvents", String(!!opts.singleEvents));
  if (opts?.maxResults)
    url.searchParams.set("maxResults", String(opts.maxResults));

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!res.ok) {
    const txt = await res.text();
    console.error("listEventsFiltered failed:", res.status, txt);
    throw new Error("Failed to fetch filtered events");
  }
  return res.json();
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
