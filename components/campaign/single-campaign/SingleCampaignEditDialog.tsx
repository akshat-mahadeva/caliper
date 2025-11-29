"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Pencil } from "lucide-react";
import { useUpdateCampaign } from "@/hooks/use-campaign";
import { toast } from "sonner";
import type { Campaign } from "@/types/campaign.type";
import { LogoUploader } from "../LogoUploader";

interface SingleCampaignEditDialogProps {
  campaign: Campaign;
}

export default function SingleCampaignEditDialog({
  campaign,
}: SingleCampaignEditDialogProps) {
  const [open, setOpen] = useState(false);
  const updateCampaign = useUpdateCampaign();

  const [formData, setFormData] = useState({
    name: campaign.name,
    status: campaign.status,
    productLink: campaign.productLink || "",
    customGreeting: campaign.customGreeting || "",
    productDetails: campaign.productDetails || "",
    aiInstructions: campaign.aiInstructions || "",
    logoUrl: campaign.logoUrl || "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateCampaign.mutateAsync({
        id: campaign.id,
        data: formData,
      });
      toast.success("Campaign updated successfully");
      setOpen(false);
    } catch (error) {
      toast.error("Failed to update campaign");
      console.error(error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Pencil className="h-4 w-4" />
          Edit Campaign
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Campaign</DialogTitle>
          <DialogDescription>
            Update your campaign settings and configuration
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Campaign Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
            />
          </div>

          <div>
            <Label htmlFor="status">Status</Label>
            <Select
              value={formData.status}
              onValueChange={(value: Campaign["status"]) =>
                setFormData({ ...formData, status: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="paused">Paused</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="productLink">Product Link</Label>
            <Input
              id="productLink"
              type="url"
              value={formData.productLink}
              onChange={(e) =>
                setFormData({ ...formData, productLink: e.target.value })
              }
              placeholder="https://example.com/product"
            />
          </div>

          <div>
            <Label htmlFor="customGreeting">Custom Greeting</Label>
            <Textarea
              id="customGreeting"
              value={formData.customGreeting}
              onChange={(e) =>
                setFormData({ ...formData, customGreeting: e.target.value })
              }
              placeholder="Hi! Welcome to our campaign..."
              rows={3}
            />
          </div>

          <div>
            <Label>Campaign Logo</Label>
            <LogoUploader
              value={formData.logoUrl}
              onChange={(url) =>
                setFormData({ ...formData, logoUrl: url || "" })
              }
            />
          </div>

          <div>
            <Label htmlFor="productDetails">Product Details</Label>
            <Textarea
              id="productDetails"
              value={formData.productDetails}
              onChange={(e) =>
                setFormData({ ...formData, productDetails: e.target.value })
              }
              placeholder="Describe your product..."
              rows={4}
            />
          </div>

          <div>
            <Label htmlFor="aiInstructions">AI Instructions</Label>
            <Textarea
              id="aiInstructions"
              value={formData.aiInstructions}
              onChange={(e) =>
                setFormData({ ...formData, aiInstructions: e.target.value })
              }
              placeholder="Instructions for the AI agent..."
              rows={4}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={updateCampaign.isPending}>
              {updateCampaign.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
