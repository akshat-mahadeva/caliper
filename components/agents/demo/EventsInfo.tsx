import { useEvents } from "@/hooks/use-calendar";
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import Image from "next/image";
import { Button } from "../../ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../../ui/empty";
import { Calendar, Sparkles } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Badge } from "../../ui/badge";

const EventsInfo = ({
  onActionClick,
}: {
  onActionClick?: (action: string) => void;
}) => {
  const { data, isLoading, error } = useEvents({
    maxResults: 5,
  });

  const events = data?.items ?? [];

  if (isLoading) {
    return (
      <div className="p-6 text-center text-sm text-muted-foreground">
        Loading events...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center text-sm text-destructive">
        Failed to load events.
      </div>
    );
  }

  if (!events || events.length === 0) {
    return (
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
    );
  }
  return (
    <Card className=" p-0 gap-1">
      <CardHeader className="flex flex-row items-center gap-2 justify-between w-full p-3">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Image
            src="/logos/google-calendar.svg"
            height={28}
            width={28}
            alt="Google Calendar Logo"
          />
          Events
        </CardTitle>

        <div>
          <Button
            size={"sm"}
            onClick={() =>
              onActionClick?.(
                "Create a calendar event for a project deadline on Friday at 3pm and invite the dev team."
              )
            }
          >
            <Sparkles className="w-4 h-4" />
            Create
          </Button>
        </div>
      </CardHeader>

      <CardContent className="divide-y divide-border px-3 pb-2 pt-0 mt-0">
        {events.map((e) => {
          const startTime = e.start?.dateTime ?? e.start?.date;
          const startDate = startTime ? new Date(startTime) : new Date();
          
          // Validate date before using
          const isValidDate = !isNaN(startDate.getTime());
          const displayDate = isValidDate ? startDate : new Date();
          const formattedStart = displayDate.toLocaleString();

          // Prefer htmlLink from Google API, fallback to constructed URL
          const calendarUrl =
            e.htmlLink ||
            (e.id
              ? `https://calendar.google.com/calendar/u/0/r/eventedit/${e.id}`
              : "#");

          return (
            <div
              key={e.id}
              className="flex items-center p-2 hover:bg-muted/30 transition-colors group"
            >
              {/* Event Info */}
              <div className="flex-1">
                <a
                  href={calendarUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-xs hover:text-primary underline-offset-4 hover:underline inline-flex items-center gap-1"
                >
                  {e.summary || "(No title)"}
                </a>
                <div className="text-xs text-muted-foreground">
                  {isValidDate
                    ? formatDistanceToNow(displayDate, { addSuffix: true })
                    : "Invalid date"}
                </div>
              </div>

              <div className="ml-auto mr-0">
                <Badge variant="outline" className="text-xs">
                  {e.attendees?.length
                    ? `${e.attendees.length} Attendee${
                        e.attendees.length > 1 ? "s" : ""
                      }`
                    : "No Attendees"}
                </Badge>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};

export default EventsInfo;
