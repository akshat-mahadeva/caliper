"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Code, Copy } from "lucide-react";
import { toast } from "sonner";

interface SingleCampaignAPIDialogProps {
  campaignId: string;
  publicId: string;
}

export default function SingleCampaignAPIDialog({
  campaignId,
  publicId,
}: SingleCampaignAPIDialogProps) {
  const [open, setOpen] = useState(false);

  const apiSnippet = `// ElevenLabs Campaign Integration
const campaignId = "${campaignId}";
const publicId = "${publicId}";

// Track session on page load
await fetch("/api/sessions", {
  method: "POST",
  body: JSON.stringify({
    campaignId,
    device: navigator.userAgent,
    referrer: document.referrer,
  })
});`;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Code className="h-4 w-4" />
          API Integration
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>API Integration</DialogTitle>
          <DialogDescription>
            Use this code to integrate session tracking with your campaign
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label className="text-sm font-medium">Campaign ID</Label>
            <div className="flex items-center gap-2 mt-1">
              <Input
                value={campaignId}
                readOnly
                className="font-mono text-sm"
              />
              <Button
                size="sm"
                variant="outline"
                onClick={() => copyToClipboard(campaignId)}
              >
                <Copy className="h-3 w-3" />
              </Button>
            </div>
          </div>
          <div>
            <Label className="text-sm font-medium">Public ID</Label>
            <div className="flex items-center gap-2 mt-1">
              <Input value={publicId} readOnly className="font-mono text-sm" />
              <Button
                size="sm"
                variant="outline"
                onClick={() => copyToClipboard(publicId)}
              >
                <Copy className="h-3 w-3" />
              </Button>
            </div>
          </div>
          <div>
            <Label className="text-sm font-medium">Code Snippet</Label>
            <div className="relative mt-1">
              <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto">
                <code>{apiSnippet}</code>
              </pre>
              <Button
                size="sm"
                variant="outline"
                className="absolute top-2 right-2"
                onClick={() => copyToClipboard(apiSnippet)}
              >
                <Copy className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
