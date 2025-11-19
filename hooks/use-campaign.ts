"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  Campaign,
  CreateCampaignInput,
  PaginatedCampaignResponse,
  UpdateCampaignInput,
} from "@/types/campaign.type";
import {
  createCampaign,
  getCampaignById,
  listUserCampaignsPaged,
  updateCampaign,
  deleteCampaign,
} from "@/actions/campaign.actions";

export function useCampaigns(params?: {
  userId?: string;
  q?: string;
  campaignType?: string;
  limit?: number;
  cursor?: string | null;
}) {
  const { userId, q, campaignType, limit = 10, cursor } = params ?? {};

  return useQuery<PaginatedCampaignResponse>({
    queryKey: ["campaigns", { userId, q, campaignType, limit, cursor }],
    queryFn: async () => {
      if (!userId) return { items: [], nextCursor: null };
      const res = await listUserCampaignsPaged(userId, {
        limit,
        cursor,
        q,
        campaignType,
      });

      const items = res.items.map((c) => ({
        ...c,
        createdAt: new Date(c.createdAt).toISOString(),
        updatedAt: new Date(c.updatedAt).toISOString(),
      }));
      return { items, nextCursor: res.nextCursor };
    },
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: true,
  });
}

export function useCampaignById(id?: string) {
  return useQuery<Campaign | null>({
    queryKey: ["campaign", id],
    queryFn: async () => {
      if (!id) return null;
      const res = await getCampaignById(id);
      if (!res) return null;
      return {
        ...res,
        createdAt: new Date(res.createdAt).toISOString(),
        updatedAt: new Date(res.updatedAt).toISOString(),
      } as Campaign;
    },
    enabled: !!id,
  });
}

export function useCreateCampaign() {
  const qc = useQueryClient();
  return useMutation<Campaign, Error, CreateCampaignInput>({
    mutationFn: async (params) => {
      const res = await createCampaign(params);
      return {
        ...res,
        createdAt: new Date(res.createdAt).toISOString(),
        updatedAt: new Date(res.updatedAt).toISOString(),
      } as Campaign;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["campaigns"], exact: false });
      qc.setQueryData(["campaign", data.id], data);
    },
  });
}

export function useUpdateCampaign() {
  const qc = useQueryClient();
  type UpdateContext = {
    previousList?: PaginatedCampaignResponse | undefined;
    previousItem?: Campaign | undefined;
  };
  return useMutation<
    Campaign,
    Error,
    { id: string; data: UpdateCampaignInput },
    UpdateContext
  >({
    mutationFn: async ({ id, data }) => {
      const res = await updateCampaign(id, data);
      return {
        ...res,
        createdAt: new Date(res.createdAt).toISOString(),
        updatedAt: new Date(res.updatedAt).toISOString(),
      } as Campaign;
    },
    onMutate: async ({ id, data }) => {
      await qc.cancelQueries({ queryKey: ["campaigns"] });
      const previousList = qc.getQueryData<
        PaginatedCampaignResponse | undefined
      >(["campaigns"]);
      const previousItem = qc.getQueryData<Campaign | undefined>([
        "campaign",
        id,
      ]);

      // optimistic update for single campaign
      qc.setQueryData<Campaign | undefined>(
        ["campaign", id],
        (old) => ({ ...(old ?? {}), ...data } as Campaign)
      );

      // optimistic update in lists
      qc.setQueryData<PaginatedCampaignResponse | undefined>(
        ["campaigns"],
        (old) => {
          if (!old) return old;
          const items = old.items.map((it) =>
            it.id === id ? ({ ...it, ...data } as Campaign) : it
          );
          return { ...old, items } as PaginatedCampaignResponse;
        }
      );

      return { previousList, previousItem };
    },
    onError: (err, variables, context) => {
      if (context?.previousList)
        qc.setQueryData(["campaigns"], context.previousList);
      if (context?.previousItem)
        qc.setQueryData(["campaign", variables.id], context.previousItem);
    },
    onSettled: (_data, _err, variables) => {
      qc.invalidateQueries({ queryKey: ["campaigns"], exact: false });
      qc.invalidateQueries({ queryKey: ["campaign", variables.id] });
    },
  });
}

export function useDeleteCampaign() {
  const qc = useQueryClient();
  type DeleteContext = { previous?: PaginatedCampaignResponse | undefined };
  return useMutation<string, Error, string, DeleteContext>({
    mutationFn: async (id) => {
      const res = await deleteCampaign(id);
      return res.id;
    },
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ["campaigns"] });
      const previous = qc.getQueryData<PaginatedCampaignResponse | undefined>([
        "campaigns",
      ]);

      qc.setQueryData<PaginatedCampaignResponse | undefined>(
        ["campaigns"],
        (old) => {
          if (!old) return old;
          return {
            ...old,
            items: old.items.filter((it) => it.id !== id),
          } as PaginatedCampaignResponse;
        }
      );

      qc.removeQueries({ queryKey: ["campaign", id] });
      return { previous };
    },
    onError: (err, id, context) => {
      if (context?.previous) qc.setQueryData(["campaigns"], context.previous);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["campaigns"], exact: false });
    },
  });
}

export default {} as const;
