// Confirmation email for public quote/service requests. Server-only.
import { escapeHtml } from "./zeptomail.server";

export function quoteConfirmationHtml(input: {
  contactName: string;
  requestNumber: string;
  serviceTitle: string;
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
<p style="margin:0 0 14px;line-height:1.6">Thank you for your request for <strong>${escapeHtml(
    input.serviceTitle,
  )}</strong>. Our operations team has received it and will respond with a tailored quote.</p>
<p style="margin:0 0 14px;line-height:1.6">Your reference number is <strong>${escapeHtml(
    input.requestNumber,
  )}</strong> — please quote it when you contact us.</p>
${
  rows
    ? `<table style="border-collapse:collapse;margin:18px 0;width:100%"><tbody>${rows}</tbody></table>`
    : ""
}
<p style="margin:0 0 14px;line-height:1.6">Need to speak to someone now? Call +234 916 125 1826 (Monday – Saturday, 7:00am – 7:00pm) or reply to this email.</p>
<p style="margin:0;line-height:1.6">Kind regards,<br />Operations Team<br />King Shipping Trading</p>
</div>
<p style="color:#7a8395;font-size:12px;margin-top:16px">King Shipping Trading &amp; Marine Services · 27 Calucrick Road, Apapa 102272, Lagos, Nigeria</p>
</div></body></html>`;
}

/** Internal alert to the operations desk when the chatbot hands a visitor over. */
export function handoverAlertHtml(input: {
  requestNumber: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  summary: string;
  note?: string | null;
}) {
  const row = (label: string, value: string | null) =>
    `<tr><td style="padding:6px 12px 6px 0;color:#7a8395;font-size:13px;vertical-align:top">${escapeHtml(
      label,
    )}</td><td style="padding:6px 0;font-size:14px">${escapeHtml(value || "Not provided")}</td></tr>`;

  return `<!doctype html><html><body style="margin:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#1f2430">
<div style="max-width:620px;margin:0 auto;padding:24px">
<div style="background:#12224a;color:#ffffff;padding:18px 20px;font-weight:bold;letter-spacing:1px;text-transform:uppercase">Chat handover — action needed</div>
<div style="border:1px solid #e3e7ef;border-top:none;padding:22px 20px;font-size:15px">
<p style="margin:0 0 14px;line-height:1.6">King Assist has passed a website visitor to the team. Request <strong>${escapeHtml(
    input.requestNumber,
  )}</strong>.</p>
<table style="border-collapse:collapse;margin:0 0 18px;width:100%"><tbody>
${row("Name", input.name)}
${row("Phone", input.phone)}
${row("Email", input.email)}
${row("What they need", input.summary)}
${input.note ? row("Visitor note", input.note) : ""}
</tbody></table>
<p style="margin:0;line-height:1.6">Open Support requests &amp; quotes in the workspace to reply.</p>
</div>
<p style="color:#7a8395;font-size:12px;margin-top:16px">King Shipping Trading &amp; Marine Services · 27 Calucrick Road, Apapa 102272, Lagos, Nigeria</p>
</div></body></html>`;
}

/** Staff reply to a quote request, sent from ops@. */
export function quoteReplyHtml(input: {
  contactName: string;
  requestNumber: string;
  message: string;
}) {
  const paragraphs = input.message
    .split(/\n{2,}/)
    .map(
      (block) =>
        `<p style="margin:0 0 14px;line-height:1.6">${escapeHtml(block).replace(/\n/g, "<br />")}</p>`,
    )
    .join("");

  return `<!doctype html><html><body style="margin:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#1f2430">
<div style="max-width:620px;margin:0 auto;padding:24px">
<div style="background:#12224a;color:#ffffff;padding:18px 20px;font-weight:bold;letter-spacing:1px;text-transform:uppercase">King Shipping Trading &amp; Marine Services</div>
<div style="border:1px solid #e3e7ef;border-top:none;padding:22px 20px;font-size:15px">
<p style="margin:0 0 14px;line-height:1.6">Dear ${escapeHtml(input.contactName)},</p>
<p style="margin:0 0 14px;line-height:1.6">Regarding your request <strong>${escapeHtml(
    input.requestNumber,
  )}</strong>:</p>
${paragraphs}
<p style="margin:0 0 14px;line-height:1.6">You can reply to this email or call +234 916 125 1826 (Monday – Saturday, 7:00am – 7:00pm).</p>
<p style="margin:0;line-height:1.6">Kind regards,<br />Operations Team<br />King Shipping Trading</p>
</div>
<p style="color:#7a8395;font-size:12px;margin-top:16px">King Shipping Trading &amp; Marine Services · 27 Calucrick Road, Apapa 102272, Lagos, Nigeria</p>
</div></body></html>`;
}
