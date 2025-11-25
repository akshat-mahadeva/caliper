"use client";
import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import AnalyticsSelector from "@/components/dashboard/AnalyticsSelector";
import AnalyticsChart from "@/components/dashboard/AnalyticsChart";

import { Badge } from "@/components/ui/badge";

import { Pie, PieChart } from "recharts";
import {} from "@/components/ui/tooltip";
import { Loader2 } from "lucide-react";

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

import { useUser } from "@/hooks/use-user";
import {
  useUserCampaigns,
  useAnalyticsTimeSeries,
  useTopCampaign,
  useCampaignStatusDistribution,
} from "@/hooks/use-analytics";
import ListCampaignsComponent from "../campaign/ListCampaignsComponent";
import DashboardMetricesComponent from "./DashboardMetricesComponent";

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
  // const [videosExpanded, setVideosExpanded] = React.useState(true);

  // Get current user
  const { user: currentUser } = useUser();
  const userId = currentUser?.id;

  const { data: campaigns = [] } = useUserCampaigns(userId);

  // Convert timeframe to days
  const days = React.useMemo(() => {
    if (timeframe === "lifetime") return 365 * 10; // 10 years for lifetime
    return parseInt(timeframe);
  }, [timeframe]);

  const { data: timeSeriesData = [], isLoading: timeSeriesLoading } =
    useAnalyticsTimeSeries(userId, days, selectedCampaign);
  const { data: topCampaign } = useTopCampaign(userId);
  const { data: statusDistribution = { active: 0, paused: 0, completed: 0 } } =
    useCampaignStatusDistribution(userId);

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-8 md:space-y-12">
      {/* Dashboard Header */}
      <DashboardMetricesComponent />
      {/* Analytics Section */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Analytics</h2>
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
                className="mx-auto aspect-square max-h-[300px]"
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
                className="mx-auto aspect-square max-h-[300px]"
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
      </section>
      {/* All Campaigns Table */}
      <section className="space-y-4">
        <ListCampaignsComponent />
      </section>
    </div>
  );
};

export default DashboardPage;
