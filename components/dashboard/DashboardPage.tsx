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
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Pie, PieChart } from "recharts";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Calendar,
  Users,
  TrendingUp as TrendingUpIcon,
  Target,
  Play,
  ChevronDown,
  ChevronUp,
  Info,
} from "lucide-react";

import {
  analytics7,
  analytics30,
  analytics180,
  analytics365,
  videoPlaceholder,
} from "@/lib/dummy/dummy-graph-data";
import { campaigns, recentSignups } from "@/lib/dummy/dummy-campaigns";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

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

const topCampaignConfig = {
  value: {
    label: "Count",
  },
  signups: {
    label: "Signups",
    color: "var(--chart-1)",
  },
  clicks: {
    label: "Clicks",
    color: "var(--chart-2)",
  },
  opens: {
    label: "Opens",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

const campaignStatusConfig = {
  count: {
    label: "Campaigns",
  },
  running: {
    label: "Running",
    color: "var(--chart-1)",
  },
  paused: {
    label: "Paused",
    color: "var(--chart-2)",
  },
  completed: {
    label: "Completed",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

const DashboardPage = () => {
  const [timeframe, setTimeframe] = React.useState("7");
  const [selectedCampaign, setSelectedCampaign] = React.useState<string | null>(
    null
  );
  const [videosExpanded, setVideosExpanded] = React.useState(true);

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
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-8 md:space-y-12 overflow-y-auto">
      {/* Hero Section */}
      <section className="space-y-4 bg-accent/50 p-5 rounded-lg">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
          <div className="flex-1 space-y-2">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
              Welcome back
            </h1>
            <p className="text-base text-muted-foreground max-w-2xl">
              Here&apos;s what&apos;s happening with your campaigns and events
              today
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button size="sm">
              <Play className="h-4 w-4 mr-2" />
              Take Tour
            </Button>
          </div>
        </div>

        {/* Activity Summary Bar */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
          <span className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-primary" />
            {campaigns.filter((c) => c.status === "running").length} campaigns
            active
          </span>
          <Separator
            orientation="vertical"
            className="h-4 hidden sm:block bg-border"
          />
          <span>5 events this week</span>
          <Separator
            orientation="vertical"
            className="h-4 hidden sm:block bg-border"
          />
          <span>{recentSignups.length} new signups</span>
        </div>
      </section>

      {/* Getting Started - Collapsible Videos */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              Getting Started
            </h2>
            <p className="text-sm text-muted-foreground">
              Watch tutorials to maximize your productivity
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setVideosExpanded(!videosExpanded)}
          >
            {videosExpanded ? (
              <>
                <ChevronUp className="h-4 w-4 mr-2" />
                Collapse
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4 mr-2" />
                Expand
              </>
            )}
          </Button>
        </div>

        {videosExpanded && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
            <VideoPreviewCard video={videoPlaceholder} />
            <VideoPreviewCard video={videoPlaceholder} />
          </div>
        )}
      </section>

      {/* Enhanced Metric Cards */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Key Metrics</h2>
          <p className="text-sm text-muted-foreground">
            Your performance at a glance
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {[
            {
              title: "Total Events",
              value: 150,
              change: 10,
              trend: "up" as const,
              period: "vs last month",
              icon: <Calendar className="h-5 w-5" />,
              tooltip:
                "All events created in your calendar across all time periods",
            },
            {
              title: "Upcoming Events",
              value: 5,
              period: "Next in 2 days",
              icon: <TrendingUpIcon className="h-5 w-5" />,
              tooltip: "Events scheduled for the upcoming week",
            },
            {
              title: "Total Signups",
              value: recentSignups.length,
              change: 5,
              trend: "up" as const,
              period: "vs last week",
              icon: <Users className="h-5 w-5" />,
              tooltip: "Total number of user signups from all campaigns",
            },
            {
              title: "Active Campaigns",
              value: campaigns.filter((c) => c.status === "running").length,
              period: `Out of ${campaigns.length} total`,
              icon: <Target className="h-5 w-5" />,
              tooltip: "Currently running marketing campaigns",
            },
          ].map((metric, index) => (
            <Card key={index}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {metric.title}
                  </CardTitle>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="h-4 w-4 text-muted-foreground/50 cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        <p className="text-sm">{metric.tooltip}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-3">
                  <span className="text-xl md:text-2xl font-bold tracking-tight">
                    {metric.value}
                  </span>
                  {metric.change && (
                    <Badge variant="default" className="gap-1 px-2 py-0.5">
                      <TrendingUpIcon className="h-3 w-3" />
                      {metric.change}%
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{metric.period}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Analytics Section */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Analytics</h2>
            <p className="text-sm text-muted-foreground">
              Track performance and engagement metrics
            </p>
          </div>
          <AnalyticsSelector
            campaigns={campaigns.map((c) => ({ id: c.id, name: c.name }))}
            timeframe={timeframe}
            onTimeframeChange={(v) => setTimeframe(v)}
            selectedCampaignId={selectedCampaign}
            onCampaignChange={(id) => setSelectedCampaign(id)}
          />
        </div>

        {/* Full-width Chart */}
        <AnalyticsChart
          data={data}
          chartConfig={chartConfig}
          title="Analytics Overview"
          description={`Data for the last ${timeframe} days`}
          footerText="Trending up this period"
        />

        {/* 3:2 Grid - Signups + Quick Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Recent Signups - 3 columns */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Recent Signups</CardTitle>
                    <CardDescription>
                      Latest users from campaigns
                    </CardDescription>
                  </div>
                  <Button variant="ghost" size="sm">
                    View All →
                  </Button>
                </div>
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

          {/* Quick Stats Sidebar - 2 columns */}
          <div className="lg:col-span-2 space-y-4">
            <Card className="flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm">Top Campaign</CardTitle>
                  <Badge variant="default" className="text-xs">
                    Active
                  </Badge>
                </div>
                <CardDescription className="text-xs">
                  November Launch Performance
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1 pb-4">
                <ChartContainer
                  config={topCampaignConfig}
                  className="mx-auto aspect-square max-h-[200px]"
                >
                  <PieChart>
                    <ChartTooltip
                      cursor={false}
                      content={<ChartTooltipContent hideLabel />}
                    />
                    <Pie
                      data={[
                        {
                          metric: "signups",
                          value: 150,
                          fill: "var(--color-signups)",
                        },
                        {
                          metric: "clicks",
                          value: 620,
                          fill: "var(--color-clicks)",
                        },
                        {
                          metric: "opens",
                          value: 4040,
                          fill: "var(--color-opens)",
                        },
                      ]}
                      dataKey="value"
                      nameKey="metric"
                      stroke="0"
                    />
                  </PieChart>
                </ChartContainer>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="text-xs text-muted-foreground">Signups</div>
                    <div className="text-sm font-semibold">150</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Clicks</div>
                    <div className="text-sm font-semibold">620</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Opens</div>
                    <div className="text-sm font-semibold">4.0K</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="flex flex-col">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Campaign Status</CardTitle>
                <CardDescription className="text-xs">
                  Distribution Overview
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1 pb-4">
                <ChartContainer
                  config={campaignStatusConfig}
                  className="mx-auto aspect-square max-h-[200px]"
                >
                  <PieChart>
                    <ChartTooltip
                      cursor={false}
                      content={<ChartTooltipContent hideLabel />}
                    />
                    <Pie
                      data={[
                        {
                          status: "running",
                          count: campaigns.filter((c) => c.status === "running")
                            .length,
                          fill: "var(--color-running)",
                        },
                        {
                          status: "paused",
                          count: campaigns.filter((c) => c.status === "paused")
                            .length,
                          fill: "var(--color-paused)",
                        },
                        {
                          status: "completed",
                          count: campaigns.filter(
                            (c) => c.status === "completed"
                          ).length,
                          fill: "var(--color-completed)",
                        },
                      ]}
                      dataKey="count"
                      nameKey="status"
                      stroke="0"
                    />
                  </PieChart>
                </ChartContainer>
                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: "var(--chart-1)" }}
                      />
                      <span className="text-muted-foreground">Running</span>
                    </div>
                    <span className="font-medium">
                      {campaigns.filter((c) => c.status === "running").length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: "var(--chart-2)" }}
                      />
                      <span className="text-muted-foreground">Paused</span>
                    </div>
                    <span className="font-medium">
                      {campaigns.filter((c) => c.status === "paused").length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: "var(--chart-3)" }}
                      />
                      <span className="text-muted-foreground">Completed</span>
                    </div>
                    <span className="font-medium">
                      {campaigns.filter((c) => c.status === "completed").length}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* All Campaigns Table */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            All Campaigns
          </h2>
          <p className="text-sm text-muted-foreground">
            Overview of all campaigns and their performance
          </p>
        </div>
        <Card>
          <CardContent className="pt-6">
            <DataTable
              data={campaigns}
              columns={campaignColumns}
              pageSize={10}
            />
          </CardContent>
        </Card>
      </section>
    </div>
  );
};

export default DashboardPage;
