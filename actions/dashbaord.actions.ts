"use server";

import { prisma } from "@/lib/db";
import { getAccessToken } from "./user.actions";
import { getCurrentUserId } from "@/lib/auth";
import { validateOrThrow } from "@/lib/validations/validator";
import {
  dashboardMetricsSchema,
  recentLeadsSchema,
  upcomingMeetingsSchema,
  topCampaignSchema,
  campaignStatusDistributionSchema,
  userIdSchema,
} from "@/lib/validations/dashboard.schema";
import type {
  DashboardMetrics,
  CampaignWithCounts,
  LeadWithCampaign,
  AnalyticsTimeSeriesPoint,
  TopCampaignData,
  CampaignStatusDistribution,
} from "@/types/dashboard.types";

/**
 * Get comprehensive dashboard metrics for a user
 */
export async function getDashboardMetrics(
  userId: unknown,
  timeframe?: unknown
): Promise<DashboardMetrics> {
  const currentUserId = await getCurrentUserId();
  const validated = validateOrThrow(dashboardMetricsSchema, {
    userId,
    timeframe,
  });

  // Ensure user can only view their own dashboard
  if (validated.userId !== currentUserId) {
    throw new Error("Unauthorized: Cannot view dashboard for another user");
  }

  const where = validated.timeframe
    ? {
        ownerId: validated.userId,
        createdAt: {
          gte: validated.timeframe.start,
          lte: validated.timeframe.end,
        },
      }
    : { ownerId: validated.userId };

  const [
    campaigns,
    totalLeads,
    totalSessions,
    totalMeetings,
    upcomingMeetings,
  ] = await Promise.all([
    prisma.campaign.findMany({
      where: { ownerId: validated.userId },
      select: { status: true },
    }),
    prisma.lead.count({
      where: {
        campaign: where,
      },
    }),
    prisma.session.count({
      where: {
        campaign: where,
      },
    }),
    prisma.meeting.count({
      where: {
        campaign: where,
      },
    }),
    prisma.meeting.count({
      where: {
        campaign: { ownerId: validated.userId },
        startTime: { gte: new Date() },
      },
    }),
  ]);

  const statusCounts = campaigns.reduce(
    (acc, c) => {
      const status = c.status.toLowerCase();
      if (status === "active") acc.activeCampaigns++;
      else if (status === "paused") acc.pausedCampaigns++;
      else if (status === "completed") acc.completedCampaigns++;
      return acc;
    },
    { activeCampaigns: 0, pausedCampaigns: 0, completedCampaigns: 0 }
  );

  const conversionRate =
    totalSessions > 0 ? (totalLeads / totalSessions) * 100 : 0;

  return {
    totalCampaigns: campaigns.length,
    ...statusCounts,
    totalLeads,
    totalSessions,
    totalMeetings,
    upcomingMeetings,
    recentLeadsCount: totalLeads,
    conversionRate: parseFloat(conversionRate.toFixed(2)),
  };
}

/**
 * Get all user campaigns with lead/session/meeting counts
 */
