import React from "react";
import { type ToolUIPart } from "ai";
import {
  Tool,
  ToolContent,
  ToolHeader,
  ToolOutput,
} from "@/components/ai-elements/tool";
import { Button } from "@/components/ui/button";
import { Calendar } from "lucide-react";

type BookMeetingInput = {
  title: string;
  startTime: string;
  endTime: string;
  attendeeEmail: string;
  description?: string;
};

type BookMeetingOutput = {
  success: boolean;
  message: string;
  data?: {
    meetLink?: string;
    eventId?: string;
    htmlLink?: string;
    meetingId?: string;
  };
};

export type BookMeetingToolPart = ToolUIPart<{
  bookMeeting: {
    input: BookMeetingInput;
    output: BookMeetingOutput;
  };
}>;

interface BookMeetingToolInterfaceProps {
  part: BookMeetingToolPart;
  addToolApprovalResponse: (response: {
    id: string;
    approved: boolean;
  }) => void;
}

const BookMeetingToolInterface = ({
  part,
  addToolApprovalResponse,
}: BookMeetingToolInterfaceProps) => {
  const formatDateWithTimezone = (dateStr: string | undefined) => {
    if (!dateStr) return "Not specified";
    try {
      const date = new Date(dateStr);
      if (date.toString() === "Invalid Date") return dateStr;

      // Format date with timezone
      const formatted = date.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      });

      // Get timezone abbreviation (e.g., "IST", "UTC")
      const tzAbbr = date
        .toLocaleTimeString(undefined, {
          timeZoneName: "short",
        })
        .split(" ")
        .pop();

      return `${formatted} (${tzAbbr})`;
    } catch {
      return dateStr;
    }
  };

  return (
    <Tool defaultOpen={true} className="w-full">
      <ToolHeader
        type={part.type}
        state={part.state}
        title="Book Meeting"
        icon={<Calendar className="w-4 h-4" />}
      />

      {/* Show approval UI when approval is requested */}
      {part.state === "approval-requested" && part.approval && (
        <ToolContent className="p-3">
          <div className="space-y-3 p-3">
            <p className="text-sm text-muted-foreground">
              The AI wants to book a meeting. Please review and approve:
            </p>
            {part.input && (
              <div className="bg-muted p-3 rounded-md text-sm space-y-1">
                <div>
                  <strong>Title:</strong> {part.input.title}
                </div>
                {part.input.description && (
                  <div>
                    <strong>Description:</strong> {part.input.description}
                  </div>
                )}
                <div>
                  <strong>Start:</strong>{" "}
                  {formatDateWithTimezone(part.input?.startTime)}
                </div>
                <div>
                  <strong>End:</strong>{" "}
                  {formatDateWithTimezone(part.input?.endTime)}
                </div>
                <div>
                  <strong>Attendee:</strong> {part.input.attendeeEmail}
                </div>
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

      {/* Always show input details when available (for other states) */}
      {part.input && part.state !== "approval-requested" && (
        <ToolContent className="p-3">
          <div className="space-y-3 p-3">
            <p className="text-sm text-muted-foreground">
              Booking meeting with the following details:
            </p>
            <div className="bg-muted p-3 rounded-md text-sm space-y-1">
              <div>
                <strong>Title:</strong> {part.input.title}
              </div>
              {part.input.description && (
                <div>
                  <strong>Description:</strong> {part.input.description}
                </div>
              )}
              <div>
                <strong>Start:</strong>{" "}
                {formatDateWithTimezone(part.input?.startTime)}
              </div>
              <div>
                <strong>End:</strong>{" "}
                {formatDateWithTimezone(part.input?.endTime)}
              </div>
              <div>
                <strong>Attendee:</strong> {part.input.attendeeEmail}
              </div>
            </div>
            {part.state === "input-streaming" && (
              <p className="text-xs text-muted-foreground italic">
                Preparing meeting details...
              </p>
            )}
            {part.state === "input-available" && !part.output && (
              <p className="text-xs text-muted-foreground italic">
                Waiting for approval...
              </p>
            )}
          </div>
        </ToolContent>
      )}

      {/* Show output when available */}
      {part.output && (
        <ToolContent className="p-3">
          {part.output.success ? (
            <ToolOutput
              className="bg-transparent p-0 px-0 border-none w-full"
              output={
                <div className="text-sm space-y-2 p-3">
                  <div className="text-green-600">
                    ✓ Meeting booked successfully!
                  </div>
                  {part.output.data?.htmlLink && (
                    <Button size="sm" asChild>
                      <a
                        href={part.output.data.htmlLink}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View in Calendar
                      </a>
                    </Button>
                  )}
                </div>
              }
              errorText=""
            />
          ) : (
            <ToolOutput output={null} errorText={part.output.message} />
          )}
        </ToolContent>
      )}

      {/* Show error if present and no output */}
      {!part.output && part.errorText && (
        <ToolContent className="p-3">
          <ToolOutput output={null} errorText={part.errorText} />
        </ToolContent>
      )}
    </Tool>
  );
};

export default BookMeetingToolInterface;
