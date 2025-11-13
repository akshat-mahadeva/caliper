"use client";

import React from "react";
import { type ToolUIPart } from "ai";
import {
  Tool,
  ToolContent,
  ToolHeader,
  ToolOutput,
} from "@/components/ai-elements/tool";
import { GoogleCalendarEvent } from "@/types/google-calendar.type";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";

type DisplayUpdatedEventToolInputType = {
  eventId: string;
  updates: Record<string, unknown>;
};

export type DisplayUpdatedEventTool = ToolUIPart<{
  updateEvent: {
    input: DisplayUpdatedEventToolInputType;
    output: GoogleCalendarEvent;
  };
}>;

const DisplayUpdatedEventInterface = ({
  part,
}: {
  part: DisplayUpdatedEventTool;
}) => {
  const event = part.output;
  if (!event) return null;

  const startTime = event.start?.dateTime ?? event.start?.date;
  const endTime = event.end?.dateTime ?? event.end?.date;
  const formattedStart = startTime
    ? new Date(startTime).toLocaleString()
    : "All day";
  const formattedEnd = endTime ? new Date(endTime).toLocaleString() : "";

  return (
    <Tool defaultOpen={true} className="w-full">
      <ToolHeader
        type={part.type}
        state={part.state}
        title={"Updated Event"}
        icon={
          <Image
            src="/logos/google-calendar.svg"
            alt="Calendar"
            width={20}
            height={20}
          />
        }
      />
      <ToolContent className="">
        {part.output ? (
          <ToolOutput
            className="bg-transparent border-none w-full"
            output={
              <div className="space-y-2 p-2">
                <div>Event updated successfully!</div>
                <div>
                  <strong>Title:</strong> {event.summary || "(No title)"}
                </div>
                <div>
                  <strong>Start:</strong> {formattedStart}
                </div>
                {formattedEnd && (
                  <div>
                    <strong>End:</strong> {formattedEnd}
                  </div>
                )}
                {event.description && (
                  <div>
                    <strong>Description:</strong> {event.description}
                  </div>
                )}
                {event.attendees && event.attendees.length > 0 && (
                  <div>
                    <strong>Attendees:</strong>{" "}
                    {event.attendees.map((a) => a.email).join(", ")}
                  </div>
                )}

                <Button className=" w-full mt-2">
                  <Link
                    href={event.htmlLink!}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View in Google Calendar
                  </Link>
                </Button>
              </div>
            }
            errorText={""}
          />
        ) : (
          <ToolOutput output={null} errorText="" />
        )}
      </ToolContent>
    </Tool>
  );
};

export default DisplayUpdatedEventInterface;
