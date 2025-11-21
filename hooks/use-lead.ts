"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  Lead,
  CreateLeadInput,
  UpdateLeadInput,
  PaginatedLeadResponse,
} from "@/types/lead.type";
import {
  createLead,
  getLeadsByCampaign,
  updateLead,
  updateLeadPriority,
  deleteLead,
} from "@/actions/lead.actions";

export function useLeads(params?: {
  campaignId?: string;
  limit?: number;
  cursor?: string | null;
  sortBy?: "priority" | "createdAt";
}) {
  const { campaignId, limit = 10, cursor, sortBy } = params ?? {};

  return useQuery<PaginatedLeadResponse>({
    queryKey: ["leads", { campaignId, limit, cursor, sortBy }],
    queryFn: async () => {
      if (!campaignId) return { items: [], nextCursor: null };
      const res = await getLeadsByCampaign(campaignId, {
        limit,
        cursor,
        sortBy,
      });
      const items = res.items.map((l) => ({
        ...l,
        createdAt: new Date(l.createdAt).toISOString(),
      }));
      return { items, nextCursor: res.nextCursor };
    },
    enabled: !!campaignId,
    staleTime: 1000 * 60 * 2,
  });
}

export function useCreateLead() {
  const qc = useQueryClient();
  return useMutation<Lead, Error, CreateLeadInput>({
    mutationFn: async (params) => {
      const res = await createLead(params);
      return {
        ...res,
        createdAt: new Date(res.createdAt).toISOString(),
      } as Lead;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["leads"], exact: false });
      qc.invalidateQueries({ queryKey: ["campaign-analytics"], exact: false });
    },
  });
}

export function useUpdateLeadPriority() {
  const qc = useQueryClient();
  return useMutation<Lead, Error, { leadId: string; score: number }>({
    mutationFn: async ({ leadId, score }) => {
      const res = await updateLeadPriority({ leadId, score });
      return {
        ...res,
        createdAt: new Date(res.createdAt).toISOString(),
      } as Lead;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["leads"], exact: false });
      qc.invalidateQueries({ queryKey: ["campaign-analytics"], exact: false });
    },
  });
}

export function useUpdateLead() {
  const qc = useQueryClient();
  return useMutation<Lead, Error, { leadId: string; data: UpdateLeadInput }>({
    mutationFn: async ({ leadId, data }) => {
      const res = await updateLead(leadId, data);
      return {
        ...res,
        createdAt: new Date(res.createdAt).toISOString(),
      } as Lead;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["leads"], exact: false });
    },
  });
}

export function useDeleteLead() {
  const qc = useQueryClient();
  return useMutation<string, Error, string>({
    mutationFn: async (leadId) => {
      const res = await deleteLead(leadId);
      return res.id;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["leads"], exact: false });
      qc.invalidateQueries({ queryKey: ["campaign-analytics"], exact: false });
    },
  });
}

export function useLeadSignupTimeSeries(
  campaignId?: string,
  days: number = 30
) {
  return useQuery({
    queryKey: ["lead-signups-timeseries", campaignId, days],
    queryFn: async () => {
      if (!campaignId) return [];
      const { getLeadSignupTimeSeries } = await import(
        "@/actions/lead.actions"
      );
      return await getLeadSignupTimeSeries({ campaignId, days });
    },
    enabled: !!campaignId,
    staleTime: 1000 * 60 * 2,
  });
}

export default {} as const;
