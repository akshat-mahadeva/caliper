"use client";

import React from "react";
import { type ToolUIPart } from "ai";
import {
  Tool,
  ToolContent,
  ToolHeader,
  ToolOutput,
} from "@/components/ai-elements/tool";
import { GmailMessage } from "@/types/google-email.type";
import Image from "next/image";

type DisplaySingleEmailToolInputType = {
  messageId: string;
  format?: "full" | "metadata" | "minimal";
};

export type DisplaySingleEmailTool = ToolUIPart<{
  getEmailById: {
    input: DisplaySingleEmailToolInputType;
    output: GmailMessage;
  };
}>;

const DisplaySingleEmailInterface = ({
  part,
}: {
  part: DisplaySingleEmailTool;
}) => {
  const email = part.output;
  if (!email) return null;

  const subject =
    email.payload?.headers?.find((h) => h.name === "Subject")?.value ||
    "No subject";
  const from =
    email.payload?.headers?.find((h) => h.name === "From")?.value || "Unknown";

  return (
    <Tool defaultOpen={true} className="w-full">
      <ToolHeader
        type={part.type}
        state={part.state}
        title={"Email Details"}
        icon={
          <Image
            src="/logos/gmail-icon.svg"
            width={20}
            height={20}
            alt="Email"
          />
        }
      />
      <ToolContent className="p-3">
        {part.output ? (
          <ToolOutput
            className="bg-transparent p-0 px-0 border-none w-full"
            output={
              <div className="space-y-2">
                <div>
                  <strong>Subject:</strong> {subject}
                </div>
                <div>
                  <strong>From:</strong> {from}
                </div>
                <div>
                  <strong>Snippet:</strong> {email.snippet}
                </div>
                {email.payload?.body?.data && (
                  <div>
                    <strong>Body:</strong> {atob(email.payload.body.data)}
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

export default DisplaySingleEmailInterface;
