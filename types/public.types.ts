import { CampaignType } from "./campaign.type";

// Public-facing campaign data (safe to expose to anonymous visitors)
export interface PublicCampaignData {
  publicId: string;
  name: string;
  campaignType: CampaignType;
  customGreeting?: string | null;
  productDetails: string;
  productLink?: string | null;
  brandColor?: string | null;
  logoUrl?: string | null;
  aiInstructions: string;
}

// Context for session agent (includes owner info for backend operations)
export interface SessionContext {
  sessionId: string;
  campaignId: string;
  publicId: string;
  campaignName: string;
  campaignType: CampaignType;
  ownerId: string;
  ownerTimezone: string; // Campaign owner's timezone (IANA format)
  leadTimezone: string | null; // Lead/visitor's timezone (IANA format)
  aiInstructions: string;
  productDetails: string;
  customGreeting?: string | null;
  productLink?: string | null;
  leadId?: string | null; // Set after lead is captured
}

// Data captured from visitor during conversation
export interface LeadCaptureData {
  name?: string;
  email?: string;
  phone?: string;
}

// Result type for public tool executions
export interface PublicToolResult {
  success: boolean;
  message: string;
  data?: unknown;
}

export default {} as const;
