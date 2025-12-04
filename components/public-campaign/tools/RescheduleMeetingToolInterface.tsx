"use client";

import { Button } from "@/components/ui/button";
import {
  Tool,
  ToolContent,
  ToolHeader,
  ToolOutput,
} from "@/components/ai-elements/tool";
import { Calendar } from "lucide-react";
import type { ToolUIPart } from "ai";

type RescheduleMeetingInput = {
  googleEventId: string;
  newStartTime: string;
  newEndTime: string;
};

type RescheduleMeetingOutput = {
  success: boolean;
  message: string;
  data?: {
    meetLink: string;
    eventId: string;
    htmlLink: string;
  };
};

export type RescheduleMeetingToolPart = ToolUIPart<{
  rescheduleMeeting: {
    input: RescheduleMeetingInput;
    output: RescheduleMeetingOutput;
  };
}>;

interface RescheduleMeetingToolInterfaceProps {
  part: RescheduleMeetingToolPart;
  addToolApprovalResponse: (response: {
    id: string;
    approved: boolean;
  }) => void;
}

export default function RescheduleMeetingToolInterface({
  part,
  addToolApprovalResponse,
}: RescheduleMeetingToolInterfaceProps) {
  // Format date for display in IST
  const formatDate = (isoString: string | undefined) => {
    if (!isoString) return "Not specified";
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(isoString));
  };

  return (
    <Tool defaultOpen={true} className="w-full">
      <ToolHeader
        type={part.type}
        state={part.state}
        title="Reschedule Meeting"
        icon={<Calendar className="w-4 h-4" />}
      />

      {/* Show approval UI when approval is requested */}
      {part.state === "approval-requested" && part.approval && (
        <ToolContent className="p-3">
          <div className="space-y-3 p-3">
            <p className="text-sm text-muted-foreground">
              The AI wants to reschedule your meeting. Please review and
              approve:
            </p>
            {part.input && (
              <div className="bg-muted p-3 rounded-md text-sm space-y-1">
                <div>
                  <strong>New Start:</strong>{" "}
                  {formatDate(part.input?.newStartTime)}
                </div>
                <div>
                  <strong>New End:</strong> {formatDate(part.input?.newEndTime)}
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
              Rescheduling meeting to new time:
            </p>
            <div className="bg-muted p-3 rounded-md text-sm space-y-1">
              <div>
                <strong>New Start:</strong>{" "}
                {formatDate(part.input?.newStartTime)}
              </div>
              <div>
                <strong>New End:</strong> {formatDate(part.input?.newEndTime)}
              </div>
            </div>
            {part.state === "input-streaming" && (
              <p className="text-xs text-muted-foreground italic">
                Preparing reschedule details...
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
                    ✓ Meeting rescheduled successfully!
                  </div>
                  {part.input && (
                    <div className="text-muted-foreground">
                      New time: {formatDate(part.input?.newStartTime)}
                    </div>
                  )}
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
}
