"use server";

import { prisma } from "@/lib/db";
import { google } from "googleapis";
import { PublicCampaignData } from "@/types/public.types";
import { CampaignType } from "@/types/campaign.type";
import { formatDualTimezone } from "@/lib/timezone-utils";
import { getAvailableSlots } from "@/lib/availability-utils";
import { validateOrThrow } from "@/lib/validations";
import { decrypt, encrypt } from "@/lib/encryption";
import { env } from "@/lib/env";
import { sendEmailToOwner } from "@/lib/resend";
import {
  generateLeadCapturedEmailTemplate,
  generateMeetingBookedEmailTemplate,
} from "@/lib/email-templates";
import type {
  LeadCapturedEmailData,
  MeetingBookedEmailData,
} from "@/types/email.type";
import {
  getRecentCampaignConversations,
  getConversationsByLead,
} from "@/actions/conversation.actions";
import { compareLeadWithPrevious } from "@/lib/lead-scoring";
import {
  publicIdSchema,
  campaignOwnerTokensSchema,
  checkOwnerAvailabilityRangeSchema,
  bookMeetingSchema,
  rescheduleMeetingSchema,
  captureLeadSchema,
  sendEmailFromOwnerSchema,
  updateLeadPriorityPublicSchema,
} from "@/lib/validations";

// Fetch campaign by publicId (safe for anonymous access)
export async function getCampaignByPublicId(
  publicId: unknown
): Promise<PublicCampaignData | null> {
  try {
    const validatedId = validateOrThrow(publicIdSchema, publicId);
    const campaign = await prisma.campaign.findUnique({
      where: { publicId: validatedId, status: "active" },
      select: {
        publicId: true,
        name: true,
        campaignType: true,
        customGreeting: true,
        productDetails: true,
        productLink: true,
        brandColor: true,
        logoUrl: true,
        aiInstructions: true,
      },
    });

    if (!campaign) return null;

    return {
      publicId: campaign.publicId,
      name: campaign.name,
      campaignType: campaign.campaignType as CampaignType,
      customGreeting: campaign.customGreeting,
      productDetails: campaign.productDetails,
      productLink: campaign.productLink,
      brandColor: campaign.brandColor,
      logoUrl: campaign.logoUrl,
      aiInstructions: campaign.aiInstructions,
    };
  } catch (error) {
    console.error("Error fetching campaign:", error);
    return null;
  }
}

// Helper: Refresh Google OAuth token
async function refreshGoogleToken(refreshToken: string) {
  try {
    const oauth2Client = new google.auth.OAuth2(
      env.GOOGLE_CLIENT_ID,
      env.GOOGLE_CLIENT_SECRET
    );

    // Decrypt refresh token before use
    const decryptedRefreshToken = decrypt(refreshToken);
    oauth2Client.setCredentials({ refresh_token: decryptedRefreshToken });
    const { credentials } = await oauth2Client.refreshAccessToken();

    // Use Google's actual expiry time (typically 1 hour from now)
    const expiresIn = credentials.expiry_date
      ? credentials.expiry_date
      : Date.now() + 3600 * 1000;

    return {
      accessToken: credentials.access_token!,
      tokenExpiry: new Date(expiresIn),
    };
  } catch (error) {
    console.error("Error refreshing Google token:", error);

    // Check if refresh token is invalid/revoked
    if (error instanceof Error && error.message?.includes("invalid_grant")) {
      console.error(
        "[TOKEN ERROR] Refresh token invalid - user must re-authenticate"
      );
    }

    throw new Error("Failed to refresh authentication token");
  }
}

