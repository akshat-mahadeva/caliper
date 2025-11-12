// @/tools/gmail.tools.ts

import {
  sendEmail,
  listEmails,
  getEmailById,
  getLabels,
  modifyMessageLabels,
  markAsRead,
  searchEmails,
} from "@/actions/google-email";
import type { SendEmailParams } from "@/types/google-email.type";
import { z } from "zod";
import { tool } from "ai";

export const gmailTools = {
  sendEmail: tool({
    description: "Send an email via Gmail API.",
    inputSchema: z.object({
      to: z.string(),
      subject: z.string(),
      htmlBody: z.string().optional(),
      textBody: z.string().optional(),
    }),
    needsApproval: false,
    async execute(params: SendEmailParams) {
      return await sendEmail(params);
    },
  }),

  listEmails: tool({
    description:
      "List top email threads (metadata). Returns up to top 8 by default.",
    inputSchema: z.object({
      q: z.string().optional(),
      labelIds: z.array(z.string()).optional(),
      pageToken: z.string().optional(),
      maxResults: z.number().int().optional(),
    }),
    needsApproval: false,
    async execute(params: {
      q?: string;
      labelIds?: string[];
      pageToken?: string;
      maxResults?: number;
    }) {
      const opts = { ...params };
      if (!opts.maxResults) opts.maxResults = 8;
      return await listEmails(opts);
    },
  }),

  getEmailById: tool({
    description: "Get full email by id.",
    inputSchema: z.object({
      messageId: z.string(),
      format: z.enum(["full", "metadata", "minimal"]).optional(),
    }),
    needsApproval: false,
    async execute(params: {
      messageId: string;
      format?: "full" | "metadata" | "minimal";
    }) {
      return await getEmailById(params.messageId, params.format ?? "full");
    },
  }),

  getLabels: tool({
    description: "List Gmail labels for the authenticated user.",
    inputSchema: z.object({}),
    needsApproval: false,
    async execute() {
      return await getLabels();
    },
  }),

  modifyMessageLabels: tool({
    description: "Add or remove labels on a message.",
    inputSchema: z.object({
      messageId: z.string(),
      addLabelIds: z.array(z.string()).optional(),
      removeLabelIds: z.array(z.string()).optional(),
    }),
    needsApproval: false,
    async execute(params: {
      messageId: string;
      addLabelIds?: string[];
      removeLabelIds?: string[];
    }) {
      await modifyMessageLabels(params);
      return { success: true };
    },
  }),

  markAsRead: tool({
    description: "Mark a message as read (remove UNREAD label).",
    inputSchema: z.object({ messageId: z.string() }),
    needsApproval: false,
    async execute({ messageId }: { messageId: string }) {
      await markAsRead(messageId);
      return { success: true };
    },
  }),

  searchEmails: tool({
    description:
      "Search emails using Gmail query syntax and return top results (metadata).",
    inputSchema: z.object({
      q: z.string().optional(),
      maxResults: z.number().int().optional(),
    }),
    needsApproval: false,
    async execute(params: { q?: string; maxResults?: number }) {
      const opts = { ...params };
      if (!opts.maxResults) opts.maxResults = 8;
      return await searchEmails({ q: opts.q, maxResults: opts.maxResults });
    },
  }),
};
