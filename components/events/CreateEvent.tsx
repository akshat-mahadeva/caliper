"use client";

import React, { useState, useTransition } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Image from "next/image";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar24 } from "@/components/events/Calendar24";
import { useCreateEvent } from "@/hooks/use-calendar";
import { useUser } from "@/hooks/use-user";

// ✅ shadcn form components
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";

const formSchema = z.object({
  summary: z.string().min(3, "Event title must be at least 3 characters"),
  description: z.string().optional(),
  startDate: z.date(),
  startTime: z.string().min(1, "Start time is required"),
  endDate: z.date(),
  endTime: z.string().min(1, "End time is required"),
  attendees: z.string().optional(),
  sendCustomEmail: z.boolean().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function CreateEvent() {
  const { user } = useUser();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const createMutation = useCreateEvent();

  const now = new Date();
  const nextHour = new Date(now.getTime() + 60 * 60 * 1000);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      summary: "",
      description: "",
      startDate: now,
      startTime: `${String(now.getHours()).padStart(2, "0")}:${String(
        now.getMinutes()
      ).padStart(2, "0")}`,
      endDate: nextHour,
      endTime: `${String(nextHour.getHours()).padStart(2, "0")}:${String(
        nextHour.getMinutes()
      ).padStart(2, "0")}`,
      attendees: "",
      sendCustomEmail: false,
    },
  });

  function makeIso(date?: Date, time?: string) {
    if (!date || !time) return null;
    const [hh, mm] = time.split(":");
    const d = new Date(date);
    d.setHours(Number(hh), Number(mm), 0, 0);
    return d.toISOString();
  }

  const onSubmit = (values: FormValues) => {
    startTransition(async () => {
      const startIso = makeIso(values.startDate, values.startTime)!;
      const endIso = makeIso(values.endDate, values.endTime)!;
      const attendeeEmails = (values.attendees || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      try {
        await createMutation.mutateAsync({
          summary: values.summary,
          description: values.description,
          start: startIso,
          end: endIso,
          attendees: attendeeEmails,
          sendCustomEmail: !!values.sendCustomEmail,
        });
        form.reset();
        setOpen(false);
      } catch (err) {
        console.error("Create event failed:", err);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="default">Create Event</Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create Event</DialogTitle>
        </DialogHeader>

        {user && (
          <div className="flex items-center bg-accent/60 p-2 rounded-lg gap-3 mb-3">
            <Image
              src={user.picture}
              alt={user.name}
              width={40}
              height={40}
              className="rounded-full"
            />
            <div>
              <div className="text-sm font-medium">{user.name}</div>
              <div className="text-xs text-muted-foreground">{user.email}</div>
            </div>
          </div>
        )}

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 py-2"
          >
            <FormField
              control={form.control}
              name="summary"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Event Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter event title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Optional description" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Start & End Dates */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Date</FormLabel>
                    <FormControl>
                      <Calendar24
                        idPrefix="start"
                        date={field.value}
                        onDateChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="startTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Time</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Date</FormLabel>
                    <FormControl>
                      <Calendar24
                        idPrefix="end"
                        date={field.value}
                        onDateChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="endTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Time</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="attendees"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Attendees (comma separated)</FormLabel>
                  <FormControl>
                    <Input placeholder="a@x.com, b@y.com" {...field} />
                  </FormControl>
                  <FormDescription>
                    Enter multiple emails separated by commas.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="sendCustomEmail"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-3">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <FormLabel className="text-sm font-normal">
                    Send custom email to attendees
                  </FormLabel>
                </FormItem>
              )}
            />

            <DialogFooter className="flex justify-end gap-2 pt-2">
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button
                type="submit"
                disabled={isPending || createMutation.isPending}
              >
                {isPending || createMutation.isPending
                  ? "Creating..."
                  : "Create Event"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
