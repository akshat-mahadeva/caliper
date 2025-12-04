/**
 * Email notification types for RisinLoop
 */

export interface EmailNotificationParams {
  to: string;
  subject: string;
  html: string;
}

export interface LeadCapturedEmailData {
  campaignName: string;
  leadName?: string | null;
  leadEmail?: string | null;
  leadPhone?: string | null;
  campaignPublicId: string;
  priorityScore: number;
}

export interface MeetingBookedEmailData {
  campaignName: string;
  meetingTitle: string;
  attendeeName: string;
  attendeeEmail: string;
  startTime: string; // Formatted time string
  endTime: string; // Formatted time string
  googleMeetLink?: string | null;
  calendarLink?: string | null;
  notes?: string | null;
}

export interface EmailSendResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export default {} as const;

