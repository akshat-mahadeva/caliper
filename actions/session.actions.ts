"use server";

import { prisma } from "@/lib/db";
import { validateOrThrow } from "@/lib/validations";
import {
  createSessionSchema,
  updateSessionLeadSchema,
} from "@/lib/validations";

export async function createSession(input: unknown) {
  const validated = validateOrThrow(createSessionSchema, input);
  const session = await prisma.session.create({
    data: {
      campaignId: validated.campaignId,
      device: validated.device,
      userAgent: validated.userAgent,
      referrer: validated.referrer,
      utmSource: validated.utmSource,
      utmMedium: validated.utmMedium,
      utmCampaign: validated.utmCampaign,
    },
  });
  return session;
}

export async function getSessionsByCampaign(
  campaignId: string,
  opts?: { limit?: number; cursor?: string | null }
) {
  const limit = Math.max(1, Math.min(100, opts?.limit ?? 10));
  const take = limit + 1;

  const sessions = await prisma.session.findMany({
    where: { campaignId },
    orderBy: { createdAt: "desc" },
    take,
    ...(opts?.cursor ? { cursor: { id: opts.cursor }, skip: 1 } : {}),
  });

  const hasMore = sessions.length === take;
  const items = hasMore ? sessions.slice(0, -1) : sessions;
  const nextCursor =
    hasMore && items.length > 0 ? items[items.length - 1].id : null;

  return { items, nextCursor };
}

export async function getSessionStats(campaignId: string) {
  const sessions = await prisma.session.findMany({
    where: { campaignId },
    select: { device: true, referrer: true, utmSource: true },
  });

  // Aggregate devices
  const deviceMap = new Map<string, number>();
  sessions.forEach((s) => {
    const device = s.device || "Unknown";
    deviceMap.set(device, (deviceMap.get(device) || 0) + 1);
  });

  // Aggregate referrers
  const referrerMap = new Map<string, number>();
  sessions.forEach((s) => {
    const referrer = s.referrer || "Direct";
    referrerMap.set(referrer, (referrerMap.get(referrer) || 0) + 1);
  });

  // Aggregate UTM sources
  const utmMap = new Map<string, number>();
  sessions.forEach((s) => {
    const utm = s.utmSource || "None";
    utmMap.set(utm, (utmMap.get(utm) || 0) + 1);
  });

  return {
    devices: Array.from(deviceMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
    referrers: Array.from(referrerMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
    utmSources: Array.from(utmMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
    totalSessions: sessions.length,
  };
}

export async function updateSessionLead(input: unknown) {
  const { sessionId, leadId } = validateOrThrow(updateSessionLeadSchema, input);
  return await prisma.session.update({
    where: { id: sessionId },
    data: { leadId },
  });
}
