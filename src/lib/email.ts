import { Resend } from "resend";
import nodemailer from "nodemailer";
import { SITE_CONFIG } from "@/config/site";

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendEmail(msg: EmailMessage): Promise<{ sent: boolean; mode: string }> {
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const resend = new Resend(resendKey);
      const from = process.env.EMAIL_FROM || "KD Interior <onboarding@resend.dev>";
      await resend.emails.send({
        from,
        to: msg.to,
        subject: msg.subject,
        html: msg.html,
        text: msg.text,
      });
      return { sent: true, mode: "RESEND" };
    } catch (err) {
      console.error("[email:resend] Failed to send email:", err);
      return { sent: false, mode: "RESEND_ERROR" };
    }
  }

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: msg.to,
        subject: msg.subject,
        html: msg.html,
        text: msg.text,
      });
      return { sent: true, mode: "SMTP" };
    } catch (err) {
      console.error("[email:smtp] Failed to send email:", err);
      return { sent: false, mode: "SMTP_ERROR" };
    }
  }

  // Safe local dev fallback when email credentials aren't configured yet
  console.info(
    `[email:dev-log] To: ${msg.to} | Subject: ${msg.subject}\n${msg.text}\n---`
  );
  return { sent: true, mode: "DEV_LOG" };
}

export async function sendNewEnquiryEmails(params: {
  requestId: string;
  source: string;
  name: string;
  phone: string;
  email?: string;
  city?: string;
  propertyType?: string;
  summaryLine?: string;
  estimateLabel?: string;
}) {
  const adminTo = process.env.ADMIN_NOTIFICATION_EMAIL || SITE_CONFIG.email;
  const adminSubject = `New ${params.source} Enquiry (${params.requestId}) — ${params.name}`;
  const adminText = [
    `New enquiry received on ${SITE_CONFIG.brandName}`,
    `Request ID: ${params.requestId}`,
    `Source: ${params.source}`,
    `Name: ${params.name}`,
    `Phone: ${params.phone}`,
    params.email ? `Email: ${params.email}` : null,
    params.city ? `City: ${params.city}` : null,
    params.propertyType ? `Property: ${params.propertyType}` : null,
    params.estimateLabel ? `Estimate: ${params.estimateLabel}` : null,
    params.summaryLine ? `Details: ${params.summaryLine}` : null,
    `View in Admin Panel: ${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/admin/enquiries`,
  ]
    .filter(Boolean)
    .join("\n");

  const adminHtml = `
    <div style="font-family:Arial,sans-serif;max-width:600px;background:#F7F3EC;padding:24px;border:1px solid #B8935A;">
      <h2 style="color:#1C1A17;margin:0 0 12px;">New Enquiry — ${escapeHtml(params.requestId)}</h2>
      <p style="color:#5A3E2B;margin:0 0 16px;">Source: <strong>${escapeHtml(params.source)}</strong></p>
      <table style="width:100%;border-collapse:collapse;background:#fff;padding:12px;">
        <tr><td style="padding:8px;border-bottom:1px solid #eee;"><strong>Name</strong></td><td style="padding:8px;border-bottom:1px solid #eee;">${escapeHtml(params.name)}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #eee;"><strong>Phone</strong></td><td style="padding:8px;border-bottom:1px solid #eee;">${escapeHtml(params.phone)}</td></tr>
        ${params.email ? `<tr><td style="padding:8px;border-bottom:1px solid #eee;"><strong>Email</strong></td><td style="padding:8px;border-bottom:1px solid #eee;">${escapeHtml(params.email)}</td></tr>` : ""}
        ${params.city ? `<tr><td style="padding:8px;border-bottom:1px solid #eee;"><strong>City</strong></td><td style="padding:8px;border-bottom:1px solid #eee;">${escapeHtml(params.city)}</td></tr>` : ""}
        ${params.estimateLabel ? `<tr><td style="padding:8px;border-bottom:1px solid #eee;"><strong>Estimate</strong></td><td style="padding:8px;border-bottom:1px solid #eee;">${escapeHtml(params.estimateLabel)}</td></tr>` : ""}
      </table>
      ${params.summaryLine ? `<p style="color:#1C1A17;margin-top:16px;">${escapeHtml(params.summaryLine)}</p>` : ""}
    </div>
  `;

  await sendEmail({ to: adminTo, subject: adminSubject, html: adminHtml, text: adminText });

  if (params.email) {
    const custSubject = `We received your request (${params.requestId}) — ${SITE_CONFIG.brandName}`;
    const custText = [
      `Hello ${params.name},`,
      ``,
      `Thank you for contacting ${SITE_CONFIG.brandName}. We have received your enquiry with Request ID: ${params.requestId}.`,
      `Our team will review your requirements and connect with you shortly.`,
      ``,
      `You can track your request status anytime using your Request ID and phone number at:`,
      `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/track`,
      ``,
      `Note: ${SITE_CONFIG.disclaimer}`,
      ``,
      `Warm regards,`,
      `${SITE_CONFIG.brandName}`,
      `${SITE_CONFIG.phone} | ${SITE_CONFIG.email}`,
    ].join("\n");

    const custHtml = `
      <div style="font-family:Arial,sans-serif;max-width:600px;background:#F7F3EC;padding:28px;border:1px solid #B8935A;color:#1C1A17;">
        <h2 style="margin:0 0 8px;color:#1C1A17;">${escapeHtml(SITE_CONFIG.brandName)}</h2>
        <p style="margin:0 0 18px;color:#5A3E2B;font-size:13px;">${escapeHtml(SITE_CONFIG.tagline)}</p>
        <p>Hello <strong>${escapeHtml(params.name)}</strong>,</p>
        <p>Thank you for reaching out. Your request has been saved with Reference ID:</p>
        <div style="background:#1C1A17;color:#F7F3EC;padding:12px 16px;font-size:18px;letter-spacing:1px;display:inline-block;margin:8px 0 16px;">
          ${escapeHtml(params.requestId)}
        </div>
        <p>Our team will review your details and get in touch with you shortly. You can also call or WhatsApp us on <strong>${escapeHtml(SITE_CONFIG.phone)}</strong>.</p>
        <p style="font-size:12px;color:#5A3E2B;margin-top:20px;"><em>${escapeHtml(SITE_CONFIG.disclaimer)}</em></p>
      </div>
    `;

    await sendEmail({ to: params.email, subject: custSubject, html: custHtml, text: custText });
  }
}
