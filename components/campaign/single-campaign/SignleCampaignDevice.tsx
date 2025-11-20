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

interface SingleCampaignDeviceProps {
  sessionStats: SessionStats | undefined;
}

export default function SingleCampaignDevice({
  sessionStats,
}: SingleCampaignDeviceProps) {
  const deviceChartConfig = {
    count: { label: "Count" },
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">Device Breakdown</CardTitle>
        <CardDescription className="text-xs">
          {sessionStats?.totalSessions ?? 0} total sessions
        </CardDescription>
      </CardHeader>
      <CardContent>
        {sessionStats && sessionStats.devices.length > 0 ? (
          <>
            <ChartContainer
              config={deviceChartConfig}
              className="mx-auto aspect-square max-h-[200px]"
            >
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Pie
                  data={sessionStats.devices.map((d, i) => ({
                    name: d.name,
                    count: d.count,
                    fill: `hsl(var(--chart-${(i % 5) + 1}))`,
                  }))}
                  dataKey="count"
                  nameKey="name"
                  stroke="0"
                />
              </PieChart>
            </ChartContainer>
            <div className="mt-4 space-y-2">
              {sessionStats.devices.slice(0, 5).map((d, i) => (
                <div
                  key={d.name}
                  className="flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: `hsl(var(--chart-${(i % 5) + 1}))`,
                      }}
                    />
                    <span className="text-muted-foreground truncate">
                      {d.name}
                    </span>
                  </div>
                  <span className="font-medium">{d.count}</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-8 text-xs text-muted-foreground">
            No device data yet
          </div>
        )}
      </CardContent>
    </Card>
  );
}
