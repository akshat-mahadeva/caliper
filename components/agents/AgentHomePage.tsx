"use client";
import {
  PromptInput,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuTrigger,
  PromptInputBody,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputTools,
} from "@/components/ai-elements/prompt-input";
import { useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  Message,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message";
import AgentHomeActions from "./AgentHomeActions";
import { Suggestion, Suggestions } from "../ai-elements/suggestion";
import { AgentUIMessage } from "../chat/chat";
import { useQueryClient } from "@tanstack/react-query";
import {
  DefaultChatTransport,
  lastAssistantMessageIsCompleteWithApprovalResponses,
} from "ai";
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

const suggestions = [
  "Compose an email to John about our meeting next week.",
  "Create a calendar event for a project deadline on Friday.",
  "Fetch my upcoming events for today.",
];

const InputDemo = () => {
  const [text, setText] = useState<string>("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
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
    if (text.trim()) {
      sendMessage({ text: text });
      setText("");
    }
  };
  const handleSuggestionClick = (suggestion: string) => {
    sendMessage({ text: suggestion });
  };
  return (
    <div className="max-w-4xl mx-auto relative size-full p-5 flex-1">
      <div className="flex flex-col h-full">
        <Conversation>
          <ConversationContent>
            {messages.length === 0 && (
              <AgentHomeActions onActionClick={handleSuggestionClick} />
            )}
            {messages.length > 0 &&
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

                        case "text":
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
              ))}

            {status === "submitted" && <LoaderOne />}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>

        <Suggestions>
          {suggestions.map((suggestion) => (
            <Suggestion
              key={suggestion}
              onClick={handleSuggestionClick}
              suggestion={suggestion}
            />
          ))}
        </Suggestions>

        <PromptInput
          onSubmit={handleSubmit}
          className="mt-4 rounded-2xl drop-shadow-2xl overflow-hidden border"
        >
          <PromptInputBody className="">
            <PromptInputTextarea
              onChange={(e) => setText(e.target.value)}
              ref={textareaRef}
              value={text}
            />
          </PromptInputBody>
          <PromptInputFooter className="">
            <PromptInputTools>
              <PromptInputActionMenu>
                <PromptInputActionMenuTrigger />
                <PromptInputActionMenuContent>
                  This will be the content of the action menu.
                </PromptInputActionMenuContent>
              </PromptInputActionMenu>
            </PromptInputTools>
            <PromptInputSubmit
              disabled={!text.trim() && !status}
              status={status}
            />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  );
};
export default InputDemo;
