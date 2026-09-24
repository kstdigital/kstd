// ZeptoMail (Zoho) transactional sending. Server-only.
const ZEPTOMAIL_API = "https://api.zeptomail.com/v1.1/email";

export const SENDERS = {
  accounts: { address: "accounts@kingshippingtradings.com", name: "King Shipping Trading Accounts" },
  marketing: { address: "marketing@kingshippingtradings.com", name: "King Shipping Trading" },
  ops: { address: "ops@kingshippingtradings.com", name: "King Shipping Trading Operations" },
} as const;

export type ZeptoResult =
  | { sent: true; messageId: string | null }
  | { sent: false; reason: "missing_token" | "provider_error"; error: string };

export type ZeptoAttachment = { name: string; content: string; mimeType: string };

export async function sendZeptoMail(input: {
  to: string;
  toName?: string | undefined;
  subject: string;
  html: string;
  sender?: keyof typeof SENDERS;
  attachments?: ZeptoAttachment[] | undefined;
}): Promise<ZeptoResult> {
  const token = process.env["ZEPTOMAIL_TOKEN"];
  if (!token) {
    return {
      sent: false,
      reason: "missing_token",
      error: "ZeptoMail is not connected yet — the message was saved but not emailed.",
    };
  }

  const from = SENDERS[input.sender ?? "accounts"];
  const authorization = token.trim().toLowerCase().startsWith("zoho-enczapikey")
    ? token.trim()
    : `Zoho-enczapikey ${token.trim()}`;

  let response: Response;
  try {
    response = await fetch(ZEPTOMAIL_API, {
      method: "POST",
      headers: {
        Authorization: authorization,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        from: { address: from.address, name: from.name },
        to: [{ email_address: { address: input.to, name: input.toName ?? input.to } }],
        subject: input.subject,
        htmlbody: withLogo(input.html),
        ...(input.attachments?.length
          ? {
              attachments: input.attachments.map((file) => ({
                name: file.name,
                content: file.content,
                mime_type: file.mimeType,
              })),
            }
          : {}),
      }),
    });
  } catch (error) {
    return { sent: false, reason: "provider_error", error: (error as Error).message };
  }

  const text = await response.text();
  if (!response.ok) {
    console.error(`ZeptoMail send failed [${response.status}]: ${text}`);
    return { sent: false, reason: "provider_error", error: `[${response.status}] ${text}` };
  }

  let messageId: string | null = null;
  try {
    messageId = (JSON.parse(text) as { request_id?: string }).request_id ?? null;
  } catch {
    messageId = null;
  }
  return { sent: true, messageId };
}

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function reminderHtml(body: string) {
  const paragraphs = body
    .split(/\n{2,}/)
    .map((block) => `<p style="margin:0 0 14px;line-height:1.6">${escapeHtml(block).replace(/\n/g, "<br />")}</p>`)
    .join("");

  return `<!doctype html><html><body style="margin:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#1f2430">
<div style="max-width:600px;margin:0 auto;padding:24px">
<div style="background:#12224a;color:#ffffff;padding:18px 20px;font-weight:bold;letter-spacing:1px;text-transform:uppercase">King Shipping Trading &amp; Marine Services</div>
<div style="border:1px solid #e3e7ef;border-top:none;padding:22px 20px;font-size:15px">${paragraphs}</div>
<p style="color:#7a8395;font-size:12px;margin-top:16px">King Shipping Trading &amp; Marine Services · Lagos, Nigeria</p>
</div></body></html>`;
}

const LOGO_URL = "https://kstd.lovable.app/brand/king-logo.png";

/** Puts the company logo at the top of every outgoing email. */
function withLogo(html: string) {
  if (html.includes(LOGO_URL)) return html;
  const banner = `<div style="text-align:center;padding:20px 0 8px;background:#ffffff"><img src="${LOGO_URL}" alt="King Shipping Trading" width="72" height="72" style="display:inline-block;width:72px;height:72px;border:0"></div>`;
  const m = html.match(/<body[^>]*>/i);
  return m ? html.replace(m[0], m[0] + banner) : banner + html;
}
