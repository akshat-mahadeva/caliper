"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Send } from "lucide-react";
import { useSendEmail } from "@/hooks/use-gmail";

export default function ComposeEmail() {
  const [open, setOpen] = useState(false);
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const { mutateAsync: sendEmail, isPending } = useSendEmail();

  async function handleSend() {
    if (!to || !subject || !body) return;
    try {
      await sendEmail({
        to,
        subject,
        htmlBody: body,
      });
      setOpen(false);
      setTo("");
      setSubject("");
      setBody("");
    } catch (err) {
      console.error("Failed to send email", err);
    }
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>Compose</Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>New Email</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Input
              placeholder="To"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
            <Input
              placeholder="Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
            <Textarea
              rows={6}
              placeholder="Write your message..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
            <Button
              onClick={handleSend}
              disabled={isPending}
              className="flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              {isPending ? "Sending..." : "Send"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
