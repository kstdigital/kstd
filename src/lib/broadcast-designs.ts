// Email designs for marketing broadcasts. Browser-safe so the workspace can preview them.
import { CONTACT } from "./kst-knowledge";

export const BROADCAST_DESIGNS = ["classic", "editorial", "bulletin"] as const;
export type BroadcastDesign = (typeof BROADCAST_DESIGNS)[number];

export const BROADCAST_DESIGN_INFO: Record<BroadcastDesign, { title: string; blurb: string }> = {
  classic: { title: "Classic masthead", blurb: "Navy header band, clean white letter. Good for everyday news." },
  editorial: { title: "Editorial letter", blurb: "Large serif headline, gold rule, airy layout. Good for announcements." },
  bulletin: { title: "Executive bulletin", blurb: "Bold navy frame with a call-to-action button. Good for offers and campaigns." },
};

const SITE = "https://kingshippingtradings.com";
const NAVY = "#12224a";
const GOLD = "#f2b807";

function esc(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function footer(color: string, border: string) {
  return `<div style="padding:18px 28px;font-size:12px;line-height:1.7;color:${color};border-top:1px solid ${border}">
    ${esc(CONTACT.hq)}<br />${esc(CONTACT.phone)} · ${esc(CONTACT.email)}<br />${esc(CONTACT.hours)}
  </div>`;
}

/** Wraps already-sanitized message HTML in the chosen design. */
export function renderBroadcastDesign(opts: {
  design: BroadcastDesign;
  subject: string;
  contentHtml: string;
  recipientName?: string | null | undefined;
}) {
  const greeting = opts.recipientName ? `Dear ${esc(opts.recipientName)},` : "Hello,";
  const subject = esc(opts.subject || "News from King Shipping Trading");
  const content = `<div style="line-height:1.65">${opts.contentHtml}</div>`;

  if (opts.design === "editorial") {
    return `<!doctype html><html><body style="margin:0;background:#f6f4ef;font-family:Georgia,'Times New Roman',serif;color:#1f2430">
<div style="max-width:620px;margin:0 auto;padding:32px 16px">
  <div style="background:#ffffff;border:1px solid #e6e1d6">
    <div style="padding:28px 32px 0;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:2.5px;text-transform:uppercase;color:${NAVY};font-weight:bold">King Shipping Trading &amp; Marine Services</div>
    <h1 style="margin:18px 32px 0;font-size:30px;line-height:1.2;font-weight:normal;color:${NAVY}">${subject}</h1>
    <div style="margin:20px 32px 0;width:56px;height:3px;background:${GOLD}"></div>
    <div style="padding:24px 32px 28px;font-size:16px">
      <p style="margin:0 0 16px;font-style:italic">${greeting}</p>
      ${content}
      <p style="margin:24px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#4a5263">With regards,<br /><strong style="color:${NAVY}">The King Shipping Trading team</strong></p>
    </div>
    <div style="font-family:Arial,Helvetica,sans-serif">${footer("#8a8f99", "#eee9de")}</div>
  </div>
</div></body></html>`;
  }

  if (opts.design === "bulletin") {
    return `<!doctype html><html><body style="margin:0;background:${NAVY};font-family:Arial,Helvetica,sans-serif;color:#1f2430">
<div style="max-width:620px;margin:0 auto;padding:28px 16px">
  <div style="padding:0 4px 18px;color:#ffffff">
    <span style="display:inline-block;background:${GOLD};color:${NAVY};font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;padding:5px 10px">Bulletin</span>
    <div style="margin-top:14px;font-size:13px;letter-spacing:2px;text-transform:uppercase;font-weight:bold">King Shipping Trading &amp; Marine Services</div>
    <div style="font-size:12px;opacity:.75;margin-top:4px">One network. Global reach.</div>
  </div>
  <div style="background:#ffffff;border-top:6px solid ${GOLD}">
    <h1 style="margin:0;padding:26px 28px 0;font-size:24px;line-height:1.25;color:${NAVY};text-transform:uppercase;letter-spacing:.5px">${subject}</h1>
    <div style="padding:18px 28px 8px;font-size:15px">
      <p style="margin:0 0 14px;font-weight:bold">${greeting}</p>
      ${content}
    </div>
    <div style="padding:8px 28px 28px">
      <a href="${SITE}/request" target="_blank" rel="noopener" style="display:inline-block;background:${NAVY};color:#ffffff;text-decoration:none;font-weight:bold;font-size:13px;letter-spacing:1.5px;text-transform:uppercase;padding:14px 22px">Request a service</a>
    </div>
    ${footer("#7a8395", "#e3e7ef")}
  </div>
</div></body></html>`;
  }

  return `<!doctype html><html><body style="margin:0;background:#eef1f7;font-family:Arial,Helvetica,sans-serif;color:#1f2430">
<div style="max-width:620px;margin:0 auto;padding:24px">
  <div style="background:${NAVY};color:#ffffff;padding:20px 22px;border-bottom:4px solid ${GOLD}">
    <div style="font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;font-size:15px">King Shipping Trading &amp; Marine Services</div>
    <div style="font-size:12px;opacity:.8;margin-top:4px">One network. Global reach.</div>
  </div>
  <div style="background:#ffffff;padding:24px 22px;font-size:15px">
    <p style="margin:0 0 16px;font-weight:bold">${greeting}</p>
    ${content}
  </div>
  <div style="background:#ffffff">${footer("#7a8395", "#e3e7ef")}</div>
</div></body></html>`;
}
