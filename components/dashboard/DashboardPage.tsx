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
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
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
  Loader2,
} from "lucide-react";

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

import { useUser } from "@/hooks/use-user";
import MeetingsNotifier from "@/components/dashboard/MeetingsNotifier";
import {
  useDashboardMetrics,
  useUserCampaigns,
  useRecentLeads,
  useAnalyticsTimeSeries,
  useTopCampaign,
  useCampaignStatusDistribution,
} from "@/hooks/use-analytics";
import { videoPlaceholder } from "@/lib/dummy/dummy-graph-data";
import Link from "next/link";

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

  // Get current user
  const { user: currentUser } = useUser();
  const userId = currentUser?.id;

  // Fetch all dashboard data
  const { data: metrics, isLoading: metricsLoading } =
    useDashboardMetrics(userId);
  const { data: campaigns = [], isLoading: campaignsLoading } =
    useUserCampaigns(userId);
  const { data: recentLeads = [], isLoading: leadsLoading } = useRecentLeads(
    userId,
    20,
    selectedCampaign
  );

  // Convert timeframe to days
  const days = React.useMemo(() => {
    if (timeframe === "lifetime") return 365 * 10; // 10 years for lifetime
    return parseInt(timeframe);
  }, [timeframe]);

  const { data: timeSeriesData = [], isLoading: timeSeriesLoading } =
    useAnalyticsTimeSeries(userId, days, selectedCampaign);
  const { data: topCampaign } = useTopCampaign(userId);
  const { data: statusDistribution } = useCampaignStatusDistribution(userId);

  // Deterministic date formatter to avoid SSR/CSR locale mismatches
  const formatDate = (iso?: string | number | Date | undefined) => {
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
    {
      key: "campaign.name",
      header: "Campaign",
      render: (value: unknown, item: Record<string, unknown>) => {
        const campaign = item.campaign as { name?: string } | null | undefined;
        return campaign?.name || "N/A";
      },
    },
    {
      key: "createdAt",
      header: "Signed Up",
      render: (value: unknown) => formatDate(value as string | number | Date),
    },
  ];

  const campaignColumns = [
    { key: "name", header: "Campaign" },
    {
      key: "campaignType",
      header: "Type",
      render: (value: unknown) => (
        <Badge variant="secondary">
          {String(value || "N/A").replace("_", " ")}
        </Badge>
      ),
    },
    {
      key: "_count.sessions",
      header: "Sessions",
      render: (value: unknown, item: Record<string, unknown>) => {
        const count = item._count as { sessions?: number } | null | undefined;
        return count?.sessions ? count.sessions.toLocaleString() : 0;
      },
    },
    {
      key: "_count.leads",
      header: "Leads",
      render: (value: unknown, item: Record<string, unknown>) => {
        const count = item._count as { leads?: number } | null | undefined;
        return count?.leads ? count.leads.toLocaleString() : 0;
      },
    },
    {
      key: "_count.meetings",
      header: "Meetings",
      render: (value: unknown, item: Record<string, unknown>) => {
        const count = item._count as { meetings?: number } | null | undefined;
        return count?.meetings ? count.meetings.toLocaleString() : 0;
      },
    },
    {
      key: "status",
      header: "Status",
      render: (value: unknown) => {
        const status = String(value || "active").toLowerCase();
        let variant: "default" | "secondary" | "destructive" | "outline" =
          "default";
        if (status === "active") variant = "default";
        if (status === "paused") variant = "secondary";
        if (status === "completed") variant = "outline";
        return (
          <Badge variant={variant}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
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
            {metrics?.activeCampaigns || 0} campaigns active
          </span>
          <Separator
            orientation="vertical"
            className="h-4 hidden sm:block bg-border"
          />
          <span>{metrics?.upcomingMeetings || 0} events this week</span>
          <Separator
            orientation="vertical"
            className="h-4 hidden sm:block bg-border"
          />
          <span>{metrics?.totalLeads || 0} new signups</span>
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

      {/* Upcoming Meetings Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              Upcoming Meetings
            </h2>
            <p className="text-sm text-muted-foreground">
              Quick access to your next scheduled meetings
            </p>
          </div>
          <Button variant="ghost" size="sm">
            View All →
          </Button>
        </div>
        <MeetingsNotifier />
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
          {metricsLoading ? (
            <div className="col-span-full text-center py-8">
              <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
            </div>
          ) : (
            [
              {
                title: "Total Meetings",
                value: metrics?.totalMeetings || 0,
                period: "All time",
                icon: <Calendar className="h-5 w-5" />,
                tooltip: "All meetings scheduled across all campaigns",
              },
              {
                title: "Upcoming Meetings",
                value: metrics?.upcomingMeetings || 0,
                period: "Next 7 days",
                icon: <TrendingUpIcon className="h-5 w-5" />,
                tooltip: "Meetings scheduled for the upcoming week",
              },
              {
                title: "Total Signups",
                value: metrics?.totalLeads || 0,
                change: metrics?.conversionRate,
                trend: "up" as const,
                period: `${metrics?.conversionRate?.toFixed(
                  1
                )}% conversion rate`,
                icon: <Users className="h-5 w-5" />,
                tooltip: "Total number of leads from all campaigns",
              },
              {
                title: "Active Campaigns",
                value: metrics?.activeCampaigns || 0,
                period: `Out of ${metrics?.totalCampaigns || 0} total`,
                icon: <Target className="h-5 w-5" />,
                tooltip: "Currently active marketing campaigns",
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
                        {metric.change.toFixed(1)}%
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {metric.period}
                  </p>
                </CardContent>
              </Card>
            ))
          )}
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
        {timeSeriesLoading ? (
          <Card>
            <CardContent className="py-20 flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </CardContent>
          </Card>
        ) : (
          <AnalyticsChart
            data={timeSeriesData}
            chartConfig={chartConfig}
            title="Analytics Overview"
            description={`Data for the last ${
              timeframe === "lifetime" ? "all time" : timeframe + " days"
            }`}
            footerText="Tracking signups and visitors"
          />
        )}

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
                {leadsLoading ? (
                  <div className="py-8 flex items-center justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : recentLeads.length === 0 ? (
                  <Empty>
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <Users />
                      </EmptyMedia>
                      <EmptyTitle>No Recent Signups</EmptyTitle>
                      <EmptyDescription>
                        When leads sign up through your campaigns, they&apos;ll
                        appear here.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                ) : (
                  <DataTable
                    data={recentLeads}
                    columns={signupColumns}
                    pageSize={8}
                  />
                )}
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
                          name: "signups",
                          value: topCampaign?.signups || 0,
                          fill: "var(--color-signups)",
                        },
                        {
                          name: "sessions",
                          value: topCampaign?.sessions || 0,
                          fill: "var(--color-clicks)",
                        },
                        {
                          name: "meetings",
                          value: topCampaign?.meetings || 0,
                          fill: "var(--color-opens)",
                        },
                      ]}
                      dataKey="value"
                      nameKey="metric"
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
                      <span className="text-muted-foreground">Signups</span>
                    </div>
                    <span className="font-medium">
                      {topCampaign?.signups || 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: "var(--chart-2)" }}
                      />
                      <span className="text-muted-foreground">Sessions</span>
                    </div>
                    <span className="font-medium">
                      {topCampaign?.sessions || 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: "var(--chart-3)" }}
                      />
                      <span className="text-muted-foreground">Meetings</span>
                    </div>
                    <span className="font-medium">
                      {topCampaign?.meetings || 0}
                    </span>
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
                          count: statusDistribution?.active || 0,
                          fill: "var(--color-running)",
                        },
                        {
                          status: "paused",
                          count: statusDistribution?.paused || 0,
                          fill: "var(--color-paused)",
                        },
                        {
                          status: "completed",
                          count: statusDistribution?.completed || 0,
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
                      {statusDistribution?.active || 0}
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
                      {statusDistribution?.paused || 0}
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
                      {statusDistribution?.completed || 0}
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
        <Card>
          <CardHeader className="flex flex-row justify-between">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">
                All Campaigns
              </h2>
              <p className="text-sm text-muted-foreground">
                Overview of all campaigns and their performance
              </p>
            </div>

            <Link href="/campaigns">
              <Button variant="ghost" size="sm">
                View All →
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="pt-6">
            {campaignsLoading ? (
              <div className="py-8 flex items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : campaigns.length === 0 ? (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Target />
                  </EmptyMedia>
                  <EmptyTitle>No Campaigns Yet</EmptyTitle>
                  <EmptyDescription>
                    Create your first campaign to start collecting leads and
                    tracking performance.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <DataTable
                data={campaigns}
                columns={campaignColumns}
                pageSize={10}
              />
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
};

export default DashboardPage;
