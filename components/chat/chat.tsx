"use client";
import React, { useState } from "react";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { MessageSquareIcon } from "lucide-react";
import { productivityAgent } from "@/agent";
import {
  DefaultChatTransport,
  InferAgentUIMessage,
  lastAssistantMessageIsCompleteWithApprovalResponses,
} from "ai";
import { useChat } from "@ai-sdk/react";
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  Message,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message";
import DisplayEmailToolInterface, {
  DisplayEmailTool,
} from "./tools/DisplayEmailToolInterface";
import DisplayEventToolInterface, {
  DisplayEventTool,
} from "./tools/DisplayEventToolInterface";
import { LoaderOne } from "../ui/loader";

export type AgentUIMessage = InferAgentUIMessage<typeof productivityAgent>;

const Chat = () => {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status } = useChat<AgentUIMessage>({
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
    transport: new DefaultChatTransport({ api: "/api/agent" }),
  });

  const handleSubmit = () => {
    if (input.trim()) {
      sendMessage({ text: input });
      setInput("");
    }
  };
  return (
    <div className="flex-1 max-w-[30%] w-full border-l p-5 flex flex-col">
      <div className="flex-1 flex flex-col overflow-hidden mb-4">
        <Conversation className="flex-1 w-full">
          <ConversationContent>
            {messages.length === 0 ? (
              <ConversationEmptyState
                icon={<MessageSquareIcon className="size-12" />}
                title="Start a conversation"
                description="Type a message below to begin chatting"
              />
            ) : (
              messages.map((message) => (
                <Message from={message.role} key={message.id}>
                  <MessageContent>
                    {message.parts.map((part, i) => {
                      switch (part.type) {
                        case "tool-listEmails":
                          return (
                            <DisplayEmailToolInterface
                              part={part as unknown as DisplayEmailTool}
                              key={i}
                            />
                          );

                        case "tool-getEvents":
                          return (
                            <DisplayEventToolInterface
                              part={part as unknown as DisplayEventTool}
                              key={i}
                            />
                          );
                        case "text": // we don't use any reasoning or tool calls in this example
                          return (
                            <MessageResponse key={`${message.id}-${i}`}>
                              {part.text}
                            </MessageResponse>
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
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>
      </div>

      <PromptInput
        onSubmit={handleSubmit}
        className="mt-4 w-full max-w-2xl mx-auto relative"
      >
        <PromptInputTextarea
          value={input}
          placeholder="Say something..."
          onChange={(e) => setInput(e.currentTarget.value)}
          className="pr-12"
        />
        <PromptInputSubmit
          status={status === "streaming" ? "streaming" : "ready"}
          disabled={!input.trim()}
          className="absolute bottom-1 right-1"
        />
      </PromptInput>
    </div>
  );
};

export default Chat;
