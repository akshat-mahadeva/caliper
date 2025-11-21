// actions/google-email.ts
"use server";

import { getAccessToken } from "./user.actions";
import { validateOrThrow } from "@/lib/validations";
import {
  sendEmailSchema,
  listEmailsSchema,
  emailIdSchema,
  emailFormatSchema,
  modifyLabelsSchema,
} from "@/lib/validations";
import type {
  GmailMessage,
  GmailListResponse,
  SendEmailResponse,
  GmailLabel,
  PaginatedEmailResponse,
} from "@/types/google-email.type";

const GMAIL_API_BASE =
  process.env.GOOGLE_GMAIL_API ||
  "https://gmail.googleapis.com/gmail/v1/users/me";

/** helper: base64url encode */
function base64UrlEncode(input: string) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

/** Send email (POST /messages/send) */
export async function sendEmail(input: unknown): Promise<SendEmailResponse> {
  const { to, subject, htmlBody, textBody } = validateOrThrow(
    sendEmailSchema,
    input
  );
  const accessToken = await getAccessToken();

  const message = [
    `To: ${to}`,
    `Subject: ${subject}`,
    `MIME-Version: 1.0`,
    `Content-Type: text/html; charset="UTF-8"`,
    ``,
    htmlBody ?? textBody ?? "",
  ].join("\r\n");

  const raw = base64UrlEncode(message);

  const res = await fetch(`${GMAIL_API_BASE}/messages/send`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ raw }),
  });

  if (!res.ok) {
    const body = await res.text();
    console.error("Gmail send failed:", res.status, body);
    throw new Error(`Failed to send email: ${res.status}`);
  }

  return res.json();
}

/** List messages (returns detailed messages with pagination) */
export async function listEmails(
  params?: unknown
): Promise<PaginatedEmailResponse> {
  const validated = params
    ? validateOrThrow(listEmailsSchema, params)
    : undefined;
  const token = await getAccessToken();

  // 1) list message ids
  const listUrl = new URL(`${GMAIL_API_BASE}/messages`);
  if (validated?.q) listUrl.searchParams.set("q", validated.q);
  if (validated?.labelIds)
    listUrl.searchParams.set("labelIds", validated.labelIds.join(","));
  if (validated?.pageToken)
    listUrl.searchParams.set("pageToken", validated.pageToken);
  if (validated?.maxResults)
    listUrl.searchParams.set("maxResults", String(validated.maxResults));

  const listRes = await fetch(listUrl.toString(), {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!listRes.ok) {
    const txt = await listRes.text();
    console.error("listEmails list failed:", listRes.status, txt);
    throw new Error(`Failed to list emails: ${listRes.status}`);
  }

  const listJson: GmailListResponse = await listRes.json();
  const ids = listJson.messages ?? [];

  // 2) fetch each message details in parallel (limit for safety)
  const limit = validated?.maxResults ?? 10;
  const slice = ids.slice(0, limit);

  const details = await Promise.all(
    slice.map(async (m) => {
      const res = await fetch(
        `${GMAIL_API_BASE}/messages/${m.id}?format=metadata&metadataHeaders=From&metadataHeaders=Subject`,
        {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }
      );
      if (!res.ok) {
        const txt = await res.text();
        console.error(`Failed to fetch message ${m.id}:`, res.status, txt);
        // return a minimal fallback so UI can show something
        return {
          id: m.id,
          threadId: m.threadId,
          snippet: "(failed to load)",
        } as GmailMessage;
      }
      return res.json() as Promise<GmailMessage>;
    })
  );

  return {
    messages: details,
    nextPageToken: listJson.nextPageToken,
  };
}

/** get full message by id */
export async function getEmailById(
  messageId: unknown,
  format: unknown = "full"
): Promise<GmailMessage> {
  const validatedId = validateOrThrow(emailIdSchema, messageId);
  const validatedFormat = validateOrThrow(emailFormatSchema, format);
  const token = await getAccessToken();
  const res = await fetch(
    `${GMAIL_API_BASE}/messages/${messageId}?format=${format}`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );

  if (!res.ok) {
    const txt = await res.text();
    console.error("getEmailById failed:", res.status, txt);
    throw new Error("Failed to fetch email by id");
  }
  return res.json();
}

/** Get Gmail labels for the user */
export async function getLabels(): Promise<GmailLabel[]> {
  const token = await getAccessToken();
  const res = await fetch(`${GMAIL_API_BASE}/labels`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok) {
    const txt = await res.text();
    console.error("getLabels failed:", res.status, txt);
    throw new Error("Failed to fetch Gmail labels");
  }
  const json = await res.json();
  return json.labels ?? [];
}

/** Modify labels on a message (add/remove) */
export async function modifyMessageLabels(params: unknown): Promise<void> {
  const validated = validateOrThrow(modifyLabelsSchema, params);
  const token = await getAccessToken();
  const res = await fetch(
    `${GMAIL_API_BASE}/messages/${validated.messageId}/modify`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        addLabelIds: validated.addLabelIds ?? [],
        removeLabelIds: validated.removeLabelIds ?? [],
      }),
    }
  );

  if (!res.ok) {
    const txt = await res.text();
    console.error("modifyMessageLabels failed:", res.status, txt);
    throw new Error("Failed to modify message labels");
  }
}

/** Mark a message as read (remove UNREAD label) */
export async function markAsRead(messageId: unknown): Promise<void> {
  const validatedId = validateOrThrow(emailIdSchema, messageId);
  // Most accounts use "UNREAD" label; remove it.
  await modifyMessageLabels({
    messageId: validatedId,
    removeLabelIds: ["UNREAD"],
  });
}

/** Convenience search wrapper — returns full metadata for top results */
export async function searchEmails(params?: unknown): Promise<GmailMessage[]> {
  const validated = params
    ? validateOrThrow(listEmailsSchema, params)
    : undefined;
  // re-use listEmails (which already gets metadata headers)
  const result = await listEmails(validated);
  return result.messages;
}
