"use client";

export type CampaignSummary = {
  id: string;
  name: string;
  type: string;
  sent: number;
  opens: number;
  clicks: number;
  signups: number;
  startDate: string;
  endDate?: string;
  status: "running" | "paused" | "completed";
};

export const campaigns: CampaignSummary[] = [
  {
    id: "c_001",
    name: "November Launch",
    type: "Email",
    sent: 5200,
    opens: 2100,
    clicks: 320,
    signups: 150,
    startDate: "2025-11-01",
    endDate: "2025-11-10",
    status: "running",
  },
  {
    id: "c_002",
    name: "Holiday Promo",
    type: "Social",
    sent: 3200,
    opens: 1200,
    clicks: 180,
    signups: 80,
    startDate: "2025-10-15",
    endDate: "2025-11-05",
    status: "completed",
  },
  {
    id: "c_003",
    name: "Re-engage Q4",
    type: "Email",
    sent: 4100,
    opens: 1700,
    clicks: 250,
    signups: 96,
    startDate: "2025-09-20",
    status: "paused",
  },
];

export type SignupRow = {
  id: string;
  name: string;
  email: string;
  campaignId: string;
  campaignName: string;
  createdAt: string;
};

export const recentSignups: SignupRow[] = Array.from({ length: 34 }).map(
  (_, i) => {
    const names = [
      "Ava Greene",
      "Noah Kim",
      "Liam Patel",
      "Emma Stone",
      "Mason Lee",
      "Olivia Park",
    ];
    const name = names[i % names.length];
    const campaign = campaigns[i % campaigns.length];
    const d = new Date();
    d.setDate(d.getDate() - (i % 14));
    return {
      id: `u_${i + 1}`,
      name,
      email: `${name.split(" ")[0].toLowerCase()}${i}@example.com`,
      campaignId: campaign.id,
      campaignName: campaign.name,
      createdAt: d.toISOString(),
    };
  }
);

export default {} as const;
