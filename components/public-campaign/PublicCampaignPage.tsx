"use client";

import { useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { PublicCampaignData } from "@/types/public.types";
import { v4 as uuidv4 } from "uuid";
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

interface PublicCampaignPageProps {
  campaign: PublicCampaignData;
}

export function PublicCampaignPage({ campaign }: PublicCampaignPageProps) {
  const [input, setInput] = useState("");

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Detect visitor's timezone on mount
  const leadTimezone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch (error) {
      console.error("Failed to detect timezone:", error);
      return null;
    }
  }, []);

  // Initialize session ID
  const sessionId = useMemo(() => {
    if (typeof window === "undefined") return "";

    let sid = localStorage.getItem(`session-${campaign.publicId}`);
    if (!sid) {
      sid = uuidv4();
      localStorage.setItem(`session-${campaign.publicId}`, sid);
    }
    return sid;
  }, [campaign.publicId]);

  const { messages, sendMessage, status, addToolApprovalResponse } = useChat({
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
    transport: new DefaultChatTransport({
      api: "/api/session-agent",
      headers: {
        "Content-Type": "application/json",
      },
      body: {
        publicId: campaign.publicId,
        sessionId,
        leadTimezone, // Pass detected timezone to API
      },
    }),
  });

  const handleSubmit = () => {
    if (input.trim() && sessionId) {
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
                <div className="max-w-2xl mx-auto space-y-6 text-center">
                  {/* Logo */}
                  {campaign.logoUrl && (
                    <div className="flex justify-center">
                      <Image
                        src={campaign.logoUrl}
                        alt={campaign.name}
                        width={120}
                        height={80}
                        className="h-20 w-auto object-contain"
                      />
                    </div>
                  )}

                  {/* Campaign Title */}
                  <div>
                    <h1 className="text-3xl font-bold mb-2">{campaign.name}</h1>
                    <p className="text-sm text-muted-foreground">
                      {campaign.campaignType.replace("_", " ")} Campaign
                    </p>
                  </div>

                  {/* Greeting */}
                  <div className="bg-muted/50 rounded-lg p-6">
                    <p className="text-base">
                      {campaign.customGreeting ||
                        "👋 Hi! I'm here to help you learn more about our products and schedule a meeting."}
                    </p>
                  </div>

                  {/* Product Details */}
                  {campaign.productDetails && (
                    <div className="text-left bg-background rounded-lg border p-4">
                      <h2 className="text-sm font-semibold mb-2">About Us</h2>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {campaign.productDetails}
                      </p>
                    </div>
                  )}

                  {/* Product Link */}
                  {campaign.productLink && (
                    <a
                      href={campaign.productLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center text-sm text-primary hover:underline font-medium"
                    >
                      Learn more about our product →
                    </a>
                  )}

                  {/* Start Prompt */}
                  <p className="text-sm text-muted-foreground pt-4">
                    Type a message below to get started 💬
                  </p>
                </div>
              </ConversationEmptyState>
            ) : (
              messages.map((message) => (
                <Message from={message.role} key={message.id}>
                  <MessageContent>
                    {message.parts.map((part, idx) => {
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
