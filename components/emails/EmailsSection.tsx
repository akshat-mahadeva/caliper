"use client";

import React, { useState } from "react";
import ComposeEmail from "./ComposeEmail";
import EmailList from "./EmailList";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
} from "@/components/ui/pagination";
import Image from "next/image";
import { useEmails } from "@/hooks/use-gmail";

export default function EmailsSection() {
  const [pageToken, setPageToken] = useState<string | undefined>(undefined);
  const [pageHistory, setPageHistory] = useState<string[]>([]);

  const { data, isLoading, error } = useEmails({
    labelIds: ["INBOX"],
    maxResults: 10,
    pageToken,
  });

  const emails = data?.messages ?? [];
  const nextPageToken = data?.nextPageToken;
  const hasPrevious = pageHistory.length > 0;
  const hasNext = !!nextPageToken;

  const handlePrevious = () => {
    if (pageHistory.length > 0) {
      const newHistory = [...pageHistory];
      const previousToken = newHistory.pop();
      setPageHistory(newHistory);
      setPageToken(previousToken);
    }
  };

  const handleNext = () => {
    if (nextPageToken) {
      setPageHistory([...pageHistory, pageToken || ""]);
      setPageToken(nextPageToken);
    }
  };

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

      {!isLoading && !error && emails.length > 0 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={handlePrevious}
                className={
                  !hasPrevious
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer"
                }
              />
            </PaginationItem>
            <PaginationItem>
              <PaginationNext
                onClick={handleNext}
                className={
                  !hasNext ? "pointer-events-none opacity-50" : "cursor-pointer"
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </Card>
  );
}
