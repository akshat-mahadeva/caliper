export interface Lead {
  id: string;
  campaignId: string;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  priorityScore: number;
  status: string;
  createdAt: string;
}

export interface CreateLeadInput {
  campaignId: string;
  name?: string;
  email?: string;
  phone?: string;
  priorityScore?: number;
}

export interface UpdateLeadInput {
  name?: string;
  email?: string;
  phone?: string;
  priorityScore?: number;
  status?: string;
}

export interface PaginatedLeadResponse {
  items: Lead[];
  nextCursor?: string | null;
}

export default {} as const;
