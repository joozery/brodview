import nodemailer from "nodemailer";
import type { Locale } from "@/i18n/config";
import type { BookingRequest } from "./validate";

function getConfig() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, BOOKING_TO_EMAIL, BOOKING_FROM_EMAIL } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !BOOKING_TO_EMAIL) return null;
  const port = Number(SMTP_PORT || 465);
  return {
    transport: {
      host: SMTP_HOST,
      port,
      secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    },
    to: BOOKING_TO_EMAIL,
    from: BOOKING_FROM_EMAIL || SMTP_USER,
  };
}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

const languageNames: Record<Locale, string> = { en: "English", th: "Thai", zh: "Chinese" };

// The email goes to the villa team, so it stays in English; it notes the guest's site language.
type FormKind = "contact" | "villa";

function buildMessage(b: BookingRequest, lang: Locale, formKind: FormKind) {
  const villaName = b.villa?.name ?? "Any villa";

  const rows: [string, string][] =
    formKind === "contact"
      ? [
          ["Name", b.name],
          ["Email", b.email],
          ["Check-in", formatDate(b.checkIn)],
          ["Check-out", formatDate(b.checkOut)],
          ["Guests", String(b.guests)],
          ["Villa", villaName],
          ["Language", languageNames[lang]],
        ]
      : [
          ["Villa", villaName],
          ["Check-in", formatDate(b.checkIn)],
          ["Check-out", formatDate(b.checkOut)],
          ["Nights", String(b.nights)],
          ["Guests", String(b.guests)],
          ["Name", b.name],
          ["Email", b.email],
          ["Phone", b.phone || "—"],
          ["Language", languageNames[lang]],
        ];

  const subject = `${formKind === "villa" ? "Booking request" : "Contact request"}: ${villaName}, ${formatDate(b.checkIn)} – ${formatDate(b.checkOut)}`;

  const text = [
    `${formKind === "villa" ? "New booking request" : "New contact request"} from the BroadView website`,
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    ...(formKind === "villa" ? ["", "Message:", b.message || "—"] : []),
  ].join("\n");

  const messageSection =
    formKind === "villa"
      ? `<h3 style="margin:20px 0 6px;color:#9b7424">Message</h3><p style="white-space:pre-wrap;margin:0">${escapeHtml(b.message || "—")}</p>`
      : "";

  const html = `
  <div style="font-family:Arial,sans-serif;color:#1f1a14;max-width:560px">
    <h2 style="color:#9b7424;margin:0 0 4px">${formKind === "villa" ? "New booking request" : "New contact request"}</h2>
    <p style="margin:0 0 16px;color:#5f574c">Sent from the BroadView Properties website. Reply to this email to answer the guest.</p>
    <table style="border-collapse:collapse;width:100%">
      ${rows
        .map(
          ([k, v]) =>
            `<tr><td style="padding:8px 12px;border-bottom:1px solid #eee;color:#5f574c;width:120px">${k}</td><td style="padding:8px 12px;border-bottom:1px solid #eee;font-weight:600">${escapeHtml(v)}</td></tr>`,
        )
        .join("")}
    </table>
    ${messageSection}
  </div>`;

  return { subject, text, html };
}

export type SendResult = { ok: true; preview?: boolean } | { ok: false; reason: "not-configured" | "send-failed" };

export async function sendBookingEmail(booking: BookingRequest, lang: Locale, formKind: FormKind): Promise<SendResult> {
  const message = buildMessage(booking, lang, formKind);
  const config = getConfig();

  if (!config) {
    if (process.env.NODE_ENV !== "production") {
      // Local development without SMTP settings: print the email instead of sending it.
      console.info("[booking] SMTP not configured, email not sent. Preview:\n" + message.text);
      return { ok: true, preview: true };
    }
    console.error("[booking] SMTP is not configured (see .env.example)");
    return { ok: false, reason: "not-configured" };
  }

  try {
    await nodemailer.createTransport(config.transport).sendMail({
      from: `"BroadView Website" <${config.from}>`,
      to: config.to,
      replyTo: `"${booking.name.replace(/"/g, "")}" <${booking.email}>`,
      subject: message.subject,
      text: message.text,
      html: message.html,
    });
    return { ok: true };
  } catch (error) {
    console.error("[booking] Failed to send email", error);
    return { ok: false, reason: "send-failed" };
  }
}
