import { useDashboardMetrics } from "@/hooks/use-analytics";
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  Info,
  Loader2,
} from "lucide-react";
import { useUser } from "@/hooks/use-user";
import { Badge } from "../ui/badge";

const DashboardMetricesComponent = () => {
  const { user: currentUser } = useUser();
  const userId = currentUser?.id;

  // Fetch all dashboard data
  const { data: metrics, isLoading: metricsLoading } =
    useDashboardMetrics(userId);

  const metricsData = [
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
      period: `${metrics?.conversionRate?.toFixed(1)}% conversion rate`,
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
  ];
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Key Metrics</h2>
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
          metricsData.map((metric, index) => (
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
                <p className="text-xs text-muted-foreground">{metric.period}</p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </section>
  );
};

export default DashboardMetricesComponent;
