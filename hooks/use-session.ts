"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  Session,
  SessionStats,
  CreateSessionInput,
  PaginatedSessionResponse,
} from "@/types/session.type";
import {
  createSession,
  getSessionsByCampaign,
  getSessionStats,
} from "@/actions/session.actions";

export function useSessions(params?: {
  campaignId?: string;
  limit?: number;
  cursor?: string | null;
}) {
  const { campaignId, limit = 10, cursor } = params ?? {};

  return useQuery<PaginatedSessionResponse>({
    queryKey: ["sessions", { campaignId, limit, cursor }],
    queryFn: async () => {
      if (!campaignId) return { items: [], nextCursor: null };
      const res = await getSessionsByCampaign(campaignId, { limit, cursor });
      const items = res.items.map((s) => ({
        ...s,
        createdAt: new Date(s.createdAt).toISOString(),
      }));
      return { items, nextCursor: res.nextCursor };
    },
    enabled: !!campaignId,
    staleTime: 1000 * 60 * 2,
  });
}

export function useSessionStats(campaignId?: string) {
  return useQuery<SessionStats>({
    queryKey: ["session-stats", campaignId],
    queryFn: async () => {
      if (!campaignId)
        return {
          devices: [],
          referrers: [],
          utmSources: [],
          totalSessions: 0,
        };
      return await getSessionStats(campaignId);
    },
    enabled: !!campaignId,
    staleTime: 1000 * 60 * 5,
  });
}

export function useCreateSession() {
  const qc = useQueryClient();
  return useMutation<Session, Error, CreateSessionInput>({
    mutationFn: async (params) => {
      const res = await createSession(params);
      return {
        ...res,
        createdAt: new Date(res.createdAt).toISOString(),
      } as Session;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["sessions"], exact: false });
      qc.invalidateQueries({ queryKey: ["session-stats"], exact: false });
      qc.invalidateQueries({ queryKey: ["campaign-analytics"], exact: false });
    },
  });
}

export default {} as const;
