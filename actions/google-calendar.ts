"use server";

import { getAccessToken } from "./user.actions";
import type {
  CreateEventParams,
  UpdateEventParams,
  DeleteEventParams,
  GetEventByIdParams,
  GoogleCalendarListResponse,
  GoogleCalendarEvent,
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

export async function createEvent(data: CreateEventParams) {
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

  if (!res.ok) throw new Error("Failed to create event");
  return res.json();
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
