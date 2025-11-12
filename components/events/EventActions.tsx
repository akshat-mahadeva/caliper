"use client";

import { Eye, Trash2, MoreHorizontal } from "lucide-react";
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
}

export default function EventActions({ eventId }: Props) {
  const [openModal, setOpenModal] = useState(false);
  const [openAlert, setOpenAlert] = useState(false);

  return (
    <div className="flex items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="icon" variant="ghost" title="Actions">
            <MoreHorizontal className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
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
