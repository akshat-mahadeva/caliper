"use client";

import { useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { PublicCampaignData } from "@/types/public.types";
import { v4 as uuidv4 } from "uuid";
import { detectDeviceType } from "@/lib/device-detection";
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputSubmit,
  PromptInputBody,
  PromptInputFooter,
  PromptInputTools,
} from "@/components/ai-elements/prompt-input";
import { LoaderOne } from "@/components/ui/loader";
import { lastAssistantMessageIsCompleteWithApprovalResponses } from "ai";
import CheckAvailabilityToolInterface, {
  CheckAvailabilityToolPart,
} from "./tools/CheckAvailabilityToolInterface";
import BookMeetingToolInterface, {
  BookMeetingToolPart,
} from "./tools/BookMeetingToolInterface";
import CaptureLeadToolInterface, {
  CaptureLeadToolPart,
} from "./tools/CaptureLeadToolInterface";
import ShareProductInfoToolInterface, {
  ShareProductInfoToolPart,
} from "./tools/ShareProductInfoToolInterface";
import SendFollowUpEmailToolInterface, {
  SendFollowUpEmailToolPart,
} from "./tools/SendFollowUpEmailToolInterface";
import RescheduleMeetingToolInterface, {
  RescheduleMeetingToolPart,
} from "./tools/RescheduleMeetingToolInterface";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

interface PublicCampaignPageProps {
  campaign: PublicCampaignData;
}

