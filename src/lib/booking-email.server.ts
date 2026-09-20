// Confirmation email for public shipment bookings. Server-only.
import { escapeHtml } from "./zeptomail.server";

export function bookingConfirmationHtml(input: {
  contactName: string;
  reference: string;
  details: Record<string, string>;
}) {
  const rows = Object.entries(input.details)
    .map(
      ([key, value]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#7a8395;font-size:13px;text-transform:capitalize;vertical-align:top">${escapeHtml(
          key.replace(/_/g, " "),
        )}</td><td style="padding:6px 0;font-size:14px">${escapeHtml(value)}</td></tr>`,
    )
    .join("");

  return `<!doctype html><html><body style="margin:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#1f2430">
<div style="max-width:620px;margin:0 auto;padding:24px">
<div style="background:#12224a;color:#ffffff;padding:18px 20px;font-weight:bold;letter-spacing:1px;text-transform:uppercase">King Shipping Trading &amp; Marine Services</div>
<div style="border:1px solid #e3e7ef;border-top:none;padding:22px 20px;font-size:15px">
<p style="margin:0 0 14px;line-height:1.6">Dear ${escapeHtml(input.contactName)},</p>
<p style="margin:0 0 14px;line-height:1.6">Your shipment booking has been received. Your tracking reference is <strong>${escapeHtml(
    input.reference,
  )}</strong> — enter it on our Track &amp; Trace page at any time to see the current status.</p>
${rows ? `<table style="border-collapse:collapse;margin:18px 0;width:100%"><tbody>${rows}</tbody></table>` : ""}
<p style="margin:0 0 14px;line-height:1.6">Our operations desk will confirm the details and move the booking forward. Call +234 916 125 1826 (Monday – Saturday, 7:00am – 7:00pm) or reply to this email if anything needs to change.</p>
<p style="margin:0;line-height:1.6">Kind regards,<br />Operations Team<br />King Shipping Trading</p>
</div>
<p style="color:#7a8395;font-size:12px;margin-top:16px">King Shipping Trading &amp; Marine Services · 27 Calucrick Road, Apapa 102272, Lagos, Nigeria</p>
</div></body></html>`;
}
