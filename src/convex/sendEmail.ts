"use node";

import { Resend } from "resend";
import { v } from "convex/values";
import { action } from "./_generated/server";

/**
 * Notification email for new contact-form submissions.
 *
 * Runs in the Node.js runtime ("use node") so it can read server-side
 * environment variables and use the Resend SDK. The API key never leaves
 * the backend.
 *
 * Environment variables:
 *   RESEND_API_KEY  — required to actually send (set in the Keys UI)
 *   CONTACT_EMAIL   — recipient; defaults to the owner's email
 */
export const sendContactNotification = action({
  args: {
    name: v.string(),
    email: v.string(),
    subject: v.string(),
    message: v.string(),
  },
  handler: async (_ctx, args) => {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      // Not configured yet — the message is still stored in the database.
      return { status: "not_configured" as const };
    }

    const to = process.env.CONTACT_EMAIL ?? "aarpatel2006a@gmail.com";

    try {
      const resend = new Resend(apiKey);
      const { error } = await resend.emails.send({
        // NOTE: replace `onboarding@resend.dev` with a verified sender
        // (e.g. `notifications@yourdomain.com`) once a domain is verified
        // in Resend. The onboarding address only delivers to the account
        // owner's inbox.
        from: "Aaryan Patel — Portfolio <onboarding@resend.dev>",
        to: [to],
        replyTo: args.email,
        subject: `New portfolio contact — ${args.subject}`,
        html: buildEmailTemplate(args),
      });

      if (error) {
        console.error("[email] Resend API error:", error);
        return { status: "failed" as const };
      }
      return { status: "sent" as const };
    } catch (error) {
      console.error("[email] failed to send notification:", error);
      return { status: "failed" as const };
    }
  },
});

function buildEmailTemplate(args: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  const timestamp = new Date().toLocaleString("en-US", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });

  const row = (label: string, value: string) => `
    <tr>
      <td style="padding:10px 16px;font-size:12px;letter-spacing:0.04em;text-transform:uppercase;color:#64748b;vertical-align:top;white-space:nowrap;">${label}</td>
      <td style="padding:10px 16px;font-size:14px;color:#0f172a;vertical-align:top;">${escapeHtml(value)}</td>
    </tr>`;

  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f1f5f9;padding:32px 16px;">
      <tr><td align="center">
        <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
          <tr>
            <td style="padding:28px 32px;background-color:#0f172a;">
              <p style="margin:0;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#94a3b8;">Portfolio contact</p>
              <h1 style="margin:6px 0 0;font-size:20px;color:#ffffff;font-weight:600;">New message received</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 32px;">
              <p style="margin:0 0 4px;font-size:15px;color:#0f172a;"><strong>${escapeHtml(args.name)}</strong> reached out via the portfolio contact form.</p>
              <p style="margin:0 0 20px;font-size:13px;color:#64748b;">${timestamp}</p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e2e8f0;border-radius:12px;">
                ${row("Name", args.name)}
                ${row("Email", args.email)}
                ${row("Subject", args.subject)}
              </table>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e2e8f0;border-radius:12px;margin-top:12px;">
                <tr>
                  <td style="padding:10px 16px;font-size:12px;letter-spacing:0.04em;text-transform:uppercase;color:#64748b;">Message</td>
                </tr>
                <tr>
                  <td style="padding:4px 16px 16px;font-size:14px;line-height:1.6;color:#0f172a;white-space:pre-wrap;">${escapeHtml(args.message)}</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 32px;background-color:#f8fafc;border-top:1px solid #e2e8f0;">
              <p style="margin:0;font-size:12px;color:#94a3b8;">Reply directly to ${escapeHtml(args.email)} or manage this message from the portfolio inbox.</p>
            </td>
          </tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
