"use client";

import React, { useState } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
} from "@/components/ui/pagination";
import { useCampaigns } from "@/hooks/use-campaign";
import { useUser } from "@/hooks/use-user";
import CreateCampaignForm from "./CreateCampaignForm";

export default function ListCampaignsComponent() {
  const { user, loading } = useUser();
  // UserProfile doesn't include an internal id in this project; use email as owner key if available
  const userId = user?.email;
  const [cursor, setCursor] = useState<string | null>(null);
  const [history, setHistory] = useState<(string | null)[]>([]);

  const { data, isLoading, error } = useCampaigns({
    userId,
    limit: 10,
    cursor,
  });

  const items = data?.items ?? [];
  const nextCursor = data?.nextCursor ?? null;

  const hasPrevious = history.length > 0;
  const hasNext = !!nextCursor;

  const handlePrevious = () => {
    if (history.length === 0) return;
    const h = [...history];
    const prev = h.pop() ?? null;
    setHistory(h);
    setCursor(prev);
  };

  const handleNext = () => {
    if (!nextCursor) return;
    setHistory((h) => [...h, cursor]);
    setCursor(nextCursor);
  };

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
          <div className="p-6 text-center text-sm text-muted-foreground">
            No campaigns found.
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Pool</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell>{c.campaignType}</TableCell>
                    <TableCell>{c.poolSize}</TableCell>
                    <TableCell>{c.status}</TableCell>
                    <TableCell className="text-right">
                      {new Date(c.createdAt).toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <div className="p-4">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      onClick={handlePrevious}
                      className={
                        !hasPrevious
                          ? "pointer-events-none opacity-50"
                          : "cursor-pointer"
                      }
                    />
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationNext
                      onClick={handleNext}
                      className={
                        !hasNext
                          ? "pointer-events-none opacity-50"
                          : "cursor-pointer"
                      }
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
