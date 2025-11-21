import { z } from "zod";

// Send Email Schema
export const sendEmailSchema = z.object({
  to: z.string().email("Invalid recipient email address"),
  subject: z.string().min(1, "Subject is required").max(200),
  htmlBody: z.string().optional(),
  textBody: z.string().optional(),
});

// List Emails Schema
export const listEmailsSchema = z.object({
  q: z.string().optional(),
  pageToken: z.string().optional(),
  labelIds: z.array(z.string()).optional(),
  maxResults: z.number().int().min(1).max(100).optional(),
});

// Email ID Schema
export const emailIdSchema = z.string().min(1, "Email ID is required");

// Email Format Schema
export const emailFormatSchema = z.enum(["full", "metadata", "minimal"]);

// Modify Labels Schema
export const modifyLabelsSchema = z.object({
  messageId: z.string().min(1),
  addLabelIds: z.array(z.string()).optional(),
  removeLabelIds: z.array(z.string()).optional(),
});

// Export inferred types
export type SendEmailInput = z.infer<typeof sendEmailSchema>;
export type ListEmailsInput = z.infer<typeof listEmailsSchema>;
export type ModifyLabelsInput = z.infer<typeof modifyLabelsSchema>;
