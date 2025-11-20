// app/components/elevenlabs-widget.tsx
"use client";

import { useEffect, useRef } from "react";

interface ElevenLabsWidgetProps {
  agentId: string;
  userId?: string;
  authToken?: string;
}

export function ElevenLabsWidget({
  agentId,
  authToken,
}: ElevenLabsWidgetProps) {
  const widgetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load the ElevenLabs widget script
    const script = document.createElement("script");
    script.src = "https://unpkg.com/@elevenlabs/convai-widget-embed";
    script.async = true;
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, []);

  useEffect(() => {
    if (widgetRef.current && authToken) {
      // Set dynamic variables for the widget
      const widget = widgetRef.current.querySelector("elevenlabs-convai");
      if (widget) {
        widget.setAttribute("data-auth-token", authToken);
      }
    }
  }, [authToken]);

  return (
    <div ref={widgetRef}>
      {/* eslint-disable-next-line @typescript-eslint/ban-ts-comment */}
      {/*  @ts-expect-error    */}
      <elevenlabs-convai agent-id={agentId} data-auth-token={authToken} />
    </div>
  );
}
