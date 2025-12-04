import type {
  LeadCapturedEmailData,
  MeetingBookedEmailData,
} from '@/types/email.type';

// Use process.env directly for NEXT_PUBLIC_* vars to avoid server-only env validation
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://app.risinloop.com';

/**
 * Generate HTML email template for lead captured notification
 */
export function generateLeadCapturedEmailTemplate(
  data: LeadCapturedEmailData
): string {
  const campaignUrl = `${BASE_URL}/campaigns`;
  const leadDetails = [
    data.leadName && `Name: ${data.leadName}`,
    data.leadEmail && `Email: ${data.leadEmail}`,
    data.leadPhone && `Phone: ${data.leadPhone}`,
  ]
    .filter(Boolean)
    .join('<br>');

  const priorityBadge =
    data.priorityScore >= 80
      ? '<span style="background-color: #ef4444; color: white; padding: 4px 8px; border-radius: 4px; font-weight: bold;">HIGH PRIORITY</span>'
      : data.priorityScore >= 50
        ? '<span style="background-color: #f59e0b; color: white; padding: 4px 8px; border-radius: 4px; font-weight: bold;">MEDIUM PRIORITY</span>'
        : '<span style="background-color: #6b7280; color: white; padding: 4px 8px; border-radius: 4px; font-weight: bold;">LOW PRIORITY</span>';

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background-color: #f8f9fa; border-radius: 8px; padding: 24px; margin-bottom: 20px;">
    <h1 style="color: #1f2937; margin-top: 0;">🎉 New Lead Captured!</h1>
    <p style="color: #6b7280; margin-bottom: 0;">You have a new lead from your campaign: <strong>${data.campaignName}</strong></p>
  </div>

  <div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; padding: 24px; margin-bottom: 20px;">
    <h2 style="color: #1f2937; margin-top: 0; font-size: 18px;">Lead Details</h2>
    <div style="color: #374151; margin-bottom: 16px;">
      ${leadDetails || 'No contact information provided'}
    </div>
    
    <div style="margin-top: 20px;">
      <strong style="color: #1f2937;">Priority Score:</strong> ${data.priorityScore}/100
      <div style="margin-top: 8px;">
        ${priorityBadge}
      </div>
    </div>
  </div>

  <div style="text-align: center; margin-top: 24px;">
    <a href="${campaignUrl}" style="display: inline-block; background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600;">View Lead in Dashboard</a>
  </div>

  <div style="margin-top: 32px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 14px; text-align: center;">
    <p>This is an automated notification from RisinLoop AI</p>
    <p style="margin-top: 8px;">
      <a href="${BASE_URL}" style="color: #3b82f6; text-decoration: none;">Visit RisinLoop</a>
    </p>
  </div>
</body>
</html>
  `.trim();
}

/**
 * Generate HTML email template for meeting booked notification
 */
export function generateMeetingBookedEmailTemplate(
  data: MeetingBookedEmailData
): string {
  const campaignUrl = `${BASE_URL}/campaigns`;
  const calendarLink = data.calendarLink
    ? `<a href="${data.calendarLink}" style="color: #3b82f6; text-decoration: none;">View in Google Calendar</a>`
    : '';

  const meetLink = data.googleMeetLink
    ? `<a href="${data.googleMeetLink}" style="display: inline-block; background-color: #00832d; color: white; padding: 10px 20px; text-decoration: none; border-radius: 6px; font-weight: 600; margin-top: 12px;">Join Google Meet</a>`
    : '';

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background-color: #f8f9fa; border-radius: 8px; padding: 24px; margin-bottom: 20px;">
    <h1 style="color: #1f2937; margin-top: 0;">📅 New Meeting Booked!</h1>
    <p style="color: #6b7280; margin-bottom: 0;">A new meeting has been scheduled from your campaign: <strong>${data.campaignName}</strong></p>
  </div>

  <div style="background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; padding: 24px; margin-bottom: 20px;">
    <h2 style="color: #1f2937; margin-top: 0; font-size: 18px;">Meeting Details</h2>
    
    <div style="color: #374151; margin-bottom: 16px;">
      <p style="margin: 8px 0;"><strong>Title:</strong> ${data.meetingTitle}</p>
      <p style="margin: 8px 0;"><strong>Attendee:</strong> ${data.attendeeName} (${data.attendeeEmail})</p>
      <p style="margin: 8px 0;"><strong>Start Time:</strong> ${data.startTime}</p>
      <p style="margin: 8px 0;"><strong>End Time:</strong> ${data.endTime}</p>
      ${data.notes ? `<p style="margin: 8px 0;"><strong>Notes:</strong> ${data.notes}</p>` : ''}
    </div>

    ${meetLink ? `<div style="text-align: center; margin-top: 20px;">${meetLink}</div>` : ''}
    ${calendarLink ? `<div style="text-align: center; margin-top: 12px;">${calendarLink}</div>` : ''}
  </div>

  <div style="text-align: center; margin-top: 24px;">
    <a href="${campaignUrl}" style="display: inline-block; background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600;">View Campaign Dashboard</a>
  </div>

  <div style="margin-top: 32px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 14px; text-align: center;">
    <p>This is an automated notification from RisinLoop AI</p>
    <p style="margin-top: 8px;">
      <a href="${BASE_URL}" style="color: #3b82f6; text-decoration: none;">Visit RisinLoop</a>
    </p>
  </div>
</body>
</html>
  `.trim();
}

