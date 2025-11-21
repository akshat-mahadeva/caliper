"use client";

import { useState } from "react";
import { TrendingUp } from "lucide-react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { useLeadSignupTimeSeries } from "@/hooks/use-lead";

const chartConfig = {
  signups: {
    label: "Signups",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

interface Props {
  campaignId?: string;
}

export default function SingleCampaignSignupsAnalytics({ campaignId }: Props) {
  const [timeRange, setTimeRange] = useState<1 | 7 | 30>(30);
  const { data: series, isLoading } = useLeadSignupTimeSeries(
    campaignId,
    timeRange
  );

  const total = series?.reduce((acc, curr) => acc + curr.signups, 0) || 0;

  const chartData =
    series?.map((item) => ({
      date: item.date,
      signups: item.signups,
    })) || [];

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 space-y-2 sm:space-y-0">
        <div>
          <CardTitle>Lead Signups</CardTitle>
          <CardDescription>
            {timeRange === 1 && "Last 24 hours"}
            {timeRange === 7 && "Last 7 days"}
            {timeRange === 30 && "Last 30 days"}
          </CardDescription>
        </div>
        <div className="flex gap-1 border rounded-md p-1">
          <button
            onClick={() => setTimeRange(1)}
            className={`px-2 sm:px-3 py-1 text-xs rounded transition-colors ${
              timeRange === 1
                ? "bg-primary text-primary-foreground"
                : "hover:bg-muted"
            }`}
          >
            24h
          </button>
          <button
            onClick={() => setTimeRange(7)}
            className={`px-2 sm:px-3 py-1 text-xs rounded transition-colors ${
              timeRange === 7
                ? "bg-primary text-primary-foreground"
                : "hover:bg-muted"
            }`}
          >
            7d
          </button>
          <button
            onClick={() => setTimeRange(30)}
            className={`px-2 sm:px-3 py-1 text-xs rounded transition-colors ${
              timeRange === 30
                ? "bg-primary text-primary-foreground"
                : "hover:bg-muted"
            }`}
          >
            30d
          </button>
        </div>
      </CardHeader>
      <CardContent className="px-2 sm:px-6 flex-1">
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            Loading...
          </div>
        ) : chartData.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            No signup data yet
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="flex-1 w-full">
            <AreaChart
              accessibilityLayer
              data={chartData}
              margin={{
                left: 0,
                right: 0,
                top: 5,
                bottom: 5,
              }}
            >
              <CartesianGrid
                vertical={false}
                strokeDasharray="3 3"
                opacity={0.3}
              />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                interval={
                  timeRange === 1 ? 2 : timeRange === 7 ? 0 : "preserveStartEnd"
                }
                minTickGap={timeRange === 30 ? 20 : 10}
                tickFormatter={(value) => {
                  const date = new Date(value);
                  if (timeRange === 1) {
                    // Show hour for 24h view
                    return date.toLocaleTimeString("en-US", {
                      hour: "numeric",
                      hour12: true,
                    });
                  } else if (timeRange === 7) {
                    // Show day for weekly view
                    return date.toLocaleDateString("en-US", {
                      weekday: "short",
                    });
                  } else {
                    // Show date for monthly view
                    return date.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    });
                  }
                }}
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    indicator="line"
                    labelFormatter={(value) => {
                      const date = new Date(value);
                      if (timeRange === 1) {
                        return date.toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                          hour12: true,
                        });
                      }
                      return date.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      });
                    }}
                  />
                }
              />
              <Area
                dataKey="signups"
                type="monotone"
                fill="var(--color-signups)"
                fillOpacity={0.4}
                stroke="var(--color-signups)"
                strokeWidth={2}
              />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm pt-4">
        <div className="flex items-center gap-2 leading-none font-medium">
          {total} total signups <TrendingUp className="h-4 w-4" />
        </div>
        <div className="text-muted-foreground leading-none">
          {timeRange === 1 && "In the last 24 hours"}
          {timeRange === 7 && "Over the past week"}
          {timeRange === 30 && "Over the past month"}
        </div>
      </CardFooter>
    </Card>
  );
}
