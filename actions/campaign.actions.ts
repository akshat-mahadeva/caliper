"use server";

import { prisma } from "@/lib/db";
import { nanoid } from "nanoid";
import type {
  CreateCampaignInput,
  UpdateCampaignInput,
} from "@/types/campaign.type";

export async function generateUniquePublicId(prefix = "c", length = 8) {
  // Try several times to avoid collisions
  for (let i = 0; i < 5; i++) {
    const id = nanoid(length);
    const publicId = `${prefix}_${id}`;
    const existing = await prisma.campaign.findUnique({ where: { publicId } });
    if (!existing) return publicId;
  }
  // fallback to timestamp based id
  return `${prefix}_${Date.now().toString(36)}`;
}

export async function createCampaign(input: CreateCampaignInput) {
  const publicId = await generateUniquePublicId("c", 8);

  const campaign = await prisma.campaign.create({
    data: {
      ownerId: input.ownerId,
      type: input.type ?? "chat",
      name: input.name,
      poolSize: input.poolSize ?? 0,
      aiInstructions: input.aiInstructions ?? "",
      productDetails: input.productDetails ?? "",
      endDay: input.endDay ?? 1,
      campaignType: input.campaignType ?? "BOOK_MEETING",
      customGreeting: input.customGreeting,
      productLink: input.productLink,
      brandColor: input.brandColor,
      logoUrl: input.logoUrl,
      publicId,
      status: "active",
    },
  });

  return campaign;
}

export async function getCampaignBySlug(publicId: string) {
  return await prisma.campaign.findUnique({
    where: { publicId },
    include: { leads: true },
  });
}

export async function getCampaignById(id: string) {
  return await prisma.campaign.findUnique({
    where: { id },
    include: { leads: true, meetings: true },
  });
}

export async function listUserCampaigns(userId: string) {
  return await prisma.campaign.findMany({
    where: { ownerId: userId },
    orderBy: { createdAt: "desc" },
  });
}

export async function listUserCampaignsPaged(
  userId: string,
  opts?: {
    limit?: number;
    cursor?: string | null;
    q?: string | null;
    campaignType?: string | null;
  }
) {
  const limit = Math.max(1, Math.min(100, opts?.limit ?? 10));
  const take = limit + 1; // fetch one extra to determine nextCursor

  const where: Record<string, unknown> = { ownerId: userId };
  if (opts?.campaignType) where.campaignType = opts.campaignType;
  if (opts?.q) where.name = { contains: opts.q, mode: "insensitive" };

  const campaigns = await prisma.campaign.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take,
    ...(opts?.cursor ? { cursor: { id: opts.cursor }, skip: 1 } : {}),
  });

  const hasMore = campaigns.length === take;
  const items = hasMore ? campaigns.slice(0, -1) : campaigns;
  const nextCursor =
    hasMore && items.length > 0 ? items[items.length - 1].id : null;

  return { items, nextCursor };
}

export async function updateCampaign(id: string, data: UpdateCampaignInput) {
  const updates: Partial<Record<string, unknown>> = { updatedAt: new Date() };
  if (data.name !== undefined) updates.name = data.name;
  if (data.type !== undefined) updates.type = data.type;
  if (data.poolSize !== undefined) updates.poolSize = data.poolSize;
  if (data.aiInstructions !== undefined)
    updates.aiInstructions = data.aiInstructions;
  if (data.productDetails !== undefined)
    updates.productDetails = data.productDetails;
  if (data.endDay !== undefined) updates.endDay = data.endDay;
  if (data.campaignType !== undefined) updates.campaignType = data.campaignType;
  if (data.status !== undefined) updates.status = data.status;
  if (data.customGreeting !== undefined)
    updates.customGreeting = data.customGreeting;
  if (data.productLink !== undefined) updates.productLink = data.productLink;
  if (data.brandColor !== undefined) updates.brandColor = data.brandColor;
  if (data.logoUrl !== undefined) updates.logoUrl = data.logoUrl;

  return await prisma.campaign.update({
    where: { id },
    data: updates,
  });
}

export async function deleteCampaign(id: string) {
  return await prisma.campaign.delete({ where: { id } });
}

export async function getCampaignAnalytics(campaignId: string) {
  const [leads, sessions] = await Promise.all([
    prisma.lead.findMany({ where: { campaignId } }),
    prisma.session.findMany({ where: { campaignId } }),
  ]);

  const totalLeads = leads.length;
  const totalSessions = sessions.length;
  const conversionRate =
    totalSessions > 0 ? (totalLeads / totalSessions) * 100 : 0;
  const avgPriorityScore =
    totalLeads > 0
      ? leads.reduce((sum, lead) => sum + lead.priorityScore, 0) / totalLeads
      : 0;

  return {
    totalLeads,
    totalSessions,
    conversionRate: Math.round(conversionRate * 100) / 100,
    avgPriorityScore: Math.round(avgPriorityScore * 100) / 100,
  };
}
