"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createEvent,
  getEvents,
  getEventById,
  deleteEvent,
  updateEvent,
} from "@/actions/google-calendar";
import type {
  CalendarEvent,
  CreateEventParams,
  UpdateEventParams,
  PaginatedEventsResponse,
} from "@/types/google-calendar.type";

/* 
------------------------------------------------------
🧠 Hook: useEvents
→ Fetch all events (with caching, revalidation, and filters)
------------------------------------------------------
*/
export function useEvents(params?: {
  maxResults?: number;
  pageToken?: string;
  upcomingOnly?: boolean;
  allEvents?: boolean;
}) {
  return useQuery<PaginatedEventsResponse>({
    queryKey: ["calendar-events", params],
    queryFn: async () => {
      const res = await getEvents(params);
      return res;
    },
    staleTime: 1000 * 60 * 2, // 2 minutes cache
    refetchOnWindowFocus: true,
  });
}

/* 
------------------------------------------------------
🧠 Hook: useEventById
→ Fetch a single event by ID (detail view)
------------------------------------------------------
*/
export function useEventById(eventId: string) {
  return useQuery<CalendarEvent>({
    queryKey: ["calendar-event", eventId],
    queryFn: async () => {
      const res = await getEventById({ eventId });
      return res;
    },
    enabled: !!eventId,
  });
}

/* 
------------------------------------------------------
🧠 Hook: useCreateEvent
→ Create a new event & revalidate event list
------------------------------------------------------
*/
export function useCreateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateEventParams) => createEvent(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calendar-events"] });
    },
    onError: (err) => {
      console.error("Create event error:", err);
    },
  });
}
/* 
------------------------------------------------------
🧠 Hook: useUpdateEvent
→ Update an existing event
------------------------------------------------------
*/
export function useUpdateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateEventParams) => {
      return await updateEvent(data);
    },
    onSuccess: (_, { eventId }) => {
      queryClient.invalidateQueries({ queryKey: ["calendar-events"] });
      queryClient.invalidateQueries({ queryKey: ["calendar-event", eventId] });
    },
    onError: (err) => {
      console.error("Update event error:", err);
    },
  });
}

/* 
------------------------------------------------------
🧠 Hook: useDeleteEvent
→ Delete event & revalidate event list
------------------------------------------------------
*/
export function useDeleteEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (eventId: string) => {
      return await deleteEvent({ eventId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calendar-events"] });
    },
    onError: (err) => {
      console.error("Delete event error:", err);
    },
  });
}

export function useCalendarEvents() {
  return useQuery<CalendarEvent[]>({
    queryKey: ["calendar-events"],
    queryFn: async () => {
      const res = await getEvents();
      return res.items ?? [];
    },
  });
}
