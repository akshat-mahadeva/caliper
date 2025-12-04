import React from "react";
import { type ToolUIPart } from "ai";
import {
  Tool,
  ToolContent,
  ToolHeader,
  ToolOutput,
} from "@/components/ai-elements/tool";
import { Calendar } from "lucide-react";

type CheckAvailabilityInput = {
  startDate: string;
  endDate: string;
};

type CheckAvailabilityOutput = {
  success: boolean;
  message: string;
  data?: {
    slots?: unknown[];
    available?: boolean;
    busySlots?: unknown[];
  };
};

export type CheckAvailabilityToolPart = ToolUIPart<{
  checkAvailability: {
    input: CheckAvailabilityInput;
    output: CheckAvailabilityOutput;
  };
}>;

interface CheckAvailabilityToolInterfaceProps {
  part: CheckAvailabilityToolPart;
}

const CheckAvailabilityToolInterface = ({
  part,
}: CheckAvailabilityToolInterfaceProps) => {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toString() === "Invalid Date" ? dateStr : date.toLocaleString();
  };

  return (
    <Tool defaultOpen={true} className="w-full">
      <ToolHeader
        type={part.type}
        state={part.state}
        title="Checking Availability"
        icon={<Calendar className="w-4 h-4" />}
      />
      <ToolContent className="p-3">
        {part.output ? (
          <ToolOutput
            className="bg-transparent p-0 px-0 border-none w-full"
            output={
              <div className="text-sm space-y-2 p-3">
                {part.input && (
                  <div className="text-muted-foreground">
                    Checking: {formatDate(part.input.startDate)} to{" "}
                    {formatDate(part.input.endDate)}
                  </div>
                )}
                {part.output.success ? (
                  <div className={part.output.data?.available ? "text-green-600" : "text-orange-600"}>
                    ✓ {part.output.data?.available ? "Available" : "Busy"}
                  </div>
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

export default CheckAvailabilityToolInterface;