export function PublicCampaignPage({
  campaign,
}: PublicCampaignPageProps) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Generate sessionId once on mount (simple UUID, no persistence)
  const sessionId = useMemo(() => uuidv4(), []);

  // Detect visitor's timezone on mount
  const leadTimezone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch (error) {
      console.error("Failed to detect timezone:", error);
      return null;
    }
  }, []);

  // Detect device type on mount
  const deviceType = useMemo(() => {
    if (typeof window === "undefined") return null;
    try {
      return detectDeviceType();
    } catch (error) {
      console.error("Failed to detect device type:", error);
      return null;
    }
  }, []);

  // Simple useChat setup like AgentHomePage
  const {
    messages,
    sendMessage,
    status,
    addToolApprovalResponse,
  } = useChat({
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
    transport: new DefaultChatTransport({
      api: "/api/session-agent",
      headers: {
        "Content-Type": "application/json",
      },
      body: () => ({
        publicId: campaign.publicId,
        sessionId: sessionId,
        leadTimezone: leadTimezone || null,
        deviceType: deviceType || null,
        messages: messages.slice(-6),
      }),
    }),
  });

  const handleSubmit = () => {
    if (input.trim()) {
      sendMessage({ text: input });
      setInput("");
    }
  };

  return (
    <div className="flex h-dvh">
      {/* Main Chat Interface - Full Width */}
      <div className="flex-1 flex flex-col gap-5 overflow-hidden p-5">
        <Conversation className="flex-1 gap-5 pt-5 max-w-4xl mx-auto w-full flex flex-col">
          <ConversationContent className="flex-1 w-full flex flex-col ">
            {messages.length === 0 ? (
              <ConversationEmptyState>
                <div className="max-w-4xl w-full mx-auto space-y-6 text-center">
                  {/* Logo */}
                  {campaign.logoUrl && (
                    <div className="flex justify-center">
                      <Image
                        src={campaign.logoUrl}
                        alt={campaign.name}
                        width={120}
                        height={80}
                        className="h-20 w-auto object-cover rounded-2xl"
                      />
                    </div>
                  )}

                  {/* Campaign Title */}
                  <div>
                    <h1 className="text-3xl font-bold mb-2">{campaign.name}</h1>

                    <p className="text-base">
                      {campaign.customGreeting ||
                        "👋 Hi! I'm here to help you learn more about our products and schedule a meeting."}
                    </p>
                  </div>

                  {/* Product Details */}
                  {campaign.productDetails && (
                    <div className=" bg-background rounded-lg border p-4 text-center">
                      <h2 className="text-sm font-semibold mb-2">About Us</h2>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {campaign.productDetails}
                      </p>

                      {/* Product Link */}
                      {campaign.productLink && (
                        <a
                          href={campaign.productLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex mt-5 items-center text-sm text-primary hover:underline font-medium"
                        >
                          Learn more <ArrowRight className="w-4 h-4 ml-1" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </ConversationEmptyState>
            ) : (
              messages.map((message) => (
                <Message from={message.role} key={message.id}>
                  <MessageContent>
                    {message.parts.map((part, idx) => {
                      // Debug logging to see what parts are in messages
                      if (process.env.NODE_ENV === "development") {
                        const toolPart = part as { state?: string; input?: unknown; output?: unknown; approval?: { id: string } };
                        console.log("Rendering part:", {
                          type: part.type,
                          state: toolPart.state,
                          hasInput: !!toolPart.input,
                          hasOutput: !!toolPart.output,
                          hasApproval: !!toolPart.approval,
                          part,
                        });
                      }

                      switch (part.type) {
                        case "text":
                          return (
                            <div key={idx} className="whitespace-pre-wrap">
                              {part.text}
                            </div>
                          );

                        case "tool-checkAvailability":
                          return (
                            <CheckAvailabilityToolInterface
                              key={idx}
                              part={part as CheckAvailabilityToolPart}
                            />
                          );

                        case "tool-bookMeeting":
                          return (
                            <BookMeetingToolInterface
                              key={idx}
                              part={part as BookMeetingToolPart}
                              addToolApprovalResponse={addToolApprovalResponse}
                            />
                          );

                        case "tool-captureLead":
                          return (
                            <CaptureLeadToolInterface
                              key={idx}
                              part={part as CaptureLeadToolPart}
                            />
                          );

                        case "tool-shareProductInfo":
                          return (
                            <ShareProductInfoToolInterface
                              key={idx}
                              part={part as ShareProductInfoToolPart}
                            />
                          );

                        case "tool-sendFollowUpEmail":
                          return (
                            <SendFollowUpEmailToolInterface
                              key={idx}
                              part={part as SendFollowUpEmailToolPart}
                              addToolApprovalResponse={addToolApprovalResponse}
                            />
                          );

                        case "tool-rescheduleMeeting":
                          return (
                            <RescheduleMeetingToolInterface
                              key={idx}
                              part={part as RescheduleMeetingToolPart}
                              addToolApprovalResponse={addToolApprovalResponse}
                            />
                          );

                        default:
                          // Fallback for unknown tool parts - render basic info
                          if (part.type?.startsWith("tool-")) {
                            const toolPart = part as { state?: string; input?: unknown; output?: unknown };
                            return (
                              <div
                                key={idx}
                                className="p-3 bg-muted rounded-md text-sm"
                              >
                                <p className="font-semibold">
                                  Unknown Tool: {part.type}
                                </p>
                                <p className="text-muted-foreground text-xs mt-1">
                                  State: {toolPart.state || "unknown"}
                                </p>
                                {toolPart.input !== undefined && toolPart.input !== null && (
                                  <pre className="mt-2 text-xs overflow-auto">
                                    {String(JSON.stringify(toolPart.input, null, 2))}
                                  </pre>
                                )}
                                {toolPart.output !== undefined && toolPart.output !== null && (
                                  <pre className="mt-2 text-xs overflow-auto">
                                    {String(JSON.stringify(toolPart.output, null, 2))}
                                  </pre>
                                )}
                              </div>
                            );
                          }
                          return null;
                      }
                    })}
                  </MessageContent>
                </Message>
              ))
            )}

            {status === "submitted" && <LoaderOne />}
            <ConversationScrollButton />
          </ConversationContent>

          <div>
            <PromptInput
              onSubmit={handleSubmit}
              className="mt-4 rounded-2xl overflow-hidden border"
            >
              <PromptInputBody className="">
                <PromptInputTextarea
                  onChange={(e) => setInput(e.target.value)}
                  ref={textareaRef}
                  value={input}
                />
              </PromptInputBody>
              <PromptInputFooter className="">
                <PromptInputTools />
                <PromptInputSubmit
                  disabled={!input.trim() && !status}
                  status={status}
                />
              </PromptInputFooter>
            </PromptInput>
          </div>
        </Conversation>
      </div>
    </div>
  );
}
