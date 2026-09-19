// Gathers everything needed to render an invoice or receipt document. Server-only.
import type { InvoiceDocumentData } from "./invoice-pdf.server";

type Queryable = { from: (table: string) => any };

export async function collectInvoiceDocument(
  supabase: Queryable,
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
    items: (
      (items ?? []) as {
        description: string;
        quantity: number | string;
        unit_price: number | string;
        amount: number | string;
      }[]
    ).map((item) => ({
      description: item.description,
      quantity: Number(item.quantity),
      unit_price: Number(item.unit_price),
      amount: Number(item.amount),
    })),
    payments: paymentRows.map((row) => ({
      paid_on: row.paid_on,
      amount: Number(row.amount),
      method: row.method,
      reference: row.reference,
    })),
  };
}
