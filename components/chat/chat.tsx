"use client";
import React, { useState } from "react";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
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
} from "../agents/tools/DisplayEmailToolInterface";
import DisplayEventToolInterface, {
  DisplayEventTool,
} from "../agents/tools/DisplayEventToolInterface";
import { LoaderOne } from "../ui/loader";
import SendEmailToolInterface, {
  DisplaySendEmailTool,
} from "../agents/tools/SendEmailToolInterface";
import AddEventToolInterface, {
  DisplayCreateEventTool,
} from "../agents/tools/AddEventToolInterface";
import DisplaySingleEventInterface, {
  DisplaySingleEventTool,
} from "../agents/tools/DisplaySingleEventInterface";
import DisplayUpdatedEventInterface, {
  DisplayUpdatedEventTool,
} from "../agents/tools/DisplayUpdatedEventInterface";
import DisplayFreeBusyInterface, {
  DisplayFreeBusyTool,
} from "../agents/tools/DisplayFreeBusyInterface";
import DisplaySingleEmailInterface, {
  DisplaySingleEmailTool,
} from "../agents/tools/DisplaySingleEmailInterface";
import DisplayLabelsInterface, {
  DisplayLabelsTool,
} from "../agents/tools/DisplayLabelsInterface";
import { useQueryClient } from "@tanstack/react-query";

export type AgentUIMessage = InferAgentUIMessage<typeof productivityAgent>;

const Chat = () => {
  const [input, setInput] = useState("");

  const queryClient = useQueryClient();

  const { messages, sendMessage, status, addToolApprovalResponse } =
    useChat<AgentUIMessage>({
      sendAutomaticallyWhen:
        lastAssistantMessageIsCompleteWithApprovalResponses,
      transport: new DefaultChatTransport({ api: "/api/agent" }),

      onFinish: async (event) => {
        const toolNames = event.message.parts
          .filter((part) => part.type.startsWith("tool-"))
          .map((part) => part.type.replace("tool-", ""));

        const hasCalendarChanges = toolNames.some((name) =>
          ["createEvent", "updateEvent", "deleteEvent"].includes(name)
        );

        const hasEmailChanges = toolNames.some((name) =>
          ["sendEmail", "modifyMessageLabels", "markAsRead"].includes(name)
        );

        if (hasCalendarChanges) {
          await queryClient.invalidateQueries({
            queryKey: ["calendar-events"],
          });
        }

        if (hasEmailChanges) {
          await queryClient.invalidateQueries({ queryKey: ["emails"] });
        }
      },
    });

  const handleSubmit = () => {
    if (input.trim()) {
      sendMessage({ text: input });
      setInput("");
    }
  };
  return (
    <div className="flex-1 w-full dark:border bg-card rounded-lg m-5 p-5 flex flex-col">
      <div className="flex-1 flex flex-col overflow-hidden mb-4">
        <Conversation className="flex-1 max-w-2xl mx-auto w-full flex flex-col">
          <ConversationContent className="flex-1 w-full flex flex-col ">
            {messages.length === 0 ? (
              <ConversationEmptyState
                title="Hi There!"
                description="Type a message below to begin chatting"
                className=" my-auto"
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

                        case "tool-searchEmails":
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

                        case "tool-getAllEvents":
                          return (
                            <DisplayEventToolInterface
                              part={part as unknown as DisplayEventTool}
                              key={i}
                            />
                          );

                        case "tool-listEventsFiltered":
                          return (
                            <DisplayEventToolInterface
                              part={part as unknown as DisplayEventTool}
                              key={i}
                            />
                          );

                        case "tool-sendEmail":
                          return (
                            <SendEmailToolInterface
                              part={part as unknown as DisplaySendEmailTool}
                              addToolApprovalResponse={addToolApprovalResponse}
                              key={i}
                            />
                          );
                        case "tool-createEvent":
                          return (
                            <AddEventToolInterface
                              part={part as unknown as DisplayCreateEventTool}
                              addToolApprovalResponse={addToolApprovalResponse}
                              key={i}
                            />
                          );

                        case "tool-getEventById":
                          return (
                            <DisplaySingleEventInterface
                              part={part as unknown as DisplaySingleEventTool}
                              key={i}
                            />
                          );

                        case "tool-updateEvent":
                          return (
                            <DisplayUpdatedEventInterface
                              part={part as unknown as DisplayUpdatedEventTool}
                              key={i}
                            />
                          );

                        case "tool-freeBusy":
                          return (
                            <DisplayFreeBusyInterface
                              part={part as unknown as DisplayFreeBusyTool}
                              key={i}
                            />
                          );

                        case "tool-getEmailById":
                          return (
                            <DisplaySingleEmailInterface
                              part={part as unknown as DisplaySingleEmailTool}
                              key={i}
                            />
                          );

                        case "tool-getLabels":
                          return (
                            <DisplayLabelsInterface
                              part={part as unknown as DisplayLabelsTool}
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
        className=" w-full  max-w-2xl mx-auto   relative border-none "
      >
        <PromptInputTextarea
          value={input}
          placeholder="Say something..."
          onChange={(e) => setInput(e.currentTarget.value)}
          className="pr-12 h-24 "
        />
        <PromptInputSubmit
          status={status === "streaming" ? "streaming" : "ready"}
          disabled={!input.trim()}
          className="absolute bottom-2 right-2"
        />
      </PromptInput>
    </div>
  );
};

export default Chat;
