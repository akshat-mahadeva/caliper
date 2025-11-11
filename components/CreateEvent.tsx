"use client";

import React from "react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";

type Props = {
  // server action passed from the parent page
  action: (formData: FormData) => Promise<void>;
};

export default function CreateEvent({ action }: Props) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="default">Create Event</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Event</DialogTitle>
        </DialogHeader>

        <form action={action} className="flex flex-col gap-3 mt-2">
          <Input
            name="summary"
            placeholder="Event title"
            className="border p-2 rounded"
            required
          />
          <Textarea
            name="description"
            placeholder="Description"
            className="border p-2 rounded"
          />
          <div className="flex gap-2">
            <Input
              type="datetime-local"
              name="start"
              className="border p-2 rounded flex-1"
              required
            />
            <Input
              type="datetime-local"
              name="end"
              className="border p-2 rounded flex-1"
              required
            />
          </div>

          <DialogFooter>
            <div className="flex w-full justify-end gap-2">
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button type="submit">Create</Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
