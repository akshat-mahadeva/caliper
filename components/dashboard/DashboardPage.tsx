"use client";
import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import VideoPreviewCard from "@/components/dashboard/VideoPreviewCard";
import AnalyticsSelector from "@/components/dashboard/AnalyticsSelector";
import AnalyticsChart from "@/components/dashboard/AnalyticsChart";

import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";

import {
  analytics7,
  analytics30,
  analytics180,
  analytics365,
  videoPlaceholder,
} from "@/lib/dummy/dummy-graph-data";
import { campaigns, recentSignups } from "@/lib/dummy/dummy-campaigns";
import { ChartConfig } from "@/components/ui/chart";

const chartConfig = {
  signups: {
    label: "Signups",
    color: "var(--chart-1)",
  },
  visitors: {
    label: "Visitors",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

const DashboardPage = () => {
  const [timeframe, setTimeframe] = React.useState("7");
  const [selectedCampaign, setSelectedCampaign] = React.useState<string | null>(
    null
  );

  const data = React.useMemo(() => {
    switch (timeframe) {
      case "7":
        return analytics7;
      case "30":
        return analytics30;
      case "180":
        return analytics180;
      case "365":
        return analytics365;
      default:
        return analytics365;
    }
  }, [timeframe]);

  const filteredSignups = React.useMemo(() => {
    return recentSignups.filter((s) =>
      selectedCampaign ? s.campaignId === selectedCampaign : true
    );
  }, [selectedCampaign]);

  // Deterministic date formatter to avoid SSR/CSR locale mismatches
  const formatDate = (iso?: string | number | undefined) => {
    if (!iso) return "";
    const d = new Date(String(iso));
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${day}/${m}/${y}`;
  };

  const signupColumns = [
    { key: "name", header: "Name" },
    { key: "email", header: "Email" },
    { key: "campaignName", header: "Campaign" },
    {
      key: "createdAt",
      header: "Signed Up",
      render: (value: string | number | undefined) => formatDate(value),
    },
  ];

  const campaignColumns = [
    { key: "name", header: "Campaign" },
    {
      key: "type",
      header: "Type",
      render: (value: string | number | undefined) => (
        <Badge variant="secondary">{value}</Badge>
      ),
    },
    {
      key: "sent",
      header: "Sent",
      render: (value: string | number | undefined) =>
        typeof value === "number" ? value.toLocaleString() : value,
    },
    {
      key: "opens",
      header: "Opens",
      render: (value: string | number | undefined) =>
        typeof value === "number" ? value.toLocaleString() : value,
    },
    {
      key: "clicks",
      header: "Clicks",
      render: (value: string | number | undefined) =>
        typeof value === "number" ? value.toLocaleString() : value,
    },
    {
      key: "signups",
      header: "Signups",
      render: (value: string | number | undefined) =>
        typeof value === "number" ? value.toLocaleString() : value,
    },
    {
      key: "status",
      header: "Status",
      render: (value: string | number | undefined) => {
        let variant: "default" | "secondary" | "destructive" | "outline" =
          "default";
        if (value === "running") variant = "default";
        if (value === "paused") variant = "secondary";
        if (value === "completed") variant = "outline";
        return (
          <Badge variant={variant}>
            {typeof value === "string"
              ? value.charAt(0).toUpperCase() + value.slice(1)
              : value}
          </Badge>
        );
      },
    },
  ];

  return (
    <div className="p-5 max-w-7xl w-full mx-auto space-y-8 overflow-y-auto">
      {/* Video Preview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <VideoPreviewCard video={videoPlaceholder} />
        <VideoPreviewCard video={videoPlaceholder} />
      </div>

      {/* Enhanced Analytics Info Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Events</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">150</div>
            <p className="text-xs text-muted-foreground">
              +10% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Upcoming Events
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5</div>
            <p className="text-xs text-muted-foreground">Next in 2 days</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Signups</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{recentSignups.length}</div>
            <p className="text-xs text-muted-foreground">+5% from last week</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Active Campaigns
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {campaigns.filter((c) => c.status === "running").length}
            </div>
            <p className="text-xs text-muted-foreground">
              Out of {campaigns.length} total
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Selector */}
      <div className="flex justify-center">
        <AnalyticsSelector
          campaigns={campaigns.map((c) => ({ id: c.id, name: c.name }))}
          timeframe={timeframe}
          onTimeframeChange={(v) => setTimeframe(v)}
          selectedCampaignId={selectedCampaign}
          onCampaignChange={(id) => setSelectedCampaign(id)}
        />
      </div>

      {/* Grid: Recent Signups Cards + Analytics Chart */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Recent Signups as Data Table */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Recent Signups</CardTitle>
              <CardDescription>Latest users from campaigns</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                data={filteredSignups}
                columns={signupColumns}
                pageSize={8}
              />
            </CardContent>
          </Card>
        </div>

        {/* Analytics Chart */}
        <AnalyticsChart
          data={data}
          chartConfig={chartConfig}
          title="Analytics Overview"
          description={`Data for the last ${timeframe} days`}
          footerText="Trending up this period"
        />
      </div>

      {/* Campaigns Data Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Campaigns</CardTitle>
          <CardDescription>
            Overview of all campaigns and their performance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable data={campaigns} columns={campaignColumns} pageSize={10} />
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardPage;
