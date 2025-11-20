import React from "react";
import { type ToolUIPart } from "ai";
import {
  Tool,
  ToolContent,
  ToolHeader,
  ToolOutput,
} from "@/components/ai-elements/tool";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";

type ShareProductInfoInput = {
  query: string;
};

type ShareProductInfoOutput = {
  success: boolean;
  message: string;
  data?: {
    productDetails: string;
    productLink?: string | null;
    query: string;
  };
};

export type ShareProductInfoToolPart = ToolUIPart<{
  shareProductInfo: {
    input: ShareProductInfoInput;
    output: ShareProductInfoOutput;
  };
}>;

interface ShareProductInfoToolInterfaceProps {
  part: ShareProductInfoToolPart;
}

const ShareProductInfoToolInterface = ({
  part,
}: ShareProductInfoToolInterfaceProps) => {
  return (
    <Tool defaultOpen={true} className="w-full">
      <ToolHeader
        type={part.type}
        state={part.state}
        title="Product Information"
        icon={<Info className="w-4 h-4" />}
      />
      <ToolContent className="p-3">
        {part.output ? (
          <ToolOutput
            className="bg-transparent p-0 px-0 border-none w-full"
            output={
              <div className="text-sm space-y-2 p-3">
                <div className="bg-muted p-3 rounded-md whitespace-pre-wrap">
                  {part.output.data?.productDetails}
                </div>
                {part.output.data?.productLink && (
                  <Button size="sm" asChild>
                    <a
                      href={part.output.data.productLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Learn More
                    </a>
                  </Button>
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

export default ShareProductInfoToolInterface;
