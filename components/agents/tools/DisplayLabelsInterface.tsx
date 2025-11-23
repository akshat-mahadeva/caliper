"use client";

import React from "react";
import { type ToolUIPart } from "ai";
import {
  Tool,
  ToolContent,
  ToolHeader,
  ToolOutput,
} from "@/components/ai-elements/tool";
import { GmailLabel } from "@/types/google-email.type";
import Image from "next/image";

type DisplayLabelsToolInputType = Record<string, never>;

export type DisplayLabelsTool = ToolUIPart<{
  getLabels: {
    input: DisplayLabelsToolInputType;
    output: GmailLabel[];
  };
}>;

const DisplayLabelsInterface = ({ part }: { part: DisplayLabelsTool }) => {
  const labels = part.output;
  if (!labels) return null;

  return (
    <Tool defaultOpen={true} className="w-full">
      <ToolHeader
        type={part.type}
        state={part.state}
        title={"Gmail Labels"}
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
              <div className="space-y-1">
                {labels.map((label) => (
                  <div key={label.id} className="flex items-center gap-2">
                    <span className="font-medium">{label.name}</span>
                    <span className="text-sm text-muted-foreground">
                      ({label.type})
                    </span>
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

export default DisplayLabelsInterface;
