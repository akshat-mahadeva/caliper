import React from "react";
import { type ToolUIPart } from "ai";
import {
  Tool,
  ToolContent,
  ToolHeader,
  ToolOutput,
} from "@/components/ai-elements/tool";
import { SendEmailParams, SendEmailResponse } from "@/types/google-email.type";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

type DisplaySendEmailToolInputType = SendEmailParams;

export type DisplaySendEmailTool = ToolUIPart<{
  sendEmail: {
    input: DisplaySendEmailToolInputType;
    output: SendEmailResponse;
  };
}>;

interface SendEmailToolInterfaceProps {
  part: DisplaySendEmailTool;
  addToolApprovalResponse: (response: {
    id: string;
    approved: boolean;
  }) => void;
}

const SendEmailToolInterface = ({
  part,
  addToolApprovalResponse,
}: SendEmailToolInterfaceProps) => {
  return (
    <Tool defaultOpen={true} className="w-full">
      <ToolHeader
        type={part.type}
        state={part.state}
        title={"Send Email"}
        icon={<Mail className="size-4" />}
      />
      {part.state === "approval-requested" && (
        <ToolContent className="p-3">
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              The AI wants to send an email. Please review and approve or deny:
            </p>
            {part.input && (
              <div className="bg-muted p-3 rounded-md text-sm">
                <div>
                  <strong>To:</strong> {part.input.to}
                </div>
                <div>
                  <strong>Subject:</strong> {part.input.subject}
                </div>
                {part.input.htmlBody && (
                  <div>
                    <strong>Body:</strong>{" "}
                    <span
                      dangerouslySetInnerHTML={{ __html: part.input.htmlBody }}
                    />
                  </div>
                )}
                {part.input.textBody && (
                  <div>
                    <strong>Text Body:</strong> {part.input.textBody}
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
          <ToolOutput
            className="bg-transparent p-0 px-0 border-none w-full"
            output={<div className="text-sm p-2">Email sent successfully!</div>}
            errorText={""}
          />
        ) : (
          <ToolOutput output={null} errorText={part.errorText} />
        )}
      </ToolContent>
    </Tool>
  );
};

export default SendEmailToolInterface;
