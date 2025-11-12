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
import { Calendar } from "lucide-react";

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
        icon={<Calendar className="size-4" />}
      />
      <ToolContent className="p-3">
        {part.output ? (
          <ToolOutput
            className="bg-transparent p-0 px-0 border-none w-full"
            output={
              <div className="space-y-2">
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
