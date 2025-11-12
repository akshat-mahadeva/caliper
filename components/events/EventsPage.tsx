"use client";

import React from "react";
import { useEvents } from "@/hooks/use-calendar";
import CreateEvent from "@/components/events/CreateEvent";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { CalendarDays, Users } from "lucide-react";
import EventActions from "@/components/events/EventActions";
import Chat from "../chat/chat";
import Image from "next/image";

export default function EventsPage() {
  const { data: events = [], isLoading, error } = useEvents();

  return (
    <div className="w-full flex-1 flex gap-5">
      <div className="flex-1 max-w-4xl mx-auto w-full p-5 flex flex-col gap-5">
        <Card>
          <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="text-xl font-semibold">
                Google Calendar Events
              </CardTitle>
              <CardDescription>
                Manage and view your connected calendar events
              </CardDescription>
            </div>
            <CreateEvent />
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <CalendarDays className="w-4 h-4" />
              Upcoming Events
            </CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {isLoading ? (
              <div className="p-6 text-center text-sm text-muted-foreground">
                Loading events...
              </div>
            ) : error ? (
              <div className="p-6 text-center text-sm text-destructive">
                Failed to load events.
              </div>
            ) : events.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground">
                No upcoming events — try creating one!
              </div>
            ) : (
              events.map((e) => {
                const start = e.start?.dateTime ?? e.start?.date;
                return (
                  <div
                    key={e.id}
                    className="flex items-center p-4 hover:bg-muted/30 transition-colors"
                  >
                    <Image
                      src={"/logos/google-calendar.svg"}
                      height={48}
                      width={48}
                      alt="Google Calendar Logo"
                    />
                    <div>
                      <div className="font-medium text-sm">
                        {e.summary || "(no title)"}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {start ? new Date(start).toLocaleString() : "All day"}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 ml-auto mr-0">
                      {e.attendees?.length ? (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Users className="w-3 h-3" />
                          {e.attendees.length} attendee
                          {e.attendees.length > 1 ? "s" : ""}
                        </div>
                      ) : null}
                      <EventActions eventId={e.id!} />
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      <Chat />
    </div>
  );
}
