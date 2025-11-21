"use client";

import * as React from "react";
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
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";

import type { AnalyticsPoint } from "@/lib/dummy/dummy-graph-data";

type Props = {
  data: AnalyticsPoint[];
  chartConfig: ChartConfig;
  title?: string;
  description?: string;
  footerText?: string;
};

export default function AnalyticsChart({
  data,
  chartConfig,
  title = "Analytics Chart",
  description = "Showing data for the selected timeframe",
  footerText = "Trending up this period",
}: Props) {
  const keys = Object.keys(chartConfig);

  // Aggregate data based on the number of data points for better performance
  const processed = React.useMemo(() => {
    if (!data || data.length === 0) return [];

    // For small datasets (weekly or less), show all points
    if (data.length <= 7) return data;

    // For monthly (30 days), show daily
    if (data.length <= 35) return data;

    // For yearly (365 days), aggregate into weekly buckets
    if (data.length > 35 && data.length <= 400) {
      const weeklyData: AnalyticsPoint[] = [];
      const bucketSize = 7; // 7 days per bucket

      for (let i = 0; i < data.length; i += bucketSize) {
        const bucket = data.slice(i, i + bucketSize);
        if (bucket.length === 0) continue;

        const totalSignups = bucket.reduce(
          (sum, item) => sum + (item.signups || 0),
          0
        );
        const totalVisitors = bucket.reduce(
          (sum, item) => sum + (item.visitors || 0),
          0
        );

        weeklyData.push({
          date: bucket[0].date, // Use first date in bucket
          signups: totalSignups, // Sum instead of average
          visitors: totalVisitors, // Sum instead of average
        });
      }

      return weeklyData;
    }

    // For lifetime (very large datasets), aggregate into monthly buckets
    const monthlyData: AnalyticsPoint[] = [];
    const bucketSize = 30;

    for (let i = 0; i < data.length; i += bucketSize) {
      const bucket = data.slice(i, i + bucketSize);
      if (bucket.length === 0) continue;

      const totalSignups = bucket.reduce(
        (sum, item) => sum + (item.signups || 0),
        0
      );
      const totalVisitors = bucket.reduce(
        (sum, item) => sum + (item.visitors || 0),
        0
      );

      monthlyData.push({
        date: bucket[0].date,
        signups: totalSignups, // Sum instead of average
        visitors: totalVisitors, // Sum instead of average
      });
    }

    return monthlyData;
  }, [data]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="px-2 sm:px-6">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[250px] w-full"
        >
          <AreaChart accessibilityLayer data={processed}>
            <defs>
              <linearGradient id="fillSignups" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-signups)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-signups)"
                  stopOpacity={0.1}
                />
              </linearGradient>
              <linearGradient id="fillVisitors" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-visitors)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-visitors)"
                  stopOpacity={0.1}
                />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) => {
                const date = new Date(value);
                // Show month and day for weekly/monthly, month and year for yearly/lifetime
                if (data.length > 100) {
                  return date.toLocaleDateString("en-US", {
                    month: "short",
                    year: "2-digit",
                  });
                }
                return date.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                });
              }}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(value) => {
                    return new Date(value).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    });
                  }}
                  indicator="dot"
                />
              }
            />
            {keys.map((key) => (
              <Area
                key={key}
                dataKey={key}
                type="natural"
                fill={`url(#fill${key.charAt(0).toUpperCase() + key.slice(1)})`}
                stroke={`var(--color-${key})`}
                stackId="a"
              />
            ))}
            <ChartLegend content={<ChartLegendContent />} />
          </AreaChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 leading-none font-medium">
          {footerText} <TrendingUp className="h-4 w-4" />
        </div>
        <div className="text-muted-foreground leading-none">
          Data for the selected period
        </div>
      </CardFooter>
    </Card>
  );
}
