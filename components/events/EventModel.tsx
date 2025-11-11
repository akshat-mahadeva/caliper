"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useEventById, useUpdateEvent } from "@/hooks/use-calendar";
import { Loader2 } from "lucide-react";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  eventId: string;
};

export default function EventModal({ open, onOpenChange, eventId }: Props) {
  const { data: event, isLoading } = useEventById(eventId);
  const updateMut = useUpdateEvent();
  const [desc, setDesc] = useState<string>("");
  const [saving, setSaving] = useState(false);

  // Initialize description when modal opens (avoids immediate setState at mount)
  useEffect(() => {
    if (open) {
      setDesc(event?.description ?? "");
    }
  }, [open, event?.description]);

  async function handleSave() {
    if (!eventId) return;
    setSaving(true);
    try {
      await updateMut.mutateAsync({
        eventId,
        updates: { description: desc },
        summary: "",
        start: "",
        end: "",
      });
      // close modal after save
      onOpenChange(false);
    } catch (err) {
      console.error("Update failed", err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{event?.summary ?? "Event details"}</DialogTitle>
          <DialogDescription>
            View and update event details below.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="py-6 flex justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-sm text-muted-foreground">
              {event?.start?.dateTime
                ? new Date(event.start.dateTime).toLocaleString()
                : "All day"}
            </div>

            <div>
              <label className="text-sm block mb-1">Description</label>
              <Input
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Add a description"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : "Save"}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
