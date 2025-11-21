"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, Check, Users, Monitor, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { useCampaignById } from "@/hooks/use-campaign";
import { useLeads } from "@/hooks/use-lead";
import { useSessionStats } from "@/hooks/use-session";
import { useCampaignAnalytics } from "@/hooks/use-analytics";
// import SingleCampaignAPIDialog from "./SingleCampaignAPIDialog";
import SingleCampaignLeadsList from "./SingleCampaignLeadsList";
import SingleCampaignDevice from "./SignleCampaignDevice";
import SingleCampaignLocation from "./SingleCampaignLocation";
import SingleCampaignLeads from "./SingleCampaignLeads";
import SingleCampaignEditDialog from "./SingleCampaignEditDialog";
import SingleCampaignDeleteAlert from "./SingleCampaignDeleteAlert";
import SingleCampaignSignupsAnalytics from "./SingleCampaignSignupsAnalytics";

interface SingleCampaignPageProps {
  campaignId: string;
}

export default function SingleCampaignPage({
  campaignId,
}: SingleCampaignPageProps) {
  const [copied, setCopied] = useState(false);

  const { data: campaign, isLoading: campaignLoading } =
    useCampaignById(campaignId);
  const { data: analytics } = useCampaignAnalytics(campaignId);
  const { data: leadsData } = useLeads({
    campaignId,
    sortBy: "priority",
    limit: 100,
  });
  const { data: sessionStats } = useSessionStats(campaignId);

  const leads = leadsData?.items ?? [];

  const publicUrl = campaign?.publicId
    ? `${window.location.origin}/c/${campaign.publicId}`
    : "";

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  if (campaignLoading) {
    return (
      <div className="p-6 text-center text-muted-foreground">
        Loading campaign...
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="p-6 text-center text-muted-foreground">
        Campaign not found
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-accent/50 p-4 rounded-lg">
        <div className="space-y-1 flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold">{campaign.name}</h1>
            <Badge variant="secondary">
              {campaign.campaignType.replace("_", " ")}
            </Badge>
            <Badge
              variant={
                campaign.status === "active"
                  ? "default"
                  : campaign.status === "paused"
                  ? "secondary"
                  : "outline"
              }
            >
              {campaign.status.charAt(0).toUpperCase() +
                campaign.status.slice(1)}
            </Badge>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="truncate max-w-xs sm:max-w-md">{publicUrl}</span>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={() => copyToClipboard(publicUrl)}
            >
              {copied ? (
                <Check className="h-3 w-3 text-primary" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* <SingleCampaignAPIDialog
            campaignId={campaignId}
            publicId={campaign.publicId}
          /> */}
          <SingleCampaignEditDialog campaign={campaign} />
          <SingleCampaignDeleteAlert
            campaignId={campaignId}
            campaignName={campaign.name}
          />
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Users className="h-4 w-4" />
              Total Leads
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analytics?.totalLeads ?? 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Monitor className="h-4 w-4" />
              Total Sessions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analytics?.totalSessions ?? 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Conversion Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analytics?.conversionRate ?? 0}%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Avg Priority
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analytics?.avgPriorityScore ?? 0}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Priority Leads - Takes 2 columns */}
        <div className="lg:col-span-2">
          <SingleCampaignSignupsAnalytics campaignId={campaignId} />
        </div>

        {/* Charts - Takes 1 column */}
        <div className="space-y-4">
          <SingleCampaignDevice sessionStats={sessionStats} />
          <SingleCampaignLocation sessionStats={sessionStats} />
        </div>
      </div>

      <SingleCampaignLeadsList leads={leads} />

      {/* Campaign Details */}
      <SingleCampaignLeads campaign={campaign} />
    </div>
  );
}
