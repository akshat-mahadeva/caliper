"use client";

import { Eye, Trash2, MoreHorizontal, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import EventModal from "./EventModel";
import DeleteAlert from "./DeleteAlert";

interface Props {
  eventId: string;
  htmlLink?: string;
}

export default function EventActions({ eventId, htmlLink }: Props) {
  const [openModal, setOpenModal] = useState(false);
  const [openAlert, setOpenAlert] = useState(false);

  // Prefer htmlLink from Google API, fallback to constructed URL
  const calendarUrl =
    htmlLink ||
    `https://calendar.google.com/calendar/u/0/r/eventedit/${eventId}`;

  return (
    <div className="flex items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="icon" variant="ghost" title="Actions">
            <MoreHorizontal className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => window.open(calendarUrl, "_blank")}>
            <ExternalLink className="w-4 h-4 mr-2" />
            Open in Google Calendar
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setOpenModal(true)}>
            <Eye className="w-4 h-4 mr-2" />
            View / Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setOpenAlert(true)}
            data-variant="destructive"
          >
            <Trash2 className="w-4 h-4 mr-2 text-destructive" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* View/Edit Modal */}
      <EventModal
        open={openModal}
        onOpenChange={setOpenModal}
        eventId={eventId}
      />

      {/* Delete Confirmation */}
      <DeleteAlert
        open={openAlert}
        onOpenChange={setOpenAlert}
        eventId={eventId}
      />
    </div>
  );
}
