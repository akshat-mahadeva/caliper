export interface SendEmailParams {
  to: string;
  subject: string;
  htmlBody: string;
  textBody?: string;
}

export interface SendEmailResponse {
  id: string;
  threadId: string;
  labelIds?: string[];
}
