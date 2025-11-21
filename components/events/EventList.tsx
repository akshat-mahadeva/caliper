import React from "react";
import { CardContent } from "@/components/ui/card";
import EventActions from "./EventActions";
import { Users, ExternalLink, Calendar } from "lucide-react";
import type { CalendarEvent } from "@/types/google-calendar.type";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

interface EventListProps {
  events: CalendarEvent[];
  isLoading: boolean;
  error: unknown;
}

export default function EventList({
  events,
  isLoading,
  error,
}: EventListProps) {
  if (isLoading) {
    return (
      <CardContent className="p-6 text-center text-sm text-muted-foreground">
        Loading events...
      </CardContent>
    );
  }

  if (error) {
    return (
      <CardContent className="p-6 text-center text-sm text-destructive">
        Failed to load events.
      </CardContent>
    );
  }

  if (!events || events.length === 0) {
    return (
      <CardContent className="p-6">
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Calendar />
            </EmptyMedia>
            <EmptyTitle>No Events Found</EmptyTitle>
            <EmptyDescription>
              Your upcoming calendar events will appear here.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </CardContent>
    );
  }

  return (
    <CardContent className="divide-y px-0 divide-border">
      {events.map((e) => {
        const startTime = e.start?.dateTime ?? e.start?.date;
        const formattedStart = startTime
          ? new Date(startTime).toLocaleString()
          : "All day";

        // Prefer htmlLink from Google API, fallback to constructed URL
        const calendarUrl =
          e.htmlLink ||
          (e.id
            ? `https://calendar.google.com/calendar/u/0/r/eventedit/${e.id}`
            : "#");

        return (
          <div
            key={e.id}
            className="flex items-center p-4 hover:bg-muted/30 transition-colors group"
          >
            {/* Event Info */}
            <div className="flex-1">
              <a
                href={calendarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-sm hover:text-primary underline-offset-4 hover:underline inline-flex items-center gap-1"
              >
                {e.summary || "(No title)"}
                <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>
              <div className="text-xs text-muted-foreground">
                {formattedStart}
              </div>
            </div>

            {/* Event Meta */}
            <div className="flex items-center gap-4 ml-auto">
              {e.attendees?.length ? (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Users className="w-3 h-3" />
                  {e.attendees.length} attendee
                  {e.attendees.length > 1 ? "s" : ""}
                </div>
              ) : null}

              {e.id && <EventActions eventId={e.id} htmlLink={e.htmlLink} />}
            </div>
          </div>
        );
      })}
    </CardContent>
  );
}
