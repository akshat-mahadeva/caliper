// hooks/use-gmail.ts (client)
"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  GmailMessage,
  SendEmailParams,
  SendEmailResponse,
  PaginatedEmailResponse,
} from "@/types/google-email.type";
import { listEmails, getEmailById, sendEmail } from "@/actions/google-email";

export function useEmails(filter?: {
  q?: string;
  labelIds?: string[];
  maxResults?: number;
  pageToken?: string;
}) {
  return useQuery<PaginatedEmailResponse>({
    queryKey: ["emails", filter],
    queryFn: async () => {
      return await listEmails(filter);
    },
    staleTime: 1000 * 60 * 2,
    refetchInterval: 1000 * 60 * 2, // 🔁 auto-refetch every 2 minutes
    refetchOnWindowFocus: true, // refresh when you come back to the tab
  });
}

export function useEmailById(messageId?: string) {
  return useQuery<GmailMessage | null>({
    queryKey: ["email", messageId],
    queryFn: async () => {
      if (!messageId) return null;
      return await getEmailById(messageId);
    },
    enabled: !!messageId,
  });
}

export function useSendEmail() {
  const qc = useQueryClient();
  return useMutation<SendEmailResponse, Error, SendEmailParams>({
    mutationFn: (params) => sendEmail(params),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["emails"] }),
  });
}
