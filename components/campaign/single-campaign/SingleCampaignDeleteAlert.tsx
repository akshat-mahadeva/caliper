"use client";

import React, { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { useDeleteCampaign } from "@/hooks/use-campaign";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface SingleCampaignDeleteAlertProps {
  campaignId: string;
  campaignName: string;
}

export default function SingleCampaignDeleteAlert({
  campaignId,
  campaignName,
}: SingleCampaignDeleteAlertProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const deleteCampaign = useDeleteCampaign();

  const handleDelete = async () => {
    try {
      await deleteCampaign.mutateAsync(campaignId);
      toast.success("Campaign deleted successfully");
      router.push("/campaigns");
    } catch (error) {
      toast.error("Failed to delete campaign");
      console.error(error);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" size="sm" className="gap-2">
          <Trash2 className="h-4 w-4" />
          Delete Campaign
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the
            campaign &quot;{campaignName}&quot; and remove all associated leads
            and session data.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {deleteCampaign.isPending ? "Deleting..." : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
