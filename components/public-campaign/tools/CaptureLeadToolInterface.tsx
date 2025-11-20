import React from "react";
import { type ToolUIPart } from "ai";
import {
  Tool,
  ToolContent,
  ToolHeader,
  ToolOutput,
} from "@/components/ai-elements/tool";
import { UserPlus } from "lucide-react";

type CaptureLeadInput = {
  name?: string;
  email?: string;
  phone?: string;
};

type CaptureLeadOutput = {
  success: boolean;
  message: string;
  data?: {
    leadId: string;
  };
};

export type CaptureLeadToolPart = ToolUIPart<{
  captureLead: {
    input: CaptureLeadInput;
    output: CaptureLeadOutput;
  };
}>;

interface CaptureLeadToolInterfaceProps {
  part: CaptureLeadToolPart;
}

const CaptureLeadToolInterface = ({ part }: CaptureLeadToolInterfaceProps) => {
  return (
    <Tool defaultOpen={true} className="w-full">
      <ToolHeader
        type={part.type}
        state={part.state}
        title="Saving Contact Information"
        icon={<UserPlus className="w-4 h-4" />}
      />
      <ToolContent className="p-3">
        {part.output ? (
          <ToolOutput
            className="bg-transparent p-0 px-0 border-none w-full"
            output={
              <div className="text-sm space-y-1 p-3">
                {part.output.success ? (
                  <>
                    <div className="text-primary">
                      ✓ Contact information saved
                    </div>
                    {part.input && (
                      <div className="text-muted-foreground">
                        {part.input.name && <div>Name: {part.input.name}</div>}
                        {part.input.email && (
                          <div>Email: {part.input.email}</div>
                        )}
                        {part.input.phone && (
                          <div>Phone: {part.input.phone}</div>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-destructive">{part.output.message}</div>
                )}
              </div>
            }
            errorText=""
          />
        ) : (
          <ToolOutput output={null} errorText={part.errorText} />
        )}
      </ToolContent>
    </Tool>
  );
};

export default CaptureLeadToolInterface;
