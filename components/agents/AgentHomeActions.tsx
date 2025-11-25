import React from "react";
import { ConversationEmptyState } from "../ai-elements/conversation";

import EmailInfo from "./demo/EmailInfo";
import EventsInfo from "./demo/EventsInfo";
import CampaignQuickAction from "./demo/CampaignQuickAction";
import { useUser } from "@/hooks/use-user";

const AgentHomeActions = ({
  onActionClick,
}: {
  onActionClick: (action: string) => void;
}) => {
  const { user } = useUser();
  return (
    <ConversationEmptyState className="w-full text-left flex-1 size-full flex flex-col">
      <div className="w-full flex flex-col gap-5">
        <div>
          <h1 className="w-full text-3xl mb-2">
            Hello{" "}
            <span className=" font-semibold text-primary">{user?.name}</span>
          </h1>

          <p className="text-muted-foreground">
            Your Productivity Agent is live and ready to help you!
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full md:mt-10">
          <div className="md:col-span-2">
            <CampaignQuickAction />
          </div>
          <EventsInfo onActionClick={onActionClick} />
          <EmailInfo onActionClick={onActionClick} />
        </div>
      </div>
    </ConversationEmptyState>
  );
};

export default AgentHomeActions;