export async function getUserCampaignsWithCounts(
  userId: unknown
): Promise<CampaignWithCounts[]> {
  const currentUserId = await getCurrentUserId();
  const validated = validateOrThrow(userIdSchema, userId);

  if (validated !== currentUserId) {
    throw new Error("Unauthorized: Cannot view campaigns for another user");
  }

  const campaigns = await prisma.campaign.findMany({
    where: { ownerId: validated },
    include: {
      _count: {
        select: {
          leads: true,
          sessions: true,
          meetings: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return campaigns;
}

/**
 * Get recent leads with campaign information
 */
export async function getRecentLeads(
  userId: unknown,
  limit: unknown = 10,
  campaignId?: unknown
): Promise<LeadWithCampaign[]> {
  const currentUserId = await getCurrentUserId();
  const validated = validateOrThrow(recentLeadsSchema, {
    userId,
    limit,
    campaignId,
  });

  if (validated.userId !== currentUserId) {
    throw new Error("Unauthorized: Cannot view leads for another user");
  }

  const where = validated.campaignId
    ? {
        campaignId: validated.campaignId,
        campaign: { ownerId: validated.userId },
      }
    : {
        campaign: { ownerId: validated.userId },
      };

  const leads = await prisma.lead.findMany({
    where,
    include: {
      campaign: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: validated.limit,
  });

  return leads;
}

/**
 * Get analytics time series data (signups + visitors/sessions)
 * Combines lead signups and session counts
 */
export async function getAnalyticsTimeSeries(
  userId: unknown,
  days: unknown = 30,
  campaignId?: unknown
): Promise<AnalyticsTimeSeriesPoint[]> {
  const currentUserId = await getCurrentUserId();
  // Note: Using simplified validation - full analyticsTimeSeriesSchema would require metric, startDate, endDate, interval
  const validated = validateOrThrow(userIdSchema, userId);

  if (validated !== currentUserId) {
    throw new Error("Unauthorized: Cannot view analytics for another user");
  }

  const validatedDays = typeof days === "number" ? days : 30;
  const validatedCampaignId =
    typeof campaignId === "string" ? campaignId : null;

  const isHourly = validatedDays === 1;

  // Calculate date range in UTC
  const end = new Date();
  end.setUTCHours(23, 59, 59, 999);

  const start = new Date();
  if (isHourly) {
    start.setTime(end.getTime() - 24 * 60 * 60 * 1000);
  } else {
    start.setUTCDate(end.getUTCDate() - (validatedDays - 1));
    start.setUTCHours(0, 0, 0, 0);
  }

  const where = validatedCampaignId
    ? {
        campaignId: validatedCampaignId,
        createdAt: { gte: start, lte: end },
      }
    : {
        campaign: { ownerId: validated },
        createdAt: { gte: start, lte: end },
      };

  // Fetch leads and sessions in parallel
  const [leads, sessions] = await Promise.all([
    prisma.lead.findMany({
      where,
      select: { createdAt: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.session.findMany({
      where,
      select: { createdAt: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  if (isHourly) {
    // Group by hour for 24h view
    const countsByHour = new Map<
      string,
      { signups: number; visitors: number }
    >();

    leads.forEach((lead) => {
      const hourKey = lead.createdAt.toISOString().slice(0, 13) + ":00";
      const current = countsByHour.get(hourKey) || { signups: 0, visitors: 0 };
      countsByHour.set(hourKey, { ...current, signups: current.signups + 1 });
    });

    sessions.forEach((session) => {
      const hourKey = session.createdAt.toISOString().slice(0, 13) + ":00";
      const current = countsByHour.get(hourKey) || { signups: 0, visitors: 0 };
      countsByHour.set(hourKey, {
        ...current,
        visitors: current.visitors + 1,
      });
    });

    // Fill in missing hours
    const series: AnalyticsTimeSeriesPoint[] = [];
    const current = new Date(start);
    for (let i = 0; i < 24; i++) {
      const hourStr = current.toISOString().slice(0, 13) + ":00";
      const counts = countsByHour.get(hourStr) || { signups: 0, visitors: 0 };
      series.push({
        date: hourStr,
        signups: counts.signups,
        visitors: counts.visitors,
      });
      current.setUTCHours(current.getUTCHours() + 1);
    }
    return series;
  } else {
    // Group by date for weekly/monthly view
    const countsByDate = new Map<
      string,
      { signups: number; visitors: number }
    >();

    leads.forEach((lead) => {
      const date = lead.createdAt.toISOString().slice(0, 10);
      const current = countsByDate.get(date) || { signups: 0, visitors: 0 };
      countsByDate.set(date, { ...current, signups: current.signups + 1 });
    });

    sessions.forEach((session) => {
      const date = session.createdAt.toISOString().slice(0, 10);
      const current = countsByDate.get(date) || { signups: 0, visitors: 0 };
      countsByDate.set(date, { ...current, visitors: current.visitors + 1 });
    });

    // Fill in missing dates
    const series: AnalyticsTimeSeriesPoint[] = [];
    const current = new Date(start);
    for (let i = 0; i < validatedDays; i++) {
      const dateStr = current.toISOString().slice(0, 10);
      const counts = countsByDate.get(dateStr) || { signups: 0, visitors: 0 };
      series.push({
        date: dateStr,
        signups: counts.signups,
        visitors: counts.visitors,
      });
      current.setUTCDate(current.getUTCDate() + 1);
    }
    return series;
  }
}

/**
 * Get upcoming meetings from Google Calendar (directly, not from DB)
 */
export async function getUpcomingMeetings(userId: unknown, days: unknown = 7) {
  try {
    const currentUserId = await getCurrentUserId();
    const validated = validateOrThrow(upcomingMeetingsSchema, {
      userId,
      days,
    });

    if (validated.userId !== currentUserId) {
      throw new Error("Unauthorized: Cannot view meetings for another user");
    }

    const accessToken = await getAccessToken();

    const end = new Date();
    end.setDate(end.getDate() + validated.days);
    end.setHours(23, 59, 59, 999);

    const url = new URL(
      `${process.env.GOOGLE_CALENDAR_API}/calendars/primary/events`
    );
    url.searchParams.set("timeMin", new Date().toISOString());
    url.searchParams.set("timeMax", end.toISOString());
    url.searchParams.set("singleEvents", "true");
    url.searchParams.set("orderBy", "startTime");
    url.searchParams.set("maxResults", "50");

    const res = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });

    if (!res.ok) {
      console.error(
        "[MEETINGS] Failed to fetch from Google Calendar:",
        res.status
      );
      return [];
    }

    const data = await res.json();
    const events = data.items || [];

    // Transform Google Calendar events to match UpcomingMeeting type
    const meetings = events
      .filter((event: unknown) => {
        const e = event as Record<string, unknown>;
        return (
          e.start &&
          typeof e.start === "object" &&
          (e.start as Record<string, unknown>).dateTime
        );
      })
      .map((event: unknown) => {
        const e = event as Record<string, unknown>;
        const start = e.start as Record<string, unknown>;
        const end = e.end as Record<string, unknown>;
        const attendees = (e.attendees as Array<Record<string, unknown>>) || [];
        const firstAttendee = attendees[0];

        return {
          id: (e.id as string) || "",
          campaignId: "", // Not tracked in Google Calendar
          leadId: null,
          startTime: start.dateTime as string,
          endTime: end.dateTime as string,
          googleEventId: (e.id as string) || null,
          createdAt: (e.created as string) || new Date().toISOString(),
          campaign: {
            id: "",
            name: "Google Calendar",
          },
          lead: firstAttendee
            ? {
                id: "",
                name:
                  (firstAttendee.displayName as string) ||
                  (firstAttendee.email as string) ||
                  "Unknown",
                email: (firstAttendee.email as string) || null,
              }
            : null,
          title: (e.summary as string) || "Untitled Meeting",
          meetLink: (e.hangoutLink as string) || (e.htmlLink as string) || null,
        };
      });

    return meetings;
  } catch (error) {
    console.error("[MEETINGS] Error fetching from Google Calendar:", error);
    return [];
  }
}

/**
 * Get top performing campaign
 */
export async function getTopPerformingCampaign(
  userId: unknown
): Promise<TopCampaignData | null> {
  const currentUserId = await getCurrentUserId();
  const validated = validateOrThrow(topCampaignSchema, {
    userId,
    metric: "leads",
  });

  if (validated.userId !== currentUserId) {
    throw new Error("Unauthorized: Cannot view campaigns for another user");
  }

  const campaigns = await prisma.campaign.findMany({
    where: { ownerId: validated.userId },
    include: {
      _count: {
        select: {
          leads: true,
          sessions: true,
          meetings: true,
        },
      },
    },
  });

  if (campaigns.length === 0) return null;

  // Sort by lead count (primary metric)
  const sorted = campaigns.sort((a, b) => b._count.leads - a._count.leads);

  const top = sorted[0];

  return {
    id: top.id,
    name: top.name,
    status: top.status,
    signups: top._count.leads,
    sessions: top._count.sessions,
    meetings: top._count.meetings,
  };
}

/**
 * Get campaign status distribution
 */
export async function getCampaignStatusDistribution(
  userId: unknown
): Promise<CampaignStatusDistribution> {
  const currentUserId = await getCurrentUserId();
  const validated = validateOrThrow(campaignStatusDistributionSchema, {
    userId,
  });

  if (validated.userId !== currentUserId) {
    throw new Error("Unauthorized: Cannot view campaigns for another user");
  }

  const campaigns = await prisma.campaign.findMany({
    where: { ownerId: validated.userId },
    select: { status: true },
  });

  return campaigns.reduce(
    (acc, c) => {
      const status = c.status.toLowerCase();
      if (status === "active") acc.active++;
      else if (status === "paused") acc.paused++;
      else if (status === "completed") acc.completed++;
      return acc;
    },
    { active: 0, paused: 0, completed: 0 }
  );
}
