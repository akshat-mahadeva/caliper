"use client";

import { useQuery } from "@tanstack/react-query";
import type { CampaignAnalytics } from "@/types/campaign.type";
import type {
  DashboardMetrics,
  CampaignWithCounts,
  LeadWithCampaign,
  AnalyticsTimeSeriesPoint,
  TopCampaignData,
  CampaignStatusDistribution,
  UpcomingMeeting,
} from "@/types/dashboard.types";
import { getCampaignAnalytics } from "@/actions/campaign.actions";
import {
  getDashboardMetrics,
  getUserCampaignsWithCounts,
  getRecentLeads,
  getAnalyticsTimeSeries,
  getTopPerformingCampaign,
  getCampaignStatusDistribution,
  getUpcomingMeetings,
} from "@/actions/dashbaord.actions";

export function useCampaignAnalytics(campaignId?: string) {
  return useQuery<CampaignAnalytics>({
    queryKey: ["campaign-analytics", campaignId],
    queryFn: async () => {
      if (!campaignId)
        return {
          totalLeads: 0,
          totalSessions: 0,
          conversionRate: 0,
          avgPriorityScore: 0,
        };
      return await getCampaignAnalytics(campaignId);
    },
    enabled: !!campaignId,
    staleTime: 1000 * 60 * 5,
  });
}

export function useDashboardMetrics(userId?: string) {
  return useQuery<DashboardMetrics>({
    queryKey: ["dashboard-metrics", userId],
    queryFn: async () => {
      if (!userId) throw new Error("User ID required");
      return await getDashboardMetrics(userId);
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

export function useUserCampaigns(userId?: string) {
  return useQuery<CampaignWithCounts[]>({
    queryKey: ["user-campaigns-with-counts", userId],
    queryFn: async () => {
      if (!userId) return [];
      return await getUserCampaignsWithCounts(userId);
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 3, // 3 minutes
  });
}

export function useRecentLeads(
  userId?: string,
  limit: number = 10,
  campaignId?: string | null
) {
  return useQuery<LeadWithCampaign[]>({
    queryKey: ["recent-leads", userId, limit, campaignId],
    queryFn: async () => {
      if (!userId) return [];
      return await getRecentLeads(userId, limit, campaignId);
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

export function useAnalyticsTimeSeries(
  userId?: string,
  days: number = 30,
  campaignId?: string | null
) {
  return useQuery<AnalyticsTimeSeriesPoint[]>({
    queryKey: ["analytics-time-series", userId, days, campaignId],
    queryFn: async () => {
      if (!userId) return [];
      return await getAnalyticsTimeSeries(userId, days, campaignId);
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

export function useTopCampaign(userId?: string) {
  return useQuery<TopCampaignData | null>({
    queryKey: ["top-campaign", userId],
    queryFn: async () => {
      if (!userId) return null;
      return await getTopPerformingCampaign(userId);
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useCampaignStatusDistribution(userId?: string) {
  return useQuery<CampaignStatusDistribution>({
    queryKey: ["campaign-status-distribution", userId],
    queryFn: async () => {
      if (!userId) return { active: 0, paused: 0, completed: 0 };
      return await getCampaignStatusDistribution(userId);
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useUpcomingMeetings(userId?: string, days: number = 7) {
  return useQuery<UpcomingMeeting[]>({
    queryKey: ["upcoming-meetings", userId, days],
    queryFn: async () => {
      if (!userId) return [];
      return await getUpcomingMeetings(userId, days);
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 1, // 1 minute for fresh data
    refetchInterval: 1000 * 60 * 1, // Auto-refresh every minute
  });
}

export default {} as const;
