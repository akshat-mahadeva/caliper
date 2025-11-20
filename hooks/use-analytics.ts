"use client";

import { useQuery } from "@tanstack/react-query";
import type { CampaignAnalytics } from "@/types/campaign.type";
import { getCampaignAnalytics } from "@/actions/campaign.actions";

export function useCampaignAnalytics(campaignId?: string) {
  return useQuery<CampaignAnalytics>({
    queryKey: ["campaign-analytics", campaignId],
    queryFn: async () => {
      if (!campaignId)
        return {
          totalLeads: 0,
          totalSessions: 0,
          conversionRate: 0,
          avgPriorityScore: 0,
        };
      return await getCampaignAnalytics(campaignId);
    },
    enabled: !!campaignId,
    staleTime: 1000 * 60 * 5,
  });
}

export default {} as const;
