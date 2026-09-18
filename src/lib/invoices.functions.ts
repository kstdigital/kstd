import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { InvoiceDocumentData } from "./invoice-pdf.server";

const docInput = z.object({
  invoice_id: z.string().uuid(),
  kind: z.enum(["invoice", "receipt"]).default("invoice"),
});

const emailInput = docInput.extend({
  to_email: z.string().email(),
  to_name: z.string().trim().max(120).nullish(),
  subject: z.string().trim().min(3).max(200),
});

export type InvoiceDocument = { filename: string; base64: string };
export type InvoiceEmailOutcome = { status: "sent" | "pending" | "failed"; message: string };

type SupabaseClient = Parameters<typeof collect>[0];

async function collect(
  supabase: {
    from: (table: string) => any;
  },
  invoiceId: string,
  kind: "invoice" | "receipt",
): Promise<InvoiceDocumentData> {
  const { data: invoice, error } = await supabase
    .from("invoices")
    .select(
      "id, invoice_number, issued_on, due_date, status, currency, amount, notes, customers(company_name, contact_name, email, phone, country), shipments(reference, origin, destination, vessel_name)",
    )
    .eq("id", invoiceId)
    .single();
  if (error) throw new Error(error.message);

  const [{ data: items, error: itemsError }, { data: payments, error: paymentsError }] = await Promise.all([
    supabase
      .from("invoice_items")
      .select("description, quantity, unit_price, amount")
      .eq("invoice_id", invoiceId)
      .order("position"),
    supabase
      .from("payments")
      .select("paid_on, amount, method, reference")
      .eq("invoice_id", invoiceId)
      .order("paid_on"),
  ]);
  if (itemsError) throw new Error(itemsError.message);
  if (paymentsError) throw new Error(paymentsError.message);

  const paymentRows = (payments ?? []) as {
    paid_on: string;
    amount: number | string;
    method: string;
    reference: string | null;
  }[];

  return {
    kind,
    invoice_number: invoice.invoice_number,
    issued_on: invoice.issued_on ?? null,
    due_date: invoice.due_date ?? null,
    status: invoice.status,
    currency: invoice.currency,
    amount: Number(invoice.amount),
    paid: paymentRows.reduce((sum, row) => sum + Number(row.amount), 0),
    notes: invoice.notes ?? null,
    customer: invoice.customers ?? null,
    shipment: invoice.shipments ?? null,
    items: ((items ?? []) as { description: string; quantity: number | string; unit_price: number | string; amount: number | string }[]).map(
      (item) => ({
        description: item.description,
        quantity: Number(item.quantity),
        unit_price: Number(item.unit_price),
        amount: Number(item.amount),
      }),
    ),
    payments: paymentRows.map((row) => ({
      paid_on: row.paid_on,
      amount: Number(row.amount),
      method: row.method,
      reference: row.reference,
    })),
  };
}

function toBase64(bytes: Uint8Array) {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export const buildInvoiceDocument = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => docInput.parse(data))
  .handler(async ({ data, context }): Promise<InvoiceDocument> => {
    const doc = await collect(context.supabase as unknown as SupabaseClient, data.invoice_id, data.kind);
    const { buildInvoicePdf } = await import("./invoice-pdf.server");
    const bytes = await buildInvoicePdf(doc);
    return {
      filename: `${data.kind === "receipt" ? "Receipt" : "Invoice"}-${doc.invoice_number}.pdf`,
      base64: toBase64(bytes),
    };
  });

export const emailInvoiceDocument = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => emailInput.parse(data))
  .handler(async ({ data, context }): Promise<InvoiceEmailOutcome> => {
    const doc = await collect(context.supabase as unknown as SupabaseClient, data.invoice_id, data.kind);
    const { buildInvoicePdf, invoiceEmailHtml } = await import("./invoice-pdf.server");
    const { sendZeptoMail } = await import("./zeptomail.server");

    const bytes = await buildInvoicePdf(doc);
    const filename = `${data.kind === "receipt" ? "Receipt" : "Invoice"}-${doc.invoice_number}.pdf`;
    const html = invoiceEmailHtml(doc);

    const { data: invoiceRow } = await context.supabase
      .from("invoices")
      .select("customer_id")
      .eq("id", data.invoice_id)
      .single();

    const result = await sendZeptoMail({
      to: data.to_email,
      toName: data.to_name ?? undefined,
      subject: data.subject,
      html,
      sender: "accounts",
      attachments: [{ name: filename, content: toBase64(bytes), mimeType: "application/pdf" }],
    });

    if (invoiceRow?.customer_id) {
      await context.supabase.from("payment_reminders").insert({
        customer_id: invoiceRow.customer_id,
        invoice_id: data.invoice_id,
        to_email: data.to_email,
        subject: data.subject,
        body: `${data.kind === "receipt" ? "Receipt" : "Invoice"} ${doc.invoice_number} sent with PDF attachment.`,
        status: result.sent ? "sent" : result.reason === "missing_token" ? "pending" : "failed",
        sent_at: result.sent ? new Date().toISOString() : null,
        provider_message_id: result.sent ? result.messageId : null,
        error: result.sent ? null : result.error,
        created_by: context.userId,
      });
    }

    if (result.sent) {
      return { status: "sent", message: `${filename} emailed to ${data.to_email}.` };
    }
    if (result.reason === "missing_token") {
      return {
        status: "pending",
        message: "Saved to the record. It will be emailed once the Zoho sending key is added.",
      };
    }
    return { status: "failed", message: `Zoho rejected the email: ${result.error}` };
  });
