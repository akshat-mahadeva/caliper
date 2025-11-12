"use client";

import React from "react";
import { useEvents } from "@/hooks/use-calendar";
import CreateEvent from "./CreateEvent";
import EventList from "./EventList";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import Image from "next/image";

export default function EventsSection() {
  const { data: events = [], isLoading, error } = useEvents();

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <CardTitle className="text-xl font-semibold flex items-center gap-2">
            <Image
              src={"/logos/google-calendar.svg"}
              height={28}
              width={28}
              alt="Google Calendar Logo"
            />
            Upcoming Events
          </CardTitle>
          <CardDescription>
            View and manage your Google Calendar events
          </CardDescription>
        </div>
        <CreateEvent />
      </CardHeader>

      <EventList events={events} isLoading={isLoading} error={error} />
    </Card>
  );
}
