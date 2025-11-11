"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

const GOOGLE_CALENDAR_API = "https://www.googleapis.com/calendar/v3";

export async function getAccessToken() {
  const token = (await cookies()).get("google_access_token")?.value;
  if (!token) throw new Error("Missing access token");
  return token;
}

export async function createEvent(eventData: {
  summary: string;
  description?: string;
  start: string; // ISO string
  end: string; // ISO string
  attendees?: { email: string }[];
}) {
  const accessToken = await getAccessToken();

  const body = {
    summary: eventData.summary,
    description: eventData.description,
    start: {
      dateTime: eventData.start,
      timeZone: "Asia/Kolkata", // set your local timezone here
    },
    end: {
      dateTime: eventData.end,
      timeZone: "Asia/Kolkata",
    },
    attendees: eventData.attendees || [],
  };

  const res = await fetch(
    `${GOOGLE_CALENDAR_API}/calendars/primary/events?sendUpdates=all`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );

  if (!res.ok) {
    const err = await res.text();
    console.error("Create Event Error:", err);
    throw new Error(`Failed to create event: ${err}`);
  }

  revalidatePath("/events");
  return res.json();
}

export async function getEvents() {
  const accessToken = await getAccessToken();

  const now = new Date().toISOString();
  const res = await fetch(
    `${GOOGLE_CALENDAR_API}/calendars/primary/events?timeMin=${now}&singleEvents=true&orderBy=startTime`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    }
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Failed to fetch events: ${err}`);
  }

  return res.json();
}

export async function getEventById(eventId: string) {
  const accessToken = await getAccessToken();

  const res = await fetch(
    `${GOOGLE_CALENDAR_API}/calendars/primary/events/${eventId}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    }
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Failed to fetch event: ${err}`);
  }

  return res.json();
}

export async function getProfileFromToken() {
  const accessToken = await getAccessToken();
  if (!accessToken) throw new Error("No token");
  const res = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch profile");
  return res.json();
}
