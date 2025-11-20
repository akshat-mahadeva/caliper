export type CampaignType =
  | "BOOK_MEETING"
  | "GETTING_SIGNED_UP"
  | "PROMOTIONS"
  | "CONVERSION_SALES";

export interface CreateCampaignInput {
  ownerId: string;
  name: string;
  type?: string;
  poolSize?: number;
  aiInstructions?: string;
  productDetails?: string;
  endDay?: number;
  campaignType?: CampaignType;
  customGreeting?: string;
  productLink?: string;
  brandColor?: string;
  logoUrl?: string;
}

export type UpdateCampaignInput = Partial<CreateCampaignInput> & {
  status?: string;
};

// Full Campaign type returned from the server / Prisma
export interface Campaign {
  id: string;
  ownerId: string;
  userId?: string | null;
  type: string;
  name: string;
  poolSize: number;
  aiInstructions: string;
  productDetails: string;
  endDay: number;
  campaignType: CampaignType;
  publicId: string;
  status: string;
  customGreeting?: string | null;
  productLink?: string | null;
  brandColor?: string | null;
  logoUrl?: string | null;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}

export interface PaginatedCampaignResponse {
  items: Campaign[];
  nextCursor?: string | null;
}

export interface CampaignAnalytics {
  totalLeads: number;
  totalSessions: number;
  conversionRate: number;
  avgPriorityScore: number;
}

export default {} as const;
