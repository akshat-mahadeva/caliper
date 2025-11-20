import React from "react";
import { type ToolUIPart } from "ai";
import {
  Tool,
  ToolContent,
  ToolHeader,
  ToolOutput,
} from "@/components/ai-elements/tool";
import { Button } from "@/components/ui/button";
import { Mail } from "lucide-react";

type SendFollowUpEmailInput = {
  to: string;
  subject: string;
  body: string;
};

type SendFollowUpEmailOutput = {
  success: boolean;
  message: string;
};

export type SendFollowUpEmailToolPart = ToolUIPart<{
  sendFollowUpEmail: {
    input: SendFollowUpEmailInput;
    output: SendFollowUpEmailOutput;
  };
}>;

interface SendFollowUpEmailToolInterfaceProps {
  part: SendFollowUpEmailToolPart;
  addToolApprovalResponse: (response: {
    id: string;
    approved: boolean;
  }) => void;
}

const SendFollowUpEmailToolInterface = ({
  part,
  addToolApprovalResponse,
}: SendFollowUpEmailToolInterfaceProps) => {
  return (
    <Tool defaultOpen={true} className="w-full">
      <ToolHeader
        type={part.type}
        state={part.state}
        title="Send Follow-up Email"
        icon={<Mail className="w-4 h-4" />}
      />
      {part.state === "approval-requested" && (
        <ToolContent className="p-3">
          <div className="space-y-3 p-3">
            <p className="text-sm text-muted-foreground">
              The AI wants to send an email. Please review and approve:
            </p>
            {part.input && (
              <div className="bg-muted p-3 rounded-md text-sm space-y-1">
                <div>
                  <strong>To:</strong> {part.input.to}
                </div>
                <div>
                  <strong>Subject:</strong> {part.input.subject}
                </div>
                <div>
                  <strong>Body:</strong>
                  <div className="mt-1 whitespace-pre-wrap">
                    {part.input.body}
                  </div>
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
      <ToolContent className="p-3">
        {part.output ? (
          part.output.success ? (
            <ToolOutput
              className="bg-transparent p-0 px-0 border-none w-full"
              output={
                <div className="text-sm text-green-600">
                  ✓ Email sent successfully!
                </div>
              }
              errorText=""
            />
          ) : (
            <ToolOutput output={null} errorText={part.output.message} />
          )
        ) : (
          <ToolOutput output={null} errorText={part.errorText} />
        )}
      </ToolContent>
    </Tool>
  );
};

export default SendFollowUpEmailToolInterface;
