export interface GoogleCalendarEventTime {
  dateTime?: string; // ISO string for timed events
  date?: string; // YYYY-MM-DD for all-day events
  timeZone?: string;
}

export interface GoogleCalendarEvent {
  id?: string;
  htmlLink?: string; // ✅ Add this field
  status?: string;
  summary: string;
  description?: string;
  location?: string;
  start: GoogleCalendarEventTime;
  end: GoogleCalendarEventTime;
  attendees?: { email: string }[];
  organizer?: { email: string; displayName?: string };
  creator?: { email: string; displayName?: string };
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
  htmlLink?: string;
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

// In types/google-calendar.type.ts

/** Request body for freeBusy.query */
export interface FreeBusyRequest {
  timeMin: string; // RFC 3339 timestamp
  timeMax: string; // RFC 3339 timestamp
  timeZone?: string;
  groupExpansionMax?: number;
  calendarExpansionMax?: number;
  items: { id: string }[];
}

/** Errors structure inside freeBusy response */
export interface FreeBusyError {
  domain: string;
  reason: string;
}

/** Busy time block */
export interface BusyBlock {
  start: string; // RFC 3339 timestamp
  end: string; // RFC 3339 timestamp
}

/** Calendar free/busy info in response */
export interface CalendarFreeBusyInfo {
  errors?: FreeBusyError[];
  busy: BusyBlock[];
}

/** Free/Busy response */
export interface FreeBusyResponse {
  kind: "calendar#freeBusy";
  timeMin: string;
  timeMax: string;
  calendars: {
    [calendarId: string]: CalendarFreeBusyInfo;
  };
  groups?: {
    [groupId: string]: {
      errors?: FreeBusyError[];
      calendars: string[];
    };
  };
}

// Paginated calendar events response
export interface PaginatedEventsResponse {
  items: GoogleCalendarEvent[];
  nextPageToken?: string;
}
