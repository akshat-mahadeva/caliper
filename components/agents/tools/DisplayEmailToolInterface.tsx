"use client";

import { type ToolUIPart } from "ai";
import {
  Tool,
  ToolContent,
  ToolHeader,
  //   ToolInput,
  ToolOutput,
} from "@/components/ai-elements/tool";
import { GmailMessage } from "@/types/google-email.type";
import EmailList from "@/components/emails/EmailList";
import Image from "next/image";

type DisplayEmailToolInputType = {
  q?: string;
  labelIds?: string[];
  pageToken?: string;
  maxResults?: number;
};

type DisplaySearchEmailsInputType = {
  q?: string;
  maxResults?: number;
};

export type DisplayEmailTool = ToolUIPart<{
  listEmails: {
    input: DisplayEmailToolInputType;
    output: GmailMessage[];
  };
  searchEmails: {
    input: DisplaySearchEmailsInputType;
    output: GmailMessage[];
  };
}>;

const DisplayEmailToolInterface = ({ part }: { part: DisplayEmailTool }) => {
  return (
    <Tool defaultOpen={true} className=" w-full">
      <ToolHeader
        type={part.type}
        state={part.state}
        title={"Emails"}
        icon={
          <Image
            src="/logos/gmail-icon.svg"
            width={20}
            height={20}
            alt="Email"
          />
        }
      />
      <ToolContent className=" p-3">
        {/* <ToolInput input={part.input} /> */}
        {part.output ? (
          <ToolOutput
            className=" bg-transparent p-0 px-0 border-none w-full"
            output={
              <>
                <EmailList
                  emails={part.output}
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

export default DisplayEmailToolInterface;
