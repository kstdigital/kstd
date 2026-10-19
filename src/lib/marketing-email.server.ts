// Marketing email bodies sent from marketing@. Server-only.
import { escapeHtml } from "./zeptomail.server";
import { CONTACT } from "./kst-knowledge";

export type MarketingTemplateId = "new_client" | "overdue_balance" | "shipping_update";

export const MARKETING_TEMPLATES: {
  id: MarketingTemplateId;
  title: string;
  blurb: string;
  defaultSubject: string;
  defaultMessage: string;
}[] = [
  {
    id: "new_client",
    title: "New client welcome",
    blurb: "Introduces the company and the services available to a newly onboarded account.",
    defaultSubject: "Welcome to King Shipping Trading & Marine Services",
    defaultMessage:
      "Thank you for choosing King Shipping Trading & Marine Services. Your account is now open and our operations desk is ready to move your cargo. This note sets out what we handle and who to reach.",
  },
  {
    id: "overdue_balance",
    title: "Overdue balance notice",
    blurb: "Reminds a client of the amount outstanding on their account and how to settle it.",
    defaultSubject: "Your account balance with King Shipping Trading",
    defaultMessage:
      "Our accounts team has reviewed your file and there is an amount still outstanding. Kindly arrange settlement, or reply to this email if payment is already on the way.",
  },
  {
    id: "shipping_update",
    title: "Shipping update",
    blurb: "Sends the latest position and status of a client's active shipments.",
    defaultSubject: "Latest update on your shipments",
    defaultMessage:
      "Here is the latest position of the cargo we are currently moving for you. Reply to this email if you need documents, a revised ETA or delivery arrangements.",
  },
];

export type MarketingContext = {
  company_name: string;
  contact_name: string | null;
  outstanding?: number;
  currency?: string;
  shipments?: {
    reference: string;
    origin: string;
    destination: string;
    status: string;
    progress_percent: number;
    vessel_name: string | null;
    eta: string | null;
    last_update: string | null;
  }[];
};

