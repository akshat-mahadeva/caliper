"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, UIMessage } from "ai";
import { PublicCampaignData } from "@/types/public.types";
import { v4 as uuidv4 } from "uuid";
import { getSessionId, setSessionId } from "@/lib/cookies";
import { detectDeviceType } from "@/lib/device-detection";
import { Button } from "@/components/ui/button";
import { MessageSquarePlus } from "lucide-react";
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
import { toast } from "sonner";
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
  initialMessages?: UIMessage[];
}

export function PublicCampaignPage({
  campaign,
  initialMessages = [],
}: PublicCampaignPageProps) {
  const [input, setInput] = useState("");
  const [sessionId, setSessionIdState] = useState<string>("");
  const [isReady, setIsReady] = useState(false);
  const [loadedSessionId, setLoadedSessionId] = useState<string | null>(null);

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

  // Initialize session ID from cookie (client-side only, works in incognito mode)
  useEffect(() => {
    // Client-side only - never runs during SSR
    if (typeof window === "undefined") {
      // During SSR, set a temporary sessionId to prevent errors
      setSessionIdState("");
      return;
    }

    try {
      // Get or create sessionId from cookie
      let sid = getSessionId(campaign.publicId);
      if (!sid) {
        // New visitor - create sessionId and store in cookie
        sid = uuidv4();
        setSessionId(campaign.publicId, sid);
      }

      setSessionIdState(sid);
      setIsReady(true);
    } catch (error) {
      console.error("Error initializing session:", error);
      // Fallback: create a new sessionId even if cookie read fails
      const sid = uuidv4();
      setSessionId(campaign.publicId, sid);
      setSessionIdState(sid);
      setIsReady(true);
    }
  }, [campaign.publicId]);

  // Handle new chat - generate new sessionId and reset
  const handleNewChat = () => {
    if (typeof window === "undefined") return;

    // Clear current messages first
    setMessages([]);

    // Generate new sessionId
    const newSessionId = uuidv4();

    // Update cookie with new sessionId
    setSessionId(campaign.publicId, newSessionId);

    // Reset state
    setSessionIdState(newSessionId);
    setLoadedSessionId(null); // Clear loaded session reference
    setIsReady(false);

    // Re-initialize useChat with new sessionId
    // This will trigger useEffect to set isReady back to true
    setTimeout(() => {
      setIsReady(true);
    }, 0);
  };

  // Only initialize useChat when ready and sessionId exists
  // Messages will be loaded server-side when user sends first message after refresh
  // The server loads previous messages and includes them in the response
  const {
    messages,
    sendMessage,
    status,
    addToolApprovalResponse,
    setMessages,
  } = useChat({
    id: isReady && sessionId ? sessionId : undefined,
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
    transport: new DefaultChatTransport({
      api: "/api/session-agent",
      headers: {
        "Content-Type": "application/json",
      },
      body: () => ({
        // Use function to get latest values at request time
        publicId: campaign.publicId,
        sessionId: sessionId || "",
        leadTimezone: leadTimezone || null,
        deviceType: deviceType || null,
      }),
    }),
    onError: (error) => {
      console.error("Chat error:", error);

      // Check if it's a token limit error
      if (error.message?.includes("token_limit") || error.message?.includes("too large")) {
        toast.error("Conversation too long", {
          description: "The conversation has become too long. Please start a new chat to continue.",
          duration: 5000,
        });

        // Add error message to chat
        const errorMessage: UIMessage = {
          id: `error-${Date.now()}`,
          role: "assistant",
          parts: [
            {
              type: "text",
              text: "I apologize, but our conversation has become too long for me to process. Please click 'New Chat' to start a fresh conversation.",
            },
          ],
        };
        setMessages((prev) => [...prev, errorMessage]);
      } else {
        toast.error("Error", {
          description: "An error occurred. Please try again.",
          duration: 3000,
        });
      }
    },
  });

  // Update loadedSessionId when initialMessages are loaded for a sessionId
  useEffect(() => {
    if (sessionId && initialMessages.length > 0 && loadedSessionId !== sessionId) {
      setLoadedSessionId(sessionId);
    }
  }, [sessionId, initialMessages.length, loadedSessionId]);

  // Set initial messages only if sessionId matches the one used to load them
  useEffect(() => {
    if (
      isReady &&
      sessionId &&
      initialMessages.length > 0 &&
      loadedSessionId === sessionId &&
      messages.length === 0
    ) {
      setMessages(initialMessages);
    }
  }, [isReady, sessionId, initialMessages, messages.length, setMessages, loadedSessionId]);

  const handleSubmit = () => {
    if (input.trim() && isReady && sessionId) {
      sendMessage({ text: input });
      setInput("");
    }
  };

  return (
    <div className="flex h-dvh">
      {/* Main Chat Interface - Full Width */}
      <div className="flex-1 flex flex-col gap-5 overflow-hidden p-5">
        <Conversation className="flex-1 gap-5 pt-5 max-w-4xl mx-auto w-full flex flex-col">
          {/* New Chat Button - Show when there are messages */}
          {messages.length > 0 && (
            <div className="flex justify-end mb-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleNewChat}
                className="gap-2"
              >
                <MessageSquarePlus className="w-4 h-4" />
                New Chat
              </Button>
            </div>
          )}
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
