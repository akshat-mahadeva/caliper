export interface GoogleCalendarEventTime {
  dateTime: string; // ISO string
  timeZone?: string;
}

export interface GoogleCalendarEvent {
  id?: string;
  summary: string;
  description?: string;
  location?: string;
  start: GoogleCalendarEventTime;
  end: GoogleCalendarEventTime;
  attendees?: { email: string }[];
}

export interface UpdateEventParams {
  eventId: string;
  updates: Partial<GoogleCalendarEvent>;
}

export interface DeleteEventParams {
  eventId: string;
}

export interface GetEventByIdParams {
  eventId: string;
}

export interface GoogleCalendarListResponse {
  items: GoogleCalendarEvent[];
}

export interface CalendarEvent {
  id?: string;
  summary?: string;
  description?: string;
  location?: string;
  start?: { dateTime?: string; date?: string };
  end?: { dateTime?: string; date?: string };
  attendees?: { email: string; responseStatus?: string }[];
  organizer?: { email: string; displayName?: string };
  status?: string;
}

export interface CreateEventParams {
  summary: string;
  description?: string;
  start: string;
  end: string;
  attendees?: string[];
  sendCustomEmail?: boolean;
}

export interface UpdateEventParams extends CreateEventParams {
  eventId: string;
}

export interface CalendarListResponse {
  kind: string;
  etag: string;
  summary: string;
  items: CalendarEvent[];
}