// Get campaign owner's Google tokens (auto-refreshes if expired)
export async function getCampaignOwnerTokens(campaignId: unknown) {
  try {
    const validated = validateOrThrow(campaignOwnerTokensSchema, {
      campaignId,
    });
    const campaign = await prisma.campaign.findUnique({
      where: { id: validated.campaignId },
      select: {
        ownerId: true,
      },
    });

    if (!campaign?.ownerId) {
      console.error(
        "[TOKEN ERROR] Campaign or ownerId not found for campaignId:",
        campaignId
      );
      return null;
    }

    // Fetch the owner user directly using ownerId
    const owner = await prisma.user.findUnique({
      where: { id: campaign.ownerId },
      select: {
        id: true,
        accessToken: true,
        refreshToken: true,
        tokenExpiry: true,
        email: true,
        timezone: true,
      },
    });

    if (!owner) {
      console.error(
        "[TOKEN ERROR] Owner user not found for ownerId:",
        campaign.ownerId
      );
      return null;
    }

    const {
      id: userId,
      accessToken,
      refreshToken,
      tokenExpiry,
      email,
      timezone,
    } = owner;

    // Check if refresh token exists
    if (!refreshToken) {
      console.error("[TOKEN ERROR] No refresh token found for user:", userId);
      return null;
    }

    // Check if token is expired, missing, or will expire in next 5 minutes
    const now = new Date();
    const expiryBuffer = new Date(now.getTime() + 5 * 60 * 1000);

    const shouldRefresh =
      !accessToken || !tokenExpiry || tokenExpiry < expiryBuffer;

    if (shouldRefresh) {
      const refreshed = await refreshGoogleToken(refreshToken);

      // Update token in database with encryption
      await prisma.user.update({
        where: { id: userId },
        data: {
          accessToken: encrypt(refreshed.accessToken),
          tokenExpiry: refreshed.tokenExpiry,
        },
      });

      return {
        accessToken: refreshed.accessToken,
        refreshToken: decrypt(refreshToken),
        tokenExpiry: refreshed.tokenExpiry,
        email: email,
        timezone: timezone || "UTC",
        userId,
      };
    }

    // Token still valid - decrypt and return
    return {
      accessToken: decrypt(accessToken),
      refreshToken: decrypt(refreshToken),
      tokenExpiry,
      email,
      timezone: timezone || "UTC",
      userId,
    };
  } catch (error) {
    console.error("[TOKEN ERROR] Error fetching owner tokens:", error);
    return null;
  }
}

// Check owner's calendar availability (merges local settings + Google Calendar)
export async function checkOwnerAvailability(
  campaignId: unknown,
  startDate: unknown,
  endDate: unknown
) {
  try {
    const validated = validateOrThrow(checkOwnerAvailabilityRangeSchema, {
      campaignId,
      startDate,
      endDate,
    });
    const tokens = await getCampaignOwnerTokens(validated.campaignId);
    if (!tokens) {
      return {
        success: false,
        message:
          "Owner authentication required. Please ask the campaign owner to log in again.",
      };
    }

    const userId = tokens.userId;

    // Fetch owner's working hours, busy periods, and break settings
    const [workingHours, busyPeriods, user] = await Promise.all([
      prisma.workingHours.findMany({
        where: { userId },
        orderBy: { dayOfWeek: "asc" },
      }),
      prisma.busyPeriod.findMany({
        where: {
          userId,
          endTime: { gte: new Date(validated.startDate) },
          startTime: { lte: new Date(validated.endDate) },
        },
        orderBy: { startTime: "asc" },
      }),
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          breakEnabled: true,
          breakStartTime: true,
          breakEndTime: true,
        },
      }),
    ]);

    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET
    );

    oauth2Client.setCredentials({
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken,
    });

    const calendar = google.calendar({ version: "v3", auth: oauth2Client });

    const response = await calendar.events.list({
      calendarId: "primary",
      timeMin: new Date(validated.startDate).toISOString(),
      timeMax: new Date(validated.endDate).toISOString(),
      singleEvents: true,
      orderBy: "startTime",
    });

    const calendarEvents = (response.data.items || []).map((event) => ({
      summary: event.summary || "Busy",
      start: event.start?.dateTime || event.start?.date || "",
      end: event.end?.dateTime || event.end?.date || "",
    }));

    // Generate available slots using utility function
    const slots = getAvailableSlots(
      new Date(validated.startDate),
      new Date(validated.endDate),
      workingHours,
      busyPeriods,
      60, // 60-minute slots
      calendarEvents,
      user
        ? {
          breakEnabled: user.breakEnabled,
          breakStartTime: user.breakStartTime,
          breakEndTime: user.breakEndTime,
        }
        : undefined
    );

    return {
      success: true,
      message: "Availability checked",
      data: {
        slots,
        workingHours,
        busyPeriods,
        calendarEvents,
        hasLocalSettings: workingHours.length > 0,
      },
    };
  } catch (error) {
    console.error("Error checking availability:", error);
    const message =
      error instanceof Error ? error.message : "Failed to check availability";
    return { success: false, message };
  }
}

