"use client";

import React from "react";
import { type ToolUIPart } from "ai";
import {
  Tool,
  ToolContent,
  ToolHeader,
  ToolOutput,
} from "@/components/ai-elements/tool";
import {
  FreeBusyRequest,
  FreeBusyResponse,
} from "@/types/google-calendar.type";
import { Calendar } from "lucide-react";

type DisplayFreeBusyToolInputType = FreeBusyRequest;

export type DisplayFreeBusyTool = ToolUIPart<{
  freeBusy: {
    input: DisplayFreeBusyToolInputType;
    output: FreeBusyResponse;
  };
}>;

const DisplayFreeBusyInterface = ({ part }: { part: DisplayFreeBusyTool }) => {
  const freeBusy = part.output;
  if (!freeBusy) return null;

  return (
    <Tool defaultOpen={true} className="w-full">
      <ToolHeader
        type={part.type}
        state={part.state}
        title={"Free/Busy Availability"}
        icon={<Calendar className="size-4" />}
      />
      <ToolContent className="p-3">
        {part.output ? (
          <ToolOutput
            className="bg-transparent p-0 px-0 border-none w-full"
            output={
              <div className="space-y-2">
                {Object.entries(freeBusy.calendars || {}).map(([id, cal]) => (
                  <div key={id}>
                    <strong>{id}:</strong>
                    {cal.busy?.length ? (
                      <ul className="ml-4">
                        {cal.busy.map((busy, i) => (
                          <li key={i}>
                            Busy: {new Date(busy.start).toLocaleString()} -{" "}
                            {new Date(busy.end).toLocaleString()}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div>No busy times.</div>
                    )}
                  </div>
                ))}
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

export default DisplayFreeBusyInterface;
