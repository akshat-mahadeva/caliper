"use client";

import React from "react";
import EventsSection from "@/components/events/EventsSection";
import EmailsSection from "@/components/emails/EmailsSection";
import Chat from "@/components/chat/chat";

export default function DashboardPage() {
  return (
    <div className="w-full flex-1 flex overflow-hidden">
      <div className="flex-1 max-w-4xl w-full mx-auto p-5 flex flex-col gap-5 overflow-y-auto">
        <EventsSection />
        <EmailsSection />
      </div>

      <Chat />
    </div>
  );
}
