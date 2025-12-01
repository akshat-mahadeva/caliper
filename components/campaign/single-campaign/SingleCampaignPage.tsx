"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Copy,
  Check,
  Users,
  Monitor,
  TrendingUp,
  LucideIcon,
} from "lucide-react";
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

// Metric Card Component for reusability
function MetricCard({
  icon: Icon,
  label,
  value,
}: {
  icon?: LucideIcon;
  label: string;
  value: string | number;
}) {
  return (
    <Card className="border-border hover:border-muted-foreground/50 transition-colors">
      <CardHeader className="pb-3">
        <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
          {Icon && <Icon className="h-4 w-4" />}
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold tracking-tight text-foreground">
          {value}
        </div>
      </CardContent>
    </Card>
  );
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
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading campaign...</p>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Campaign not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Main container with consistent spacing */}
      <div className="max-w-6xl w-full mx-auto py-8 px-4 md:px-6 lg:px-8 space-y-8">
        {/* Header Section */}
        <div className="space-y-6 border-b border-border pb-8">
          {/* Title and Badges */}
          <div className="space-y-4">
            <div className="flex flex-col gap-4">
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
                {campaign.name}
              </h1>

              {/* Badges */}
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="secondary" className="text-xs font-medium">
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
                  className="text-xs font-medium"
                >
                  {campaign.status.charAt(0).toUpperCase() +
                    campaign.status.slice(1)}
                </Badge>
              </div>
            </div>

            {/* Public URL Card */}
            <Card className="">
              <CardContent className="pt-6 flex items-center justify-between gap-4">
                <div className="flex-1 space-y-2 min-w-0">
                  <p className="text-xs uppercase font-semibold text-muted-foreground tracking-wide">
                    Campaign Link
                  </p>
                  <div className="flex items-center gap-2 w-full">
                    <p className="font-mono flex-1 text-sm break-all text-foreground bg-background/50 p-2 rounded border border-border">
                      {publicUrl}
                    </p>
                    <Button
                      size="icon"
                      onClick={() => copyToClipboard(publicUrl)}
                    >
                      {copied ? (
                        <Check className="h-5 w-5 text-primary" />
                      ) : (
                        <Copy className="h-5 w-5" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <SingleCampaignEditDialog campaign={campaign} />
            <SingleCampaignDeleteAlert
              campaignId={campaignId}
              campaignName={campaign.name}
            />
          </div>
        </div>

        {/* Metrics Grid - 4 Column Layout */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight">Overview</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              icon={Users}
              label="Total Leads"
              value={analytics?.totalLeads ?? 0}
            />
            <MetricCard
              icon={Monitor}
              label="Total Sessions"
              value={analytics?.totalSessions ?? 0}
            />
            <MetricCard
              icon={TrendingUp}
              label="Conversion Rate"
              value={`${analytics?.conversionRate ?? 0}%`}
            />
            <MetricCard
              label="Avg Priority"
              value={analytics?.avgPriorityScore ?? 0}
            />
          </div>
        </div>

        {/* Analytics Section */}
        <div className="space-y-6">
          {/* Signups Analytics - Full Width */}
          <div className="space-y-3">
            <h2 className="text-lg font-semibold tracking-tight">Analytics</h2>
            <SingleCampaignSignupsAnalytics campaignId={campaignId} />
          </div>

          {/* Charts Grid - 2 Column on Desktop */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SingleCampaignDevice sessionStats={sessionStats} />
            <SingleCampaignLocation sessionStats={sessionStats} />
          </div>
        </div>

        {/* Leads Section */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight">Leads</h2>
          <SingleCampaignLeadsList leads={leads} />
        </div>

        {/* Campaign Details Section */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight">
            Campaign Details
          </h2>
          <SingleCampaignLeads campaign={campaign} />
        </div>
      </div>
    </div>
  );
}
