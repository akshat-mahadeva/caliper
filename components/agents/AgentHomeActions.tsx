import React from "react";
import { ConversationEmptyState } from "../ai-elements/conversation";

import EmailInfo from "./demo/EmailInfo";
import EventsInfo from "./demo/EventsInfo";
import { useUser } from "@/hooks/use-user";

const AgentHomeActions = () => {
  const { user } = useUser();
  return (
    <ConversationEmptyState className="w-full text-left flex-1 size-full flex flex-col">
      <div className="w-full flex flex-col gap-5">
        <h1 className="w-full text-3xl">
          Hello{" "}
          <span className=" font-semibold text-primary">{user?.name}</span>
        </h1>

        <div className="grid grid-cols-2 gap-5 w-full mt-10">
          <EventsInfo />
          <EmailInfo />
        </div>
      </div>
    </ConversationEmptyState>
  );
};

export default AgentHomeActions;
