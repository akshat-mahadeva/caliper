"use client";

import { Eye, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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
      <Button
        size="icon"
        variant="ghost"
        onClick={() => setOpenModal(true)}
        title="View / Edit"
      >
        <Eye className="w-4 h-4" />
      </Button>
      <Button
        size="icon"
        variant="ghost"
        onClick={() => setOpenAlert(true)}
        title="Delete"
      >
        <Trash2 className="w-4 h-4 text-destructive" />
      </Button>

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
