import React from "react";
import { CardContent } from "@/components/ui/card";
import EventActions from "./EventActions";
import { Users } from "lucide-react";
import type { CalendarEvent } from "@/types/google-calendar.type";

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
      <CardContent className="p-6 text-center text-sm text-muted-foreground">
        No upcoming events — try creating one!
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

        return (
          <div
            key={e.id}
            className="flex items-center p-4 hover:bg-muted/30 transition-colors"
          >
            {/* Event Info */}
            <div>
              <div className="font-medium text-sm">
                {e.summary || "(No title)"}
              </div>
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

              {e.id && <EventActions eventId={e.id} />}
            </div>
          </div>
        );
      })}
    </CardContent>
  );
}
