// @/actions/google-email.ts
"use server";

import { getAccessToken } from "./user.actions";
import type {
  SendEmailParams,
  SendEmailResponse,
} from "@/types/google-email.type";

const GMAIL_API = process.env.GOOGLE_GMAIL_API!;

export async function sendEmail({
  to,
  subject,
  htmlBody,
  textBody,
}: SendEmailParams): Promise<SendEmailResponse> {
  const accessToken = await getAccessToken();

  // Build email as RFC 2822 base64url encoded
  const raw = btoa(
    `To: ${to}\r\n` +
      `Subject: ${subject}\r\n` +
      "Content-Type: text/html; charset=UTF-8\r\n\r\n" +
      `${htmlBody || textBody}`
  )
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  const res = await fetch(GMAIL_API, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ raw }),
  });

  if (!res.ok) throw new Error("Failed to send email");
  return res.json();
}