function money(amount: number, currency: string) {
  return `${currency} ${amount.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

const SERVICE_LINES = [
  "Maritime services — ship agency, husbandry, port operations and vessel clearance",
  "Logistics & freight forwarding — ocean and air freight, customs clearance, haulage, warehousing",
  "Oil & gas support — offshore logistics, equipment movement and supply base operations",
  "Construction & projects — project cargo, heavy lift and site logistics",
];

function block(html: string) {
  return `<div style="margin:0 0 16px;line-height:1.6">${html}</div>`;
}

function bodyFor(template: MarketingTemplateId, message: string, ctx: MarketingContext) {
  const greeting = ctx.contact_name ? `Dear ${escapeHtml(ctx.contact_name)},` : "Hello,";
  const intro = block(`<strong>${greeting}</strong>`) + block(escapeHtml(message).replace(/\n/g, "<br />"));

  if (template === "new_client") {
    return (
      intro +
      block(
        `<table role="presentation" style="width:100%;border-collapse:collapse">${SERVICE_LINES.map(
          (line) =>
            `<tr><td style="padding:8px 10px;border-left:3px solid #f2b807;background:#f6f8fc;font-size:14px">${escapeHtml(
              line,
            )}</td></tr><tr><td style="height:6px"></td></tr>`,
        ).join("")}</table>`,
      )
    );
  }

  if (template === "overdue_balance") {
    const outstanding = ctx.outstanding ?? 0;
    return (
      intro +
      block(
        `<div style="background:#12224a;color:#ffffff;padding:16px 18px">
           <div style="font-size:12px;letter-spacing:1px;text-transform:uppercase;opacity:.75">Amount outstanding</div>
           <div style="font-size:24px;font-weight:bold;margin-top:4px">${escapeHtml(
             money(outstanding, ctx.currency ?? "NGN"),
           )}</div>
         </div>`,
      ) +
      block(
        `<span style="font-size:14px;color:#57607a">Account: ${escapeHtml(ctx.company_name)}. Payment details are shown on your invoices — our accounts team can resend any of them on request.</span>`,
      )
    );
  }

  const shipments = ctx.shipments ?? [];
  const rows = shipments.length
    ? shipments
        .map(
          (s) => `<tr><td style="padding:12px 14px;background:#f6f8fc;font-size:14px">
            <div style="font-weight:bold">${escapeHtml(s.reference)} · ${escapeHtml(
              s.status.replace(/_/g, " "),
            )} · ${s.progress_percent}%</div>
            <div style="color:#57607a">${escapeHtml(s.origin)} → ${escapeHtml(s.destination)}${
              s.vessel_name ? ` · ${escapeHtml(s.vessel_name)}` : ""
            }</div>
            ${s.eta ? `<div style="color:#57607a">ETA ${escapeHtml(new Date(s.eta).toDateString())}</div>` : ""}
            ${s.last_update ? `<div style="color:#57607a">${escapeHtml(s.last_update)}</div>` : ""}
          </td></tr><tr><td style="height:8px"></td></tr>`,
        )
        .join("")
    : `<tr><td style="padding:12px 14px;background:#f6f8fc;font-size:14px;color:#57607a">No active shipments on your account right now.</td></tr>`;

  return intro + block(`<table role="presentation" style="width:100%;border-collapse:collapse">${rows}</table>`);
}

export function marketingHtml(
  template: MarketingTemplateId,
  message: string,
  ctx: MarketingContext,
) {
  return `<!doctype html><html><body style="margin:0;background:#eef1f7;font-family:Arial,Helvetica,sans-serif;color:#1f2430">
<div style="max-width:620px;margin:0 auto;padding:24px">
  <div style="background:#12224a;color:#ffffff;padding:20px 22px">
    <div style="font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;font-size:15px">King Shipping Trading &amp; Marine Services</div>
    <div style="font-size:12px;opacity:.8;margin-top:4px">One network. Global reach.</div>
  </div>
  <div style="background:#ffffff;padding:24px 22px;font-size:15px">${bodyFor(template, message, ctx)}</div>
  <div style="background:#ffffff;border-top:1px solid #e3e7ef;padding:16px 22px;font-size:12px;color:#7a8395;line-height:1.6">
    ${escapeHtml(CONTACT.hq)}<br />
    ${escapeHtml(CONTACT.phone)} · ${escapeHtml(CONTACT.email)}<br />
    ${escapeHtml(CONTACT.hours)}
  </div>
</div></body></html>`;
}

/** Plain branded broadcast for a free-form email list (no customer account context). */
const ALLOWED_TAGS = new Set(["b", "strong", "i", "em", "u", "s", "p", "br", "ul", "ol", "li", "h2", "h3", "a", "blockquote", "div", "img"]);

/** Keeps only simple formatting tags from the rich-text editor; strips every attribute except safe link targets. */
export function sanitizeRichHtml(input: string) {
  return input
    .replace(/<(script|style|iframe|object|embed)[\s\S]*?<\/\1>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (full, rawTag: string, attrs: string) => {
      const tag = rawTag.toLowerCase();
      if (!ALLOWED_TAGS.has(tag)) return "";
      if (full.startsWith("</")) return `</${tag}>`;
      if (tag === "a") {
        const m = attrs.match(/href\s*=\s*("([^"]*)"|'([^']*)')/i);
        const href = (m?.[2] ?? m?.[3] ?? "").trim();
        if (!/^(https?:|mailto:)/i.test(href)) return "<a>";
        return `<a href="${escapeHtml(href)}" style="color:#12224a" target="_blank" rel="noopener">`;
      }
      if (tag === "img") {
        const m = attrs.match(/src\s*=\s*("([^"]*)"|'([^']*)')/i);
        const src = (m?.[2] ?? m?.[3] ?? "").trim();
        if (!/^https:\/\//i.test(src)) return "";
        return `<img src="${escapeHtml(src)}" alt="" style="display:block;max-width:100%;height:auto;margin:8px 0;border:0">`;
      }
      if (tag === "blockquote") return `<blockquote style="margin:0 0 14px;padding-left:12px;border-left:3px solid #f2b807">`;
      if (tag === "p") return `<p style="margin:0 0 14px;line-height:1.6">`;
      return `<${tag}>`;
    });
}

export function broadcastHtml(message: string, recipientName?: string | null) {
  const greeting = recipientName ? `Dear ${escapeHtml(recipientName)},` : "Hello,";
  const isRich = /<[a-z][^>]*>/i.test(message);
  const content = isRich ? sanitizeRichHtml(message) : escapeHtml(message).replace(/\n/g, "<br />");
  const body = block(`<strong>${greeting}</strong>`) + block(content);
  return `<!doctype html><html><body style="margin:0;background:#eef1f7;font-family:Arial,Helvetica,sans-serif;color:#1f2430">
<div style="max-width:620px;margin:0 auto;padding:24px">
  <div style="background:#12224a;color:#ffffff;padding:20px 22px">
    <div style="font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;font-size:15px">King Shipping Trading &amp; Marine Services</div>
    <div style="font-size:12px;opacity:.8;margin-top:4px">One network. Global reach.</div>
  </div>
  <div style="background:#ffffff;padding:24px 22px;font-size:15px">${body}</div>
  <div style="background:#ffffff;border-top:1px solid #e3e7ef;padding:16px 22px;font-size:12px;color:#7a8395;line-height:1.6">
    ${escapeHtml(CONTACT.hq)}<br />
    ${escapeHtml(CONTACT.phone)} · ${escapeHtml(CONTACT.email)}<br />
    ${escapeHtml(CONTACT.hours)}
  </div>
</div></body></html>`;
}
