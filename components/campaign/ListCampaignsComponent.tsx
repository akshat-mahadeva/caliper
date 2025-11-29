"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Copy, Target } from "lucide-react";
import Image from "next/image";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { useCampaigns } from "@/hooks/use-campaign";
import { useUser } from "@/hooks/use-user";
import CreateCampaignForm from "./CreateCampaignForm";
import { toast } from "sonner";
import {
  getEffectiveCampaignStatus,
  formatCampaignStatus,
  getCampaignStatusVariant,
} from "@/lib/campaign-status";

export default function ListCampaignsComponent() {
  const router = useRouter();
  const { user, loading } = useUser();
  const userId = user?.id;

  const { data, isLoading, error } = useCampaigns({
    userId,
    limit: 100, // Load all campaigns for client-side pagination
  });

  const items = data?.items ?? [];

  // Format date consistently
  const formatDate = (iso?: string) => {
    if (!iso) return "";
    const d = new Date(iso);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${day}/${m}/${y}`;
  };

  // Define columns for the DataTable
  const campaignColumns = [
    {
      key: "logoUrl",
      header: "",
      render: (value: unknown): React.ReactNode => {
        const logoUrl = typeof value === "string" ? value : null;
        return logoUrl ? (
          <div className="w-10 h-10 relative rounded overflow-hidden">
            <Image src={logoUrl} alt="Logo" fill className="object-contain" />
          </div>
        ) : (
          <div className="w-10 h-10 rounded bg-muted flex items-center justify-center text-muted-foreground text-xs font-medium">
            <Target className="h-4 w-4" />
          </div>
        );
      },
    },
    { key: "name", header: "Campaign Name" },
    {
      key: "campaignType",
      header: "Type",
      render: (value: unknown): React.ReactNode => (
        <Badge variant="secondary">{String(value).replace("_", " ")}</Badge>
      ),
    },
    {
      key: "poolSize",
      header: "Pool Size",
      render: (value: unknown): React.ReactNode =>
        typeof value === "number"
          ? value.toLocaleString()
          : String(value || "0"),
    },
    {
      key: "endDay",
      header: "Session Duration",
      render: (value: unknown): React.ReactNode => {
        const days = typeof value === "number" ? value : 0;
        return days === 9999
          ? "Forever"
          : `${days} day${days !== 1 ? "s" : ""}`;
      },
    },
    {
      key: "status",
      header: "Status",
      render: (value: unknown, row: unknown): React.ReactNode => {
        const campaign = row as {
          status: string;
          endDay: number;
          createdAt: string;
        };
        const effectiveStatus = getEffectiveCampaignStatus({
          status: campaign.status,
          endDay: campaign.endDay,
          createdAt: campaign.createdAt,
        });

        const variant = getCampaignStatusVariant(effectiveStatus);
        const label = formatCampaignStatus(effectiveStatus);

        return <Badge variant={variant}>{label}</Badge>;
      },
    },
    {
      key: "createdAt",
      header: "Created",
      render: (value: unknown): React.ReactNode => formatDate(String(value)),
    },
    {
      key: "id",
      header: "Actions",
      render: (_value: unknown, item: unknown): React.ReactNode => {
        const campaignId = (item as { id?: string }).id;
        const publicUrl = (item as { publicId?: string })?.publicId
          ? `${window.location.origin}/c/${
              (item as { publicId: string }).publicId
            }`
          : "";

        const copyToClipboard = (text: string) => {
          navigator.clipboard.writeText(text);
          toast.success("Public URL copied to clipboard!");
        };
        return (
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                if (campaignId) {
                  router.push(`/campaigns/${campaignId}`);
                }
              }}
            >
              <ArrowRight className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => copyToClipboard(publicUrl)}
            >
              <Copy className=" h-4 w-4" />
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <CardTitle className="text-lg font-semibold">Campaigns</CardTitle>
          <CardDescription>Manage your active campaigns</CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <CreateCampaignForm />
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {isLoading || loading ? (
          <div className="p-6 text-center text-sm text-muted-foreground">
            Loading campaigns...
          </div>
        ) : error ? (
          <div className="p-6 text-center text-sm text-destructive">
            Failed to load campaigns.
          </div>
        ) : items.length === 0 ? (
          <div className="p-6">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Target />
                </EmptyMedia>
                <EmptyTitle>No Campaigns Found</EmptyTitle>
                <EmptyDescription>
                  Create your first campaign to get started!
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          </div>
        ) : (
          <div className="p-5">
            <DataTable
              data={items as unknown as Record<string, unknown>[]}
              columns={campaignColumns}
              pageSize={10}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
