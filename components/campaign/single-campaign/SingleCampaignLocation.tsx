"use client";

import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Pie, PieChart } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { SessionStats } from "@/types/session.type";

interface SingleCampaignLocationProps {
  sessionStats: SessionStats | undefined;
}

export default function SingleCampaignLocation({
  sessionStats,
}: SingleCampaignLocationProps) {
  const referrerChartConfig = {
    count: { label: "Count" },
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">Top Referrers</CardTitle>
        <CardDescription className="text-xs">Traffic sources</CardDescription>
      </CardHeader>
      <CardContent>
        {sessionStats && sessionStats.referrers.length > 0 ? (
          <>
            <ChartContainer
              config={referrerChartConfig}
              className="mx-auto aspect-square max-h-[200px]"
            >
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Pie
                  data={sessionStats.referrers.map((r, i) => ({
                    name: r.name,
                    count: r.count,
                    fill: `hsl(var(--chart-${(i % 5) + 1}))`,
                  }))}
                  dataKey="count"
                  nameKey="name"
                  stroke="0"
                />
              </PieChart>
            </ChartContainer>
            <div className="mt-4 space-y-2">
              {sessionStats.referrers.slice(0, 5).map((r, i) => (
                <div
                  key={r.name}
                  className="flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: `hsl(var(--chart-${(i % 5) + 1}))`,
                      }}
                    />
                    <span className="text-muted-foreground truncate max-w-[120px]">
                      {r.name}
                    </span>
                  </div>
                  <span className="font-medium">{r.count}</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-8 text-xs text-muted-foreground">
            No referrer data yet
          </div>
        )}
      </CardContent>
    </Card>
  );
}
