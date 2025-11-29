"use client";

import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import type { Campaign } from "@/types/campaign.type";
import {
  getEffectiveCampaignStatus,
  formatCampaignStatus,
  getCampaignStatusVariant,
} from "@/lib/campaign-status";

interface SingleCampaignLeadsProps {
  campaign: Campaign;
}

export default function SingleCampaignLeads({
  campaign,
}: SingleCampaignLeadsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Campaign Details</CardTitle>
        <CardDescription>Configuration and settings</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label className="text-sm text-muted-foreground">Duration</Label>
          <p className="text-sm font-medium">
            {campaign.endDay === 9999 ? "Forever" : `${campaign.endDay} days`}
          </p>
        </div>
        <div>
          <Label className="text-sm text-muted-foreground">Status</Label>
          <div className="mt-1">
            <Badge
              variant={getCampaignStatusVariant(
                getEffectiveCampaignStatus(campaign)
              )}
            >
              {formatCampaignStatus(getEffectiveCampaignStatus(campaign))}
            </Badge>
          </div>
        </div>
        <div>
          <Label className="text-sm text-muted-foreground">Pool Size</Label>
          <p className="text-sm font-medium">{campaign.poolSize}</p>
        </div>
        {campaign.productLink && (
          <div>
            <Label className="text-sm text-muted-foreground">
              Product Link
            </Label>
            <a
              href={campaign.productLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-primary hover:underline block truncate"
            >
              {campaign.productLink}
            </a>
          </div>
        )}
        {campaign.customGreeting && (
          <div className="md:col-span-2">
            <Label className="text-sm text-muted-foreground">
              Custom Greeting
            </Label>
            <p className="text-sm font-medium">{campaign.customGreeting}</p>
          </div>
        )}
        <div className="md:col-span-2">
          <Label className="text-sm text-muted-foreground">
            Product Details
          </Label>
          <p className="text-sm">{campaign.productDetails || "—"}</p>
        </div>
        <div className="md:col-span-2">
          <Label className="text-sm text-muted-foreground">
            AI Instructions
          </Label>
          <p className="text-sm">{campaign.aiInstructions || "—"}</p>
        </div>
      </CardContent>
    </Card>
  );
}
