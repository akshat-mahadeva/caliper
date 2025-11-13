// Core Gmail message payload type
export interface GmailMessage {
  id: string;
  threadId: string;
  labelIds?: string[];
  snippet?: string;
  payload?: {
    headers?: Array<{ name: string; value: string }>;
    body?: { data?: string };
  };
  internalDate?: string;
}

// Gmail list response
export interface GmailListResponse {
  messages: { id: string; threadId: string }[];
  nextPageToken?: string;
  resultSizeEstimate?: number;
}

// Email fetching params
export interface GmailFetchParams {
  labelIds?: string[];
  q?: string; // Gmail-style query, e.g., "is:unread"
  maxResults?: number;
}

// Send email params
export interface SendEmailParams {
  to: string;
  subject: string;
  htmlBody?: string;
  textBody?: string;
}

// Send email response
export interface SendEmailResponse {
  id: string;
  threadId: string;
  labelIds: string[];
}

export interface GmailLabel {
  id: string;
  name: string;
  messageListVisibility?: string;
  labelListVisibility?: string;
  type?: string;
}

export interface ModifyLabelsParams {
  messageId: string;
  addLabelIds?: string[];
  removeLabelIds?: string[];
}

// Paginated email response
export interface PaginatedEmailResponse {
  messages: GmailMessage[];
  nextPageToken?: string;
}
