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
  // Helper: aggregate points by a given bucket size (number of days)
  function aggregateByDays(points: AnalyticsPoint[], bucketDays: number) {
    if (bucketDays <= 1) return points;
    const out: AnalyticsPoint[] = [];
    const bucketStart = new Date(points[0].date);
    bucketStart.setHours(0, 0, 0, 0);
    let bucketSum: { signups: number; visitors: number; count: number } = {
      signups: 0,
      visitors: 0,
      count: 0,
    };

    const pushBucket = (date: Date) => {
      if (bucketSum.count === 0) return;
      out.push({
        date: date.toISOString().slice(0, 10),
        signups: Math.round(bucketSum.signups / bucketSum.count),
        visitors: Math.round(bucketSum.visitors / bucketSum.count),
      });
      bucketSum = { signups: 0, visitors: 0, count: 0 };
    };

    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      const d = new Date(p.date);
      const diff = Math.floor(
        (d.getTime() - bucketStart.getTime()) / (24 * 3600 * 1000)
      );
      if (diff >= bucketDays) {
        pushBucket(bucketStart);
        // advance bucketStart by multiples of bucketDays until it contains d
        const advance = Math.floor(diff / bucketDays);
        bucketStart.setDate(bucketStart.getDate() + advance * bucketDays);
      }
      bucketSum.signups += p.signups || 0;
      bucketSum.visitors += p.visitors || 0;
      bucketSum.count += 1;
    }
    pushBucket(bucketStart);
    return out;
  }

  // Decide aggregation level based on length
  const processed = React.useMemo(() => {
    if (data.length <= 30) return data; // daily
    if (data.length <= 120) return aggregateByDays(data, 3); // 3-day buckets
    if (data.length <= 365) return aggregateByDays(data, 7); // weekly
    return aggregateByDays(data, 14); // bi-weekly for very long series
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
