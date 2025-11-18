"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { useConversation } from "@elevenlabs/react";
import { Button } from "@/components/ui/button";

// Define proper types for tool parameters
interface ToolParams {
  [key: string]: unknown;
}

// Update the message structure to match actual ElevenLabs format
interface ConversationMessage {
  message: string;
  source: "user" | "agent" | "ai"; // Added 'ai' as it appears in your logs
}

interface ChatMessage {
  id: string;
  speaker: string;
  text: string;
}

export default function ConversationAgent() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const listRef = useRef<HTMLDivElement | null>(null);
  const messageIdCounter = useRef(0);

  // Generate unique IDs without using Date.now() during render
  const generateMessageId = useCallback(() => {
    messageIdCounter.current += 1;
    return `msg_${messageIdCounter.current}_${Date.now()}`;
  }, []);

  const pushMessage = useCallback((m: ChatMessage) => {
    setMessages((s) => [...s, m]);
  }, []);

  const pushSystemMessage = useCallback(
    (text: string) => {
      pushMessage({
        id: generateMessageId(),
        speaker: "system",
        text,
      });
    },
    [pushMessage, generateMessageId]
  );

  const conversation = useConversation({
    onConnect: () => {
      console.log("Connected");
      pushSystemMessage("Connected to agent");
    },
    onDisconnect: () => {
      console.log("Disconnected");
      pushSystemMessage("Disconnected");
    },
    onMessage: (message: ConversationMessage) => {
      console.log("Raw message:", message);

      // Handle the message structure - check for both 'agent' and 'ai' sources
      const text = message.message || "";
      const speaker = message.source === "user" ? "user" : "agent";

      pushMessage({
        id: generateMessageId(),
        speaker,
        text,
      });
    },
    onError: (err) => {
      console.error("Conversation error:", err);
      pushSystemMessage(`Error: ${String(err)}`);
    },
    onStatusChange: (status) => {
      console.log("Status changed:", status);
    },
    onUnhandledClientToolCall: (toolCall) => {
      console.error("Unhandled client tool call:", toolCall);
      pushSystemMessage(`Unhandled tool call: ${toolCall}`);
    },
    clientTools: {
      // Fixed client tools with proper error handling
      bookMeetings: async (params: ToolParams) => {
        console.log("client tool bookMeetings params:", params);
        try {
          // Generate start and end times dynamically
          const start = params.start; // current time
          const end = params.end;

          const payload = {
            ...params,
            start: start,
            end: end,
          };

          const res = await fetch("/api/tools/book_meeting", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

          if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
          }

          const result = await res.json();
          console.log("bookMeetings result:", result);
          return result;
        } catch (error) {
          console.error("bookMeetings error:", error);
          return { error: String(error) };
        }
      },

      fetchEmails: async (params: ToolParams) => {
        console.log("client tool fetchEmails params:", params);
        try {
          const res = await fetch("/api/tools/fetch_emails", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              maxResults: (params?.maxResults as number) ?? 5,
            }),
          });

          if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
          }

          const result = await res.json();
          console.log("fetchEmails result:", result);
          return result;
        } catch (error) {
          console.error("fetchEmails error:", error);
          return { error: String(error) };
        }
      },
    },
  });

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages]);

  const [micAllowed, setMicAllowed] = useState(false);

  useEffect(() => {
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then(() => setMicAllowed(true))
      .catch((error) => {
        console.error("Mic permission denied:", error);
        setMicAllowed(false);
      });
  }, []);

  const start = useCallback(async () => {
    try {
      const res = await fetch("/api/get-signed-url", { method: "POST" });
      const data = await res.json();

      if (!data?.signedUrl) {
        console.error("No signed URL returned", data);
        pushSystemMessage("Failed to get signed URL");
        return;
      }

      console.log("Starting session with signed URL");
      await conversation.startSession({
        signedUrl: data.signedUrl,
        connectionType: "websocket", // Explicitly set connection type
      });
    } catch (error) {
      console.error("Failed to start conversation:", error);
      pushSystemMessage(`Failed to start: ${String(error)}`);
    }
  }, [conversation, pushSystemMessage]);

  const stop = useCallback(async () => {
    try {
      await conversation.endSession();
    } catch (error) {
      console.error("Failed to stop conversation:", error);
    }
  }, [conversation]);

  return (
    <div className="flex flex-col h-screen max-w-2xl mx-auto p-4">
      <div className="flex-1 overflow-hidden">
        <div
          ref={listRef}
          className="h-full overflow-y-auto space-y-2 p-4 border rounded-lg "
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`p-3 rounded-lg max-w-xs ${
                msg.speaker === "user"
                  ? "bg-primary text-primary-foreground ml-auto"
                  : msg.speaker === "agent"
                  ? "bg-secondary text-secondary-foreground border"
                  : "bg-muted text-sm text-center mx-auto"
              }`}
            >
              <div className="text-xs opacity-70 mb-1 capitalize">
                {msg.speaker}
              </div>
              <div>{msg.text}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <Button
          onClick={start}
          disabled={!micAllowed || conversation.status === "connected"}
          className="flex-1"
        >
          {conversation.status === "connected"
            ? "Connected"
            : "Start Conversation"}
        </Button>
        <Button
          onClick={stop}
          disabled={conversation.status !== "connected"}
          variant="outline"
          className="flex-1"
        >
          End Conversation
        </Button>
      </div>

      <div className="mt-2 text-sm text-center text-gray-600">
        Status: {conversation.status} |
        {conversation.isSpeaking ? " Agent is speaking" : " Agent is listening"}
        {!micAllowed && " | Microphone access required"}
      </div>
    </div>
  );
}
