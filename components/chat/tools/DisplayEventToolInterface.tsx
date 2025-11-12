"use client";

import React from "react";
import { type ToolUIPart } from "ai";
import {
  Tool,
  ToolContent,
  ToolHeader,
  ToolOutput,
} from "@/components/ai-elements/tool";
import { GoogleCalendarListResponse } from "@/types/google-calendar.type";
import EventList from "@/components/events/EventList";
import { Calendar } from "lucide-react";

type DisplayEventToolInputType = Record<string, never>;

type DisplayListEventsFilteredInputType = {
  timeMin?: string;
  timeMax?: string;
  q?: string;
  maxResults?: number;
  singleEvents?: boolean;
  orderBy?: "startTime" | "updated";
  showDeleted?: boolean;
  showHiddenInvitations?: boolean;
  privateExtendedProperty?: string;
  sharedExtendedProperty?: string;
};

type DisplayFilterEventsInputType = {
  timeMin?: string;
  timeMax?: string;
  q?: string;
  maxResults?: number;
  singleEvents?: boolean;
  orderBy?: "startTime" | "updated";
  showDeleted?: boolean;
  showHiddenInvitations?: boolean;
  privateExtendedProperty?: string;
  sharedExtendedProperty?: string;
};

export type DisplayEventTool = ToolUIPart<{
  getEvents: {
    input: DisplayEventToolInputType;
    output: GoogleCalendarListResponse;
  };
  listEventsFiltered: {
    input: DisplayListEventsFilteredInputType;
    output: GoogleCalendarListResponse;
  };
  filterEvents: {
    input: DisplayFilterEventsInputType;
    output: GoogleCalendarListResponse;
  };
}>;

const DisplayEventToolInterface = ({ part }: { part: DisplayEventTool }) => {
  const getTitle = () => {
    switch (part.type) {
      case "tool-getEvents":
        return "Events";
      case "tool-listEventsFiltered":
        return "Filtered Events";
      case "tool-filterEvents":
        return "Advanced Filtered Events";
      default:
        return "Events";
    }
  };

  return (
    <Tool defaultOpen={true} className="w-full">
      <ToolHeader
        type={part.type}
        state={part.state}
        title={getTitle()}
        icon={<Calendar className="size-4" />}
      />
      <ToolContent className="p-3">
        {part.output ? (
          <ToolOutput
            className="bg-transparent p-0 px-0 border-none w-full"
            output={
              <>
                <EventList
                  events={part.output.items}
                  isLoading={false}
                  error={null}
                />
              </>
            }
            errorText={""}
          />
        ) : (
          <ToolOutput output={null} errorText={part.errorText} />
        )}
      </ToolContent>
    </Tool>
  );
};

export default DisplayEventToolInterface;
