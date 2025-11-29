/**
 * Calculate effective campaign status based on endDay and current date
 */
export function getEffectiveCampaignStatus(campaign: {
  status: string;
  endDay: number;
  createdAt: Date | string;
}): string {
  // If manually set to paused/completed, respect that
  if (campaign.status === "paused" || campaign.status === "completed") {
    return campaign.status;
  }

  // Check if campaign has expired based on endDay
  if (campaign.endDay !== 9999) {
    const createdDate = new Date(campaign.createdAt);
    const expiryDate = new Date(createdDate);
    expiryDate.setDate(expiryDate.getDate() + campaign.endDay);

    if (new Date() > expiryDate) {
      return "closed";
    }
  }

  return campaign.status;
}

/**
 * Format campaign status for display
 */
export function formatCampaignStatus(status: string): string {
  const statusMap: Record<string, string> = {
    active: "Active",
    paused: "Paused",
    completed: "Completed",
    closed: "Closed",
    draft: "Draft",
  };
  return statusMap[status] || status;
}

/**
 * Get badge variant for campaign status
 */
export function getCampaignStatusVariant(
  status: string
): "default" | "secondary" | "outline" | "destructive" {
  if (status === "active") return "default";
  if (status === "paused") return "secondary";
  if (status === "completed") return "outline";
  if (status === "closed") return "destructive";
  return "secondary";
}
