"use server";

import { prisma } from "@/lib/db";
import { validateOrThrow } from "@/lib/validations";
import {
  createLeadSchema,
  updateLeadSchema,
  leadIdSchema,
  priorityScoreSchema,
  leadSignupTimeSeriesSchema,
} from "@/lib/validations";

export async function createLead(input: unknown) {
  const validated = validateOrThrow(createLeadSchema, input);
  const lead = await prisma.lead.create({
    data: {
      campaignId: validated.campaignId,
      name: validated.name,
      email: validated.email,
      phone: validated.phone,
      priorityScore: validated.priorityScore ?? 0,
      status: "new",
    },
  });
  return lead;
}

export async function getLeadsByCampaign(
  campaignId: string,
  opts?: {
    limit?: number;
    cursor?: string | null;
    sortBy?: "priority" | "createdAt";
  }
) {
  const limit = Math.max(1, Math.min(100, opts?.limit ?? 10));
  const take = limit + 1;
  const sortBy = opts?.sortBy ?? "createdAt";

  const orderBy =
    sortBy === "priority"
      ? { priorityScore: "desc" as const }
      : { createdAt: "desc" as const };

  const leads = await prisma.lead.findMany({
    where: { campaignId },
    orderBy,
    take,
    ...(opts?.cursor ? { cursor: { id: opts.cursor }, skip: 1 } : {}),
  });

  const hasMore = leads.length === take;
  const items = hasMore ? leads.slice(0, -1) : leads;
  const nextCursor =
    hasMore && items.length > 0 ? items[items.length - 1].id : null;

  return { items, nextCursor };
}

export async function updateLeadPriority(input: unknown) {
  const { leadId, score } = validateOrThrow(priorityScoreSchema, input);
  return await prisma.lead.update({
    where: { id: leadId },
    data: { priorityScore: score },
  });
}

export async function updateLead(leadId: unknown, data: unknown) {
  const validatedId = validateOrThrow(leadIdSchema, leadId);
  const validated = validateOrThrow(updateLeadSchema, data);

  const updates: Partial<Record<string, unknown>> = {};
  if (validated.name !== undefined) updates.name = validated.name;
  if (validated.email !== undefined) updates.email = validated.email;
  if (validated.phone !== undefined) updates.phone = validated.phone;
  if (validated.priorityScore !== undefined)
    updates.priorityScore = validated.priorityScore;
  if (validated.status !== undefined) updates.status = validated.status;

  return await prisma.lead.update({
    where: { id: validatedId },
    data: updates,
  });
}

export async function deleteLead(leadId: unknown) {
  const validatedId = validateOrThrow(leadIdSchema, leadId);
  return await prisma.lead.delete({ where: { id: validatedId } });
}

export async function getLeadSignupTimeSeries(input: unknown) {
  const { campaignId, days = 30 } = validateOrThrow(
    leadSignupTimeSeriesSchema,
    input
  );
  const isHourly = days === 1;

  // Calculate date range in UTC to match database timestamps
  const end = new Date();
  end.setUTCHours(23, 59, 59, 999);

  const start = new Date();
  if (isHourly) {
    // For 24h view, go back 24 hours from now
    start.setTime(end.getTime() - 24 * 60 * 60 * 1000);
  } else {
    start.setUTCDate(end.getUTCDate() - (days - 1));
    start.setUTCHours(0, 0, 0, 0);
  }

  const leads = await prisma.lead.findMany({
    where: {
      campaignId,
      createdAt: { gte: start, lte: end },
    },
    select: { createdAt: true },
    orderBy: { createdAt: "asc" },
  });

  if (isHourly) {
    // Group by hour for 24h view
    const countsByHour = new Map<string, number>();
    leads.forEach((lead) => {
      // Format as "YYYY-MM-DD HH:00"
      const hourKey = lead.createdAt.toISOString().slice(0, 13) + ":00";
      countsByHour.set(hourKey, (countsByHour.get(hourKey) || 0) + 1);
    });

    // Fill in missing hours with 0
    const series = [];
    const current = new Date(start);
    for (let i = 0; i < 24; i++) {
      const hourStr = current.toISOString().slice(0, 13) + ":00";
      series.push({
        date: hourStr,
        signups: countsByHour.get(hourStr) || 0,
      });
      current.setUTCHours(current.getUTCHours() + 1);
    }
    return series;
  } else {
    // Group by date for weekly/monthly view
    const countsByDate = new Map<string, number>();
    leads.forEach((lead) => {
      const date = lead.createdAt.toISOString().slice(0, 10);
      countsByDate.set(date, (countsByDate.get(date) || 0) + 1);
    });

    // Fill in missing dates with 0
    const series = [];
    const current = new Date(start);
    for (let i = 0; i < days; i++) {
      const dateStr = current.toISOString().slice(0, 10);
      series.push({
        date: dateStr,
        signups: countsByDate.get(dateStr) || 0,
      });
      current.setUTCDate(current.getUTCDate() + 1);
    }
    return series;
  }
}
