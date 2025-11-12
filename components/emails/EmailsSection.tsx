"use client";

import React from "react";
import ComposeEmail from "./ComposeEmail";
import EmailList from "./EmailList";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import Image from "next/image";
import { useEmails } from "@/hooks/use-gmail";
import type { GmailMessage } from "@/types/google-email.type";

export default function EmailsSection() {
  const {
    data: emailData = [],
    isLoading,
    error,
  } = useEmails({ labelIds: ["INBOX"], maxResults: 12 });

  // If your hook returns an array of GmailMessage (based on our latest use-gmail.ts)
  const emails: GmailMessage[] = emailData;

  // If instead your hook still returns GmailListResponse (with .messages array),
  // use this line instead:
  // const emails: GmailMessage[] = emailData?.messages ?? [];

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <CardTitle className="text-xl font-semibold flex items-center gap-2">
            <Image
              src="/logos/gmail-icon.svg"
              height={28}
              width={28}
              alt="Gmail Logo"
            />
            Gmail Inbox
          </CardTitle>
          <CardDescription>
            Unread, starred, and all emails at a glance
          </CardDescription>
        </div>
        <ComposeEmail />
      </CardHeader>

      <EmailList emails={emails} isLoading={isLoading} error={error} />
    </Card>
  );
}
