"use client";

import React, { useState } from "react";
import { CardContent } from "@/components/ui/card";
import type { GmailMessage } from "@/types/google-email.type";
import { Button } from "@/components/ui/button";
import { Reply } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useSendEmail } from "@/hooks/use-gmail";

interface EmailListProps {
  emails: GmailMessage[];
  isLoading: boolean;
  error: unknown;
}

export default function EmailList({
  emails,
  isLoading,
  error,
}: EmailListProps) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyTo, setReplyTo] = useState("");
  const [replyBody, setReplyBody] = useState("");
  const { mutateAsync: sendEmail, isPending } = useSendEmail();

  async function handleReply() {
    if (!replyTo || !replyBody) return;
    try {
      await sendEmail({
        to: replyTo,
        subject: "Re: Your email",
        textBody: replyBody,
      });
      setReplyOpen(false);
      setReplyBody("");
      setReplyTo("");
    } catch (err) {
      console.error("Failed to send reply", err);
    }
  }

  if (isLoading)
    return (
      <CardContent className="p-6 text-center text-sm text-muted-foreground">
        Loading emails...
      </CardContent>
    );

  if (error)
    return (
      <CardContent className="p-6 text-center text-sm text-destructive">
        Failed to load emails.
      </CardContent>
    );

  if (!emails.length)
    return (
      <CardContent className="p-6 text-center text-sm text-muted-foreground">
        No emails found.
      </CardContent>
    );

  return (
    <CardContent className="divide-y divide-border">
      {emails.map((email) => {
        const subject =
          email.payload?.headers?.find((h) => h.name === "Subject")?.value ??
          "(No subject)";
        const from =
          email.payload?.headers?.find((h) => h.name === "From")?.value ??
          "Unknown sender";

        return (
          <div
            key={email.id}
            className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors"
          >
            <div>
              <div className="font-medium text-sm">{subject}</div>
              <div className="text-xs text-muted-foreground">{from}</div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setReplyTo(from);
                setReplyOpen(true);
              }}
            >
              <Reply className="w-4 h-4 mr-1" /> Reply
            </Button>
          </div>
        );
      })}

      <Dialog open={replyOpen} onOpenChange={setReplyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reply to {replyTo}</DialogTitle>
          </DialogHeader>
          <Textarea
            placeholder="Type your reply..."
            rows={5}
            value={replyBody}
            onChange={(e) => setReplyBody(e.target.value)}
          />
          <Button onClick={handleReply} disabled={isPending} className="mt-3">
            {isPending ? "Sending..." : "Send Reply"}
          </Button>
        </DialogContent>
      </Dialog>
    </CardContent>
  );
}
