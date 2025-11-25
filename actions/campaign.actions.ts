"use server";

import { prisma } from "@/lib/db";
import { nanoid } from "nanoid";
import { validateOrThrow } from "@/lib/validations";
import { getCurrentUserId, requireCampaignOwnership } from "@/lib/auth";
import {
  createCampaignSchema,
  updateCampaignSchema,
  campaignIdSchema,
  publicIdSchema,
  paginationSchema,
} from "@/lib/validations";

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

export async function createCampaign(input: unknown) {
  const currentUserId = await getCurrentUserId();
  const validated = validateOrThrow(createCampaignSchema, input);

  // Ensure user can only create campaigns for themselves
  if (validated.ownerId !== currentUserId) {
    throw new Error("Unauthorized: Cannot create campaign for another user");
  }

  const publicId = await generateUniquePublicId("c", 8);

  const campaign = await prisma.campaign.create({
    data: {
      ownerId: validated.ownerId,
      type: validated.type ?? "chat",
      name: validated.name,
      poolSize: validated.poolSize ?? 0,
      aiInstructions: validated.aiInstructions ?? "",
      productDetails: validated.productDetails ?? "",
      endDay: validated.endDay ?? 1,
      campaignType: validated.campaignType ?? "BOOK_MEETING",
      customGreeting: validated.customGreeting,
      productLink: validated.productLink,
      brandColor: validated.brandColor,
      logoUrl: validated.logoUrl,
      publicId,
      status: "active",
    },
  });

  return campaign;
}

export async function getCampaignBySlug(publicId: unknown) {
  const validatedId = validateOrThrow(publicIdSchema, publicId);
  return await prisma.campaign.findUnique({
    where: { publicId: validatedId },
    include: { leads: true },
  });
}

export async function getCampaignById(id: unknown) {
  const validatedId = validateOrThrow(campaignIdSchema, id);
  await requireCampaignOwnership(validatedId);
  return await prisma.campaign.findUnique({
    where: { id: validatedId },
    include: { leads: true, meetings: true },
  });
}

export async function listUserCampaigns(userId: string) {
  const currentUserId = await getCurrentUserId();

  // Ensure user can only list their own campaigns
  if (userId !== currentUserId) {
    throw new Error("Unauthorized: Cannot list campaigns for another user");
  }

  return await prisma.campaign.findMany({
    where: { ownerId: userId },
    orderBy: { createdAt: "desc" },
  });
}

export async function listUserCampaignsPaged(userId: string, opts?: unknown) {
  const currentUserId = await getCurrentUserId();

  // Ensure user can only list their own campaigns
  if (userId !== currentUserId) {
    throw new Error("Unauthorized: Cannot list campaigns for another user");
  }

  const validated = opts ? validateOrThrow(paginationSchema, opts) : {};
  const limit = Math.max(1, Math.min(100, validated.limit ?? 10));
  const take = limit + 1; // fetch one extra to determine nextCursor

  const where: Record<string, unknown> = { ownerId: userId };
  if (validated.campaignType) where.campaignType = validated.campaignType;
  if (validated.q) where.name = { contains: validated.q, mode: "insensitive" };

  const campaigns = await prisma.campaign.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take,
    ...(validated.cursor ? { cursor: { id: validated.cursor }, skip: 1 } : {}),
  });

  const hasMore = campaigns.length === take;
  const items = hasMore ? campaigns.slice(0, -1) : campaigns;
  const nextCursor =
    hasMore && items.length > 0 ? items[items.length - 1].id : null;

  return { items, nextCursor };
}

export async function updateCampaign(id: unknown, data: unknown) {
  const validatedId = validateOrThrow(campaignIdSchema, id);
  await requireCampaignOwnership(validatedId);

  const validated = validateOrThrow(updateCampaignSchema, data);
  const updates: Partial<Record<string, unknown>> = { updatedAt: new Date() };
  if (validated.name !== undefined) updates.name = validated.name;
  if (validated.type !== undefined) updates.type = validated.type;
  if (validated.poolSize !== undefined) updates.poolSize = validated.poolSize;
  if (validated.aiInstructions !== undefined)
    updates.aiInstructions = validated.aiInstructions;
  if (validated.productDetails !== undefined)
    updates.productDetails = validated.productDetails;
  if (validated.endDay !== undefined) updates.endDay = validated.endDay;
  if (validated.campaignType !== undefined)
    updates.campaignType = validated.campaignType;
  if (validated.status !== undefined) updates.status = validated.status;
  if (validated.customGreeting !== undefined)
    updates.customGreeting = validated.customGreeting;
  if (validated.productLink !== undefined)
    updates.productLink = validated.productLink;
  if (validated.brandColor !== undefined)
    updates.brandColor = validated.brandColor;
  if (validated.logoUrl !== undefined) updates.logoUrl = validated.logoUrl;

  return await prisma.campaign.update({
    where: { id: validatedId },
    data: updates,
  });
}

export async function deleteCampaign(id: unknown) {
  const validatedId = validateOrThrow(campaignIdSchema, id);
  await requireCampaignOwnership(validatedId);
  return await prisma.campaign.delete({ where: { id: validatedId } });
}

export async function getCampaignAnalytics(campaignId: unknown) {
  const validatedId = validateOrThrow(campaignIdSchema, campaignId);
  await requireCampaignOwnership(validatedId);

  const [leads, sessions] = await Promise.all([
    prisma.lead.findMany({ where: { campaignId: validatedId } }),
    prisma.session.findMany({ where: { campaignId: validatedId } }),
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
