import type { Lead } from "@/generated/prisma/client/client";

export interface DashboardMetrics {
  totalCampaigns: number;
  activeCampaigns: number;
  pausedCampaigns: number;
  completedCampaigns: number;
  totalLeads: number;
  totalSessions: number;
  totalMeetings: number;
  upcomingMeetings: number;
  recentLeadsCount: number;
  conversionRate: number;
}

export interface CampaignWithCounts extends Record<string, unknown> {
  id: string;
  name: string;
  status: string;
  campaignType: string;
  createdAt: Date;
  _count: {
    leads: number;
    sessions: number;
    meetings: number;
  };
}

export interface LeadWithCampaign extends Lead, Record<string, unknown> {
  campaign: {
    id: string;
    name: string;
  };
}

export interface AnalyticsTimeSeriesPoint {
  date: string;
  signups: number;
  visitors: number;
}

export interface TopCampaignData {
  id: string;
  name: string;
  status: string;
  signups: number;
  sessions: number;
  meetings: number;
}

export interface CampaignStatusDistribution {
  active: number;
  paused: number;
  completed: number;
}

export interface UpcomingMeeting extends Record<string, unknown> {
  id: string;
  startTime: Date;
  endTime: Date;
  googleEventId: string | null;
  campaign: {
    id: string;
    name: string;
  };
  lead: {
    id: string;
    name: string | null;
    email: string | null;
  } | null;
}
