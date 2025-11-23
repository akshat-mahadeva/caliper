// components/chat/tools/AddEventToolInterface.tsx
import React from "react";
import { type ToolUIPart } from "ai";
import {
  Tool,
  ToolContent,
  ToolHeader,
  ToolOutput,
} from "@/components/ai-elements/tool";
import {
  CreateEventParams,
  GoogleCalendarEvent,
} from "@/types/google-calendar.type";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";

type DisplayCreateEventToolInputType = CreateEventParams;

export type DisplayCreateEventTool = ToolUIPart<{
  createEvent: {
    input: DisplayCreateEventToolInputType;
    output: { success: boolean; event?: GoogleCalendarEvent; error?: string };
  };
}>;

interface AddEventToolInterfaceProps {
  part: DisplayCreateEventTool;
  addToolApprovalResponse: (response: {
    id: string;
    approved: boolean;
  }) => void;
}

const AddEventToolInterface = ({
  part,
  addToolApprovalResponse,
}: AddEventToolInterfaceProps) => {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toString() === "Invalid Date" ? dateStr : date.toLocaleString();
  };

  return (
    <Tool defaultOpen={true} className="w-full">
      <ToolHeader
        type={part.type}
        state={part.state}
        title={"Create Event"}
        icon={
          <Image
            src="/logos/google-calendar.svg"
            alt="Calendar"
            width={20}
            height={20}
          />
        }
      />
      {part.state === "approval-requested" && (
        <ToolContent className="p-3">
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              The AI wants to create a calendar event. Please review and approve
              or deny:
            </p>
            {part.input && (
              <div className="bg-muted p-3 rounded-md text-sm">
                <div>
                  <strong>Summary:</strong> {part.input.summary}
                </div>
                {part.input.description && (
                  <div>
                    <strong>Description:</strong> {part.input.description}
                  </div>
                )}
                <div>
                  <strong>Start:</strong> {formatDate(part.input.start)}
                </div>
                <div>
                  <strong>End:</strong> {formatDate(part.input.end)}
                </div>
                {part.input.attendees && part.input.attendees.length > 0 && (
                  <div>
                    <strong>Attendees:</strong>{" "}
                    {part.input.attendees.join(", ")}
                  </div>
                )}
              </div>
            )}
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() =>
                  addToolApprovalResponse({
                    id: part.approval!.id,
                    approved: true,
                  })
                }
              >
                Approve
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() =>
                  addToolApprovalResponse({
                    id: part.approval!.id,
                    approved: false,
                  })
                }
              >
                Deny
              </Button>
            </div>
          </div>
        </ToolContent>
      )}
      <ToolContent className="p-3">
        {part.output ? (
          part.output.success ? (
            <ToolOutput
              className="bg-transparent p-0 px-0 border-none w-full"
              output={
                <div className="text-sm p-2 flex flex-col gap-2">
                  Event created successfully!
                  <Button size="sm" asChild>
                    <Link
                      href={part?.output?.event?.htmlLink || "/"}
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
            <></>
          )
        ) : (
          <ToolOutput output={null} errorText={part.errorText} />
        )}
      </ToolContent>
    </Tool>
  );
};

export default AddEventToolInterface;
