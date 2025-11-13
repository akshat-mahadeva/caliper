"use client";

import React, { useState } from "react";
import { useEvents } from "@/hooks/use-calendar";
import CreateEvent from "./CreateEvent";
import EventList from "./EventList";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
} from "@/components/ui/pagination";
import Image from "next/image";

export default function EventsSection() {
  const [pageToken, setPageToken] = useState<string | undefined>(undefined);
  const [pageHistory, setPageHistory] = useState<string[]>([]);

  const { data, isLoading, error } = useEvents({
    maxResults: 10,
    pageToken,
  });

  const events = data?.items ?? [];
  const nextPageToken = data?.nextPageToken;
  const hasPrevious = pageHistory.length > 0;
  const hasNext = !!nextPageToken;

  const handlePrevious = () => {
    if (pageHistory.length > 0) {
      const newHistory = [...pageHistory];
      const previousToken = newHistory.pop();
      setPageHistory(newHistory);
      setPageToken(previousToken);
    }
  };

  const handleNext = () => {
    if (nextPageToken) {
      setPageHistory([...pageHistory, pageToken || ""]);
      setPageToken(nextPageToken);
    }
  };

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

      {!isLoading && !error && events.length > 0 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={handlePrevious}
                className={
                  !hasPrevious
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer"
                }
              />
            </PaginationItem>
            <PaginationItem>
              <PaginationNext
                onClick={handleNext}
                className={
                  !hasNext ? "pointer-events-none opacity-50" : "cursor-pointer"
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </Card>
  );
}
