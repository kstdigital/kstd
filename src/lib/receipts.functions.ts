import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const input = z.object({ payment_id: z.string().uuid() });

export type ReceiptOutcome = { status: "sent" | "skipped" | "pending" | "failed"; message: string };

function money(amount: number, currency: string) {
  return `${currency} ${amount.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function toBase64(bytes: Uint8Array) {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

/** Emails a branded payment receipt from accounts@ for one recorded payment. */
export const sendPaymentReceipt = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => input.parse(data))
  .handler(async ({ data, context }): Promise<ReceiptOutcome> => {
    const { data: payment, error } = await context.supabase
      .from("payments")
      .select(
        "id, amount, currency, method, reference, paid_on, customer_id, invoice_id, customers(company_name, contact_name, email), invoices(invoice_number)",
      )
      .eq("id", data.payment_id)
      .single();
    if (error) throw new Error(error.message);

    const customer = (payment as { customers: { company_name: string; contact_name: string | null; email: string | null } | null })
      .customers;
    if (!customer?.email) {
      return { status: "skipped", message: "No email on this client's record — receipt not sent." };
    }

    const amount = Number(payment.amount);
    const invoiceNumber =
      (payment as { invoices: { invoice_number: string } | null }).invoices?.invoice_number ?? null;
    const subject = invoiceNumber
      ? `Payment received — ${money(amount, payment.currency)} for invoice ${invoiceNumber}`
      : `Payment received — ${money(amount, payment.currency)}`;

    const { escapeHtml, sendZeptoMail } = await import("./zeptomail.server");
    const { CONTACT } = await import("./kst-knowledge");

    const attachments: { name: string; content: string; mimeType: string }[] = [];
    if (payment.invoice_id) {
      try {
        const { buildInvoicePdf } = await import("./invoice-pdf.server");
        const { collectInvoiceDocument } = await import("./invoice-document.server");
        const doc = await collectInvoiceDocument(context.supabase as never, payment.invoice_id, "receipt");
        const bytes = await buildInvoicePdf(doc);
        attachments.push({
          name: `Receipt-${doc.invoice_number}.pdf`,
          content: toBase64(bytes),
          mimeType: "application/pdf",
        });
      } catch (pdfError) {
        console.error(`Receipt PDF failed: ${(pdfError as Error).message}`);
      }
    }

    const rows: [string, string][] = [
      ["Amount received", money(amount, payment.currency)],
      ["Date", new Date(payment.paid_on).toDateString()],
      ["Method", payment.method.replace(/_/g, " ")],
      ["Reference", payment.reference ?? "—"],
      ["Applied to", invoiceNumber ? `Invoice ${invoiceNumber}` : "Account balance"],
    ];

    const html = `<!doctype html><html><body style="margin:0;background:#eef1f7;font-family:Arial,Helvetica,sans-serif;color:#1f2430">
<div style="max-width:600px;margin:0 auto;padding:24px">
  <div style="background:#12224a;color:#ffffff;padding:20px 22px">
    <div style="font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;font-size:15px">King Shipping Trading &amp; Marine Services</div>
    <div style="color:#f2b807;font-size:12px;letter-spacing:2px;text-transform:uppercase;margin-top:6px">Payment receipt</div>
  </div>
  <div style="background:#ffffff;padding:24px 22px;font-size:15px;line-height:1.6">
    <p style="margin:0 0 14px"><strong>Dear ${escapeHtml(customer.contact_name ?? customer.company_name)},</strong></p>
    <p style="margin:0 0 18px">Thank you — we have received your payment. The details are below${
      attachments.length ? ", and a PDF receipt is attached" : ""
    }.</p>
    <table role="presentation" style="width:100%;border-collapse:collapse;font-size:14px">
      ${rows
        .map(
          ([label, value]) =>
            `<tr><td style="padding:9px 12px;background:#f6f8fc;color:#57607a;width:45%">${escapeHtml(
              label,
            )}</td><td style="padding:9px 12px;background:#f6f8fc;font-weight:bold">${escapeHtml(value)}</td></tr><tr><td colspan="2" style="height:5px"></td></tr>`,
        )
        .join("")}
    </table>
    <p style="margin:18px 0 0;color:#57607a;font-size:14px">If anything here looks wrong, reply to this email and our accounts team will check it.</p>
  </div>
  <div style="background:#ffffff;border-top:1px solid #e3e7ef;padding:16px 22px;font-size:12px;color:#7a8395;line-height:1.6">
    ${escapeHtml(CONTACT.hq)}<br />${escapeHtml(CONTACT.phone)} · ${escapeHtml(CONTACT.email)}<br />${escapeHtml(CONTACT.hours)}
  </div>
</div></body></html>`;

    const result = await sendZeptoMail({
      to: customer.email,
      toName: customer.contact_name ?? customer.company_name,
      subject,
      html,
      sender: "accounts",
      attachments: attachments.length ? attachments : undefined,
    });

    await context.supabase.from("payment_reminders").insert({
      customer_id: payment.customer_id,
      invoice_id: payment.invoice_id,
      channel: "receipt",
      to_email: customer.email,
      subject,
      body: `Payment receipt for ${money(amount, payment.currency)} received on ${payment.paid_on}.`,
      status: result.sent ? "sent" : result.reason === "missing_token" ? "pending" : "failed",
      sent_at: result.sent ? new Date().toISOString() : null,
      provider_message_id: result.sent ? result.messageId : null,
      error: result.sent ? null : result.error,
      created_by: context.userId,
    });

    if (result.sent) return { status: "sent", message: `Receipt emailed to ${customer.email}.` };
    if (result.reason === "missing_token") {
      return { status: "pending", message: "Receipt saved — it will be emailed once the Zoho key is added." };
    }
    return { status: "failed", message: `Zoho rejected the receipt: ${result.error}` };
  });
