export interface Session {
  id: string;
  campaignId: string;
  leadId?: string | null;
  device?: string | null;
  userAgent?: string | null;
  referrer?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  createdAt: string;
}

export interface SessionStats {
  devices: { name: string; count: number }[];
  referrers: { name: string; count: number }[];
  utmSources: { name: string; count: number }[];
  totalSessions: number;
}

export interface CreateSessionInput {
  campaignId: string;
  device?: string;
  userAgent?: string;
  referrer?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
}

export interface PaginatedSessionResponse {
  items: Session[];
  nextCursor?: string | null;
}

export default {} as const;