// Book meeting using owner's calendar
export async function bookMeetingForCampaign(
  campaignId: unknown,
  sessionId: unknown,
  meetingData: unknown
) {
  try {
    const validated = validateOrThrow(bookMeetingSchema, {
      campaignId,
      sessionId,
      ...((meetingData as Record<string, unknown>) || {}),
    });
    const tokens = await getCampaignOwnerTokens(validated.campaignId);
    if (!tokens) {
      return {
        success: false,
        message:
          "Owner authentication required. Please ask the campaign owner to log in again.",
      };
    }

    const ownerTimezone = tokens.timezone;

    // Get lead's timezone from session
    const session = await prisma.session.findUnique({
      where: { id: validated.sessionId },
      include: { lead: true },
    });
    const leadTimezone = session?.timezone || validated.timezone || null;

    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET
    );

    oauth2Client.setCredentials({
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken,
    });

    const calendar = google.calendar({ version: "v3", auth: oauth2Client });

    const event = await calendar.events.insert({
      calendarId: "primary",
      conferenceDataVersion: 1,
      sendUpdates: "all",
      requestBody: {
        summary: validated.attendeeName || "Meeting",
        description: validated.notes,
        start: {
          dateTime: new Date(validated.startTime).toISOString(),
          timeZone: ownerTimezone,
        },
        end: {
          dateTime: new Date(validated.endTime).toISOString(),
          timeZone: ownerTimezone,
        },
        attendees: [{ email: validated.attendeeEmail }],
        conferenceData: {
          createRequest: { requestId: `${campaignId}-${Date.now()}` },
        },
      },
    });

    // Store meeting in database
    const meeting = await prisma.meeting.create({
      data: {
        campaignId: validated.campaignId,
        leadId: session?.leadId || undefined,
        startTime: new Date(validated.startTime),
        endTime: new Date(validated.endTime),
        googleEventId: event.data.id || "",
      },
    });

    // Send email confirmation to attendee
    try {
      const startTimeFormatted = formatDualTimezone(
        new Date(validated.startTime).toISOString(),
        ownerTimezone,
        leadTimezone
      );
      const endTimeFormatted = formatDualTimezone(
        new Date(validated.endTime).toISOString(),
        ownerTimezone,
        leadTimezone
      );

      const emailSubject = `Meeting Confirmed: ${validated.attendeeName || "Meeting"
        }`;
      const emailBody = `
Hello,

Your meeting has been confirmed!

Meeting Details:
• Title: ${validated.attendeeName || "Meeting"}
${validated.notes ? `• Description: ${validated.notes}\n` : ""
        }• Start Time: ${startTimeFormatted}
• End Time: ${endTimeFormatted}
• Google Meet Link: ${event.data.hangoutLink || "Will be shared shortly"}
• Calendar Event: ${event.data.htmlLink ||
        `https://calendar.google.com/calendar/r/eventedit/${event.data.id}`
        }

You should also receive a calendar invitation from Google Calendar.

Looking forward to meeting with you!

Best regards
      `.trim();

      await sendEmailFromOwner(
        validated.campaignId,
        validated.attendeeEmail,
        emailSubject,
        emailBody
      );
    } catch (emailError) {
      console.error("Failed to send confirmation email to attendee:", emailError);
      // Don't fail the whole operation if email fails
    }

    // Send email notification to campaign owner
    try {
      const campaign = await prisma.campaign.findUnique({
        where: { id: validated.campaignId },
        select: {
          name: true,
          ownerId: true,
        },
      });

      if (campaign && tokens.email) {
        const startTimeFormatted = formatDualTimezone(
          new Date(validated.startTime).toISOString(),
          ownerTimezone,
          leadTimezone
        );
        const endTimeFormatted = formatDualTimezone(
          new Date(validated.endTime).toISOString(),
          ownerTimezone,
          leadTimezone
        );

        const emailData: MeetingBookedEmailData = {
          campaignName: campaign.name,
          meetingTitle: validated.attendeeName || "Meeting",
          attendeeName: validated.attendeeName,
          attendeeEmail: validated.attendeeEmail,
          startTime: startTimeFormatted,
          endTime: endTimeFormatted,
          googleMeetLink: event.data.hangoutLink || null,
          calendarLink: event.data.htmlLink || null,
          notes: validated.notes || null,
        };

        const html = generateMeetingBookedEmailTemplate(emailData);
        const result = await sendEmailToOwner({
          to: tokens.email,
          subject: `New Meeting Booked: ${campaign.name}`,
          html,
        });

        if (!result.success) {
          console.error(
            "Failed to send meeting booked email notification to owner:",
            result.error
          );
        }
      }
    } catch (emailError) {
      console.error(
        "Error sending meeting booked email notification to owner:",
        emailError
      );
      // Don't fail the whole operation if email fails
    }

    return {
      success: true,
      message: "Meeting booked successfully",
      data: {
        meetLink: event.data.hangoutLink,
        eventId: event.data.id,
        htmlLink: event.data.htmlLink,
        meetingId: meeting.id,
      },
    };
  } catch (error) {
    console.error("Error booking meeting:", error);
    const message =
      error instanceof Error ? error.message : "Failed to book meeting";
    return { success: false, message };
  }
}

// Reschedule an existing meeting
export async function rescheduleMeetingForCampaign(
  campaignId: unknown,
  meetingId: unknown,
  newStartTime: unknown,
  newEndTime: unknown
) {
  try {
    const validated = validateOrThrow(rescheduleMeetingSchema, {
      campaignId,
      meetingId,
      newStartTime,
      newEndTime,
    });
    const tokens = await getCampaignOwnerTokens(validated.campaignId);
    if (!tokens) {
      return {
        success: false,
        message:
          "Owner authentication required. Please ask the campaign owner to log in again.",
      };
    }

    const ownerTimezone = tokens.timezone;

    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET
    );

    oauth2Client.setCredentials({
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken,
    });

    const calendar = google.calendar({ version: "v3", auth: oauth2Client });

    // Get meeting details first
    const meeting = await prisma.meeting.findUnique({
      where: { id: validated.meetingId },
      include: { lead: true },
    });

    if (!meeting) {
      return { success: false, message: "Meeting not found" };
    }

    if (!meeting.googleEventId) {
      return {
        success: false,
        message: "Meeting has no Google Calendar event",
      };
    }

    // Update the event in Google Calendar
    const event = await calendar.events.patch({
      calendarId: "primary",
      eventId: meeting.googleEventId,
      sendUpdates: "all",
      requestBody: {
        start: {
          dateTime: new Date(validated.newStartTime).toISOString(),
          timeZone: ownerTimezone,
        },
        end: {
          dateTime: new Date(validated.newEndTime).toISOString(),
          timeZone: ownerTimezone,
        },
      },
    });

    // Update meeting in database
    await prisma.meeting.update({
      where: { id: validated.meetingId },
      data: {
        startTime: new Date(validated.newStartTime),
        endTime: new Date(validated.newEndTime),
      },
    });

    if (meeting.lead?.email) {
      // Send reschedule confirmation email to the attendee
      try {
        const formatDateTime = (isoString: string) => {
          const date = new Date(isoString);
          return new Intl.DateTimeFormat("en-IN", {
            timeZone: "Asia/Kolkata",
            dateStyle: "full",
            timeStyle: "short",
          }).format(date);
        };

        const emailSubject = `Meeting Rescheduled: ${event.data.summary || "Your Meeting"
          }`;
        const emailBody = `
Hello,

Your meeting has been rescheduled to a new time.

Updated Meeting Details:
• Title: ${event.data.summary || "Your Meeting"}
• New Start Time: ${formatDateTime(
          new Date(validated.newStartTime).toISOString()
        )}
• New End Time: ${formatDateTime(new Date(validated.newEndTime).toISOString())}
• Google Meet Link: ${event.data.hangoutLink || "Will be shared shortly"}
• Calendar Event: ${event.data.htmlLink}

You should also receive an updated calendar invitation from Google Calendar.

Looking forward to meeting with you at the new time!

Best regards
        `.trim();

        await sendEmailFromOwner(
          validated.campaignId,
          meeting.lead.email,
          emailSubject,
          emailBody
        );
      } catch (emailError) {
        console.error(
          "Failed to send reschedule confirmation email:",
          emailError
        );
        // Don't fail the whole operation if email fails
      }
    }

    return {
      success: true,
      message: "Meeting rescheduled successfully",
      data: {
        meetLink: event.data.hangoutLink,
        eventId: event.data.id,
        htmlLink: event.data.htmlLink,
      },
    };
  } catch (error) {
    console.error("Error rescheduling meeting:", error);
    const message =
      error instanceof Error ? error.message : "Failed to reschedule meeting";
    return { success: false, message };
  }
}

// Capture lead for session
export async function captureLeadForSession(
  sessionId: unknown,
  campaignId: unknown,
  leadData: unknown
) {
  try {
    const validated = validateOrThrow(captureLeadSchema, {
      sessionId,
      campaignId,
      ...((leadData as Record<string, unknown>) || {}),
    });
    // Check if lead already exists for this session
    const existingSession = await prisma.session.findUnique({
      where: { id: validated.sessionId },
      include: { lead: true },
    });

    if (existingSession?.lead) {
      // Update existing lead
      const updatedLead = await prisma.lead.update({
        where: { id: existingSession.leadId! },
        data: {
          name: validated.name || existingSession.lead.name,
          email: validated.email || existingSession.lead.email,
          phone: validated.phone || existingSession.lead.phone,
        },
      });

      // Send email notification to campaign owner if new contact info was added
      const hasNewInfo =
        (validated.email && !existingSession.lead.email) ||
        (validated.phone && !existingSession.lead.phone) ||
        (validated.name && !existingSession.lead.name);

      if (hasNewInfo) {
        try {
          const campaign = await prisma.campaign.findUnique({
            where: { id: validated.campaignId },
            select: {
              name: true,
              publicId: true,
              ownerId: true,
            },
          });

          if (campaign) {
            const owner = await prisma.user.findUnique({
              where: { id: campaign.ownerId },
              select: { email: true },
            });

            if (owner?.email) {
              const emailData: LeadCapturedEmailData = {
                campaignName: campaign.name,
                leadName: updatedLead.name || null,
                leadEmail: updatedLead.email || null,
                leadPhone: updatedLead.phone || null,
                campaignPublicId: campaign.publicId,
                priorityScore: updatedLead.priorityScore,
              };

              const html = generateLeadCapturedEmailTemplate(emailData);
              const result = await sendEmailToOwner({
                to: owner.email,
                subject: `Lead Updated: ${campaign.name}`,
                html,
              });

              if (!result.success) {
                console.error(
                  "Failed to send lead updated email notification:",
                  result.error
                );
              }
            }
          }
        } catch (emailError) {
          console.error(
            "Error sending lead updated email notification:",
            emailError
          );
          // Don't fail the whole operation if email fails
        }
      }

      return {
        success: true,
        message: "Lead updated",
        data: { leadId: updatedLead.id },
      };
    }

    // Create new lead with initial priority score of 50
    const lead = await prisma.lead.create({
      data: {
        campaignId: validated.campaignId,
        name: validated.name,
        email: validated.email,
        phone: validated.phone,
        priorityScore: 50,
        status: "new",
      },
    });

    // Link lead to session
    await prisma.session.update({
      where: { id: validated.sessionId },
      data: { leadId: lead.id },
    });

    // Get campaign details for email and AI ranking
    const campaign = await prisma.campaign.findUnique({
      where: { id: validated.campaignId },
      select: {
        name: true,
        publicId: true,
        ownerId: true,
        campaignType: true,
        productDetails: true,
      },
    });

    // Send email notification to campaign owner
    if (campaign) {
      try {
        const owner = await prisma.user.findUnique({
          where: { id: campaign.ownerId },
          select: { email: true },
        });

        if (owner?.email) {
          const emailData: LeadCapturedEmailData = {
            campaignName: campaign.name,
            leadName: validated.name || null,
            leadEmail: validated.email || null,
            leadPhone: validated.phone || null,
            campaignPublicId: campaign.publicId,
            priorityScore: lead.priorityScore,
          };

          const html = generateLeadCapturedEmailTemplate(emailData);
          const result = await sendEmailToOwner({
            to: owner.email,
            subject: `New Lead Captured: ${campaign.name}`,
            html,
          });

          if (!result.success) {
            console.error(
              "Failed to send lead captured email notification:",
              result.error
            );
          }
        }
      } catch (emailError) {
        console.error("Error sending lead captured email notification:", emailError);
        // Don't fail the whole operation if email fails
      }
    }

    // AI-based priority ranking: Compare with previous leads
    try {
      // Get conversation for this lead
      const leadConversations = await getConversationsByLead(lead.id);

      if (leadConversations.length > 0) {
        // Get the most recent conversation (should be the current one)
        const newConversation = leadConversations[leadConversations.length - 1];

        // Get previous conversations from this campaign (excluding current lead)
        const previousConversations = await getRecentCampaignConversations(
          validated.campaignId,
          10 // Compare with up to 10 previous leads
        );

        // Filter out conversations from the current lead
        const otherLeadConversations = previousConversations
          .filter((conv) => conv.leadId !== lead.id)
          .map((conv) => conv.messages);

        // Only do AI comparison if we have previous leads to compare with
        if (otherLeadConversations.length > 0 && campaign) {
          const comparisonResult = await compareLeadWithPrevious({
            newConversation: newConversation.messages,
            previousConversations: otherLeadConversations,
            campaignContext: {
              name: campaign.name,
              type: campaign.campaignType,
              productDetails: campaign.productDetails,
            },
          });

          // Update lead priority score with AI-computed score
          await prisma.lead.update({
            where: { id: lead.id },
            data: { priorityScore: comparisonResult.priorityScore },
          });

          console.log(
            `AI ranking for lead ${lead.id}: Score ${comparisonResult.priorityScore}/100. ${comparisonResult.reasoning}`
          );
        }
      }
    } catch (rankingError) {
      console.error("Error in AI-based priority ranking:", rankingError);
      // Don't fail the whole operation if AI ranking fails
      // Lead still gets created with default score
    }

    return {
      success: true,
      message: "Lead captured successfully",
      data: { leadId: lead.id },
    };
  } catch (error) {
    console.error("Error capturing lead:", error);
    const message =
      error instanceof Error ? error.message : "Failed to capture lead";
    return { success: false, message };
  }
}

// Send email from campaign owner
export async function sendEmailFromOwner(
  campaignId: unknown,
  to: unknown,
  subject: unknown,
  body: unknown
) {
  try {
    const validated = validateOrThrow(sendEmailFromOwnerSchema, {
      campaignId,
      to,
      subject,
      htmlBody: body,
    });
    const tokens = await getCampaignOwnerTokens(validated.campaignId);
    if (!tokens) {
      return {
        success: false,
        message:
          "Owner authentication required. Please ask the campaign owner to log in again.",
      };
    }

    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET
    );

    oauth2Client.setCredentials({
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken,
    });

    const gmail = google.gmail({ version: "v1", auth: oauth2Client });

    const message = [
      `To: ${validated.to}`,
      `From: ${tokens.email}`,
      `Subject: ${validated.subject}`,
      "",
      validated.htmlBody || validated.textBody || "",
    ].join("\n");

    const encodedMessage = Buffer.from(message)
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

    await gmail.users.messages.send({
      userId: "me",
      requestBody: { raw: encodedMessage },
    });

    return { success: true, message: "Email sent successfully" };
  } catch (error) {
    console.error("Error sending email:", error);
    const message =
      error instanceof Error ? error.message : "Failed to send email";
    return { success: false, message };
  }
}

// Update lead priority score after conversation
export async function updateLeadPriorityScore(
  campaignId: unknown,
  leadId: unknown,
  score: unknown
) {
  try {
    const validated = validateOrThrow(updateLeadPriorityPublicSchema, {
      campaignId,
      leadId,
      score,
    });

    await prisma.lead.update({
      where: { id: validated.leadId },
      data: { priorityScore: validated.score },
    });

    return {
      success: true,
      message: "Priority score updated",
      data: { priorityScore: validated.score },
    };
  } catch (error) {
    console.error("Error updating priority score:", error);
    const message =
      error instanceof Error ? error.message : "Failed to update score";
    return { success: false, message };
  }
}
