import { Resend } from 'resend';
import { env } from './env';
import type { EmailNotificationParams, EmailSendResult } from '@/types/email.type';

const resend = new Resend(env.RESEND_API_KEY);

/**
 * Send a confirmation email to a recipient (e.g., meeting attendee)
 */
export async function sendConfirmationEmail(
    to: string,
    subject: string,
    html: string
): Promise<EmailSendResult> {
    try {
        const result = await resend.emails.send({
            from: `RisinLoop <${env.RISINLOOP_ADMIN_EMAIL}>`,
            to: [to],
            subject: subject,
            html: html,
        });

        if (result.error) {
            console.error('Resend API error:', result.error);
            return {
                success: false,
                error: result.error.message || 'Failed to send email',
            };
        }

        return {
            success: true,
            messageId: result.data?.id,
        };
    } catch (error) {
        console.error('Error sending confirmation email:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}

/**
 * Send email notification to campaign owner
 */
export async function sendEmailToOwner(
    params: EmailNotificationParams
): Promise<EmailSendResult> {
    try {
        const result = await resend.emails.send({
            from: `RisinLoop <${env.RISINLOOP_ADMIN_EMAIL}>`,
            to: [params.to],
            subject: params.subject,
            html: params.html,
        });

        if (result.error) {
            console.error('Resend API error:', result.error);
            return {
                success: false,
                error: result.error.message || 'Failed to send email',
            };
        }

        return {
            success: true,
            messageId: result.data?.id,
        };
    } catch (error) {
        console.error('Error sending email to owner:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}