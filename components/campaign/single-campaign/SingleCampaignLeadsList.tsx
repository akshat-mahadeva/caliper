"use client";

import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import type { Lead } from "@/types/lead.type";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { UserCircle } from "lucide-react";

interface SingleCampaignLeadsListProps {
  leads: Lead[];
}

export default function SingleCampaignLeadsList({
  leads,
}: SingleCampaignLeadsListProps) {
  const formatDate = (iso?: string) => {
    if (!iso) return "";
    const d = new Date(iso);
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  };

  const leadColumns = [
    {
      key: "name",
      header: "Name",
      render: (value: unknown) =>
        value ? (
          String(value)
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      key: "email",
      header: "Email",
      render: (value: unknown) =>
        value ? (
          String(value)
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      key: "phone",
      header: "Phone",
      render: (value: unknown) =>
        value ? (
          String(value)
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      key: "priorityScore",
      header: "Priority",
      render: (value: unknown): React.ReactNode => {
        const score = typeof value === "number" ? value : 0;
        let variant: "default" | "secondary" | "outline" = "outline";
        if (score >= 80) variant = "default";
        else if (score >= 50) variant = "secondary";
        return <Badge variant={variant}>{score}</Badge>;
      },
    },
    {
      key: "status",
      header: "Status",
      render: (value: unknown): React.ReactNode => (
        <Badge variant="outline">
          {typeof value === "string"
            ? value.charAt(0).toUpperCase() + value.slice(1)
            : String(value)}
        </Badge>
      ),
    },
    {
      key: "createdAt",
      header: "Created",
      render: (value: unknown): React.ReactNode => formatDate(String(value)),
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Priority Leads</CardTitle>
        <CardDescription>
          Sorted by priority score (highest first)
        </CardDescription>
      </CardHeader>
      <CardContent>
        {leads.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <UserCircle />
              </EmptyMedia>
              <EmptyTitle>No Leads Yet</EmptyTitle>
              <EmptyDescription>
                Share your campaign link to get started!
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <DataTable
            data={leads as unknown as Record<string, unknown>[]}
            columns={leadColumns}
            pageSize={10}
          />
        )}
      </CardContent>
    </Card>
  );
}
