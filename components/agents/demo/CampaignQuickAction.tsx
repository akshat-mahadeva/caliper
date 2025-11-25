"use client";

import React from "react";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Megaphone } from "lucide-react";
import CreateCampaignForm from "@/components/campaign/CreateCampaignForm";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const CampaignQuickAction = () => {
  return (
    <Card className="border-primary/30 border bg-linear-to-br from-card via-primary/10 to-card hover:shadow-lg transition-all duration-300 p-0">
      <CardHeader className="flex flex-row items-center justify-between p-4">
        <div className="flex items-center gap-4">
          <Avatar>
            <AvatarFallback className=" bg-primary text-primary-foreground">
              <Megaphone className="w-5 h-5" />
            </AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="text-lg font-semibold">Campaigns</CardTitle>
            <CardDescription className="hidden lg:block">
              Create targeted campaigns to book meetings, get sign-ups, run
              promotions, or drive conversions. Your productivity agent can help
              you set up and manage campaigns efficiently.
            </CardDescription>
          </div>
        </div>
        <div className="flex gap-2">
          <CreateCampaignForm>
            <Button variant="default" size="sm" className="gap-1.5 text-xs">
              <Megaphone className="w-4 h-4" />
              Create Campaign
            </Button>
          </CreateCampaignForm>
        </div>
      </CardHeader>
    </Card>
  );
};

export default CampaignQuickAction;
