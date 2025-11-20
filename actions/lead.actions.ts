"use server";

import { prisma } from "@/lib/db";
import type { CreateLeadInput, UpdateLeadInput } from "@/types/lead.type";

export async function createLead(input: CreateLeadInput) {
  const lead = await prisma.lead.create({
    data: {
      campaignId: input.campaignId,
      name: input.name,
      email: input.email,
      phone: input.phone,
      priorityScore: input.priorityScore ?? 0,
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

export async function updateLeadPriority(leadId: string, score: number) {
  return await prisma.lead.update({
    where: { id: leadId },
    data: { priorityScore: score },
  });
}

export async function updateLead(leadId: string, data: UpdateLeadInput) {
  const updates: Partial<Record<string, unknown>> = {};
  if (data.name !== undefined) updates.name = data.name;
  if (data.email !== undefined) updates.email = data.email;
  if (data.phone !== undefined) updates.phone = data.phone;
  if (data.priorityScore !== undefined)
    updates.priorityScore = data.priorityScore;
  if (data.status !== undefined) updates.status = data.status;

  return await prisma.lead.update({
    where: { id: leadId },
    data: updates,
  });
}

export async function deleteLead(leadId: string) {
  return await prisma.lead.delete({ where: { id: leadId } });
}
