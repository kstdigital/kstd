import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const rowSchema = z.object({
  company_name: z.string().trim().min(2).max(160),
  contact_name: z.string().trim().max(160).optional().default(""),
  email: z.string().trim().max(160).optional().default(""),
  phone: z.string().trim().max(60).optional().default(""),
  country: z.string().trim().max(80).optional().default(""),
  invoice_number: z.string().trim().max(60).optional().default(""),
  amount: z.string().trim().max(40).optional().default(""),
  currency: z.string().trim().max(10).optional().default(""),
  issued_on: z.string().trim().max(20).optional().default(""),
  due_date: z.string().trim().max(20).optional().default(""),
  status: z.string().trim().max(30).optional().default(""),
});

const importInput = z.object({
  rows: z.array(rowSchema).min(1).max(500),
});

export type ImportRow = z.infer<typeof rowSchema>;
export type ImportOutcome = {
  clientsCreated: number;
  clientsUpdated: number;
  invoicesCreated: number;
  skipped: string[];
  message: string;
};

const INVOICE_STATUSES = ["draft", "sent", "partially_paid", "paid", "overdue", "cancelled"];

function cleanDate(value: string) {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 10);
}

function cleanAmount(value: string) {
  const numeric = Number(value.replace(/[^0-9.\-]/g, ""));
  return Number.isFinite(numeric) ? numeric : null;
}

async function assertCanImport(context: { supabase: any; userId: string }) {
  const [{ data: isAdmin }, { data: isFinance }] = await Promise.all([
    context.supabase.rpc("has_role", { _user_id: context.userId, _role: "super_admin" }),
    context.supabase.rpc("has_role", { _user_id: context.userId, _role: "finance" }),
  ]);
  if (!isAdmin && !isFinance) {
    throw new Error("Only Finance and Super Admin can import or clear client records.");
  }
}

/** Import (or update) real clients and their invoices from a pasted/uploaded list. */
export const importClientsAndInvoices = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => importInput.parse(data))
  .handler(async ({ data, context }): Promise<ImportOutcome> => {
    await assertCanImport(context as never);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    let clientsCreated = 0;
    let clientsUpdated = 0;
    let invoicesCreated = 0;
    const skipped: string[] = [];

    for (const row of data.rows) {
      const { data: existing } = await supabaseAdmin
        .from("customers")
        .select("id, contact_name, email, phone, country")
        .ilike("company_name", row.company_name)
        .maybeSingle();

      let customerId = existing?.id as string | undefined;

      if (customerId) {
        const patch: {
          contact_name?: string;
          email?: string;
          phone?: string;
          country?: string;
        } = {};
        if (row.contact_name) patch.contact_name = row.contact_name;
        if (row.email) patch.email = row.email;
        if (row.phone) patch.phone = row.phone;
        if (row.country) patch.country = row.country;
        if (Object.keys(patch).length > 0) {
          const { error } = await supabaseAdmin.from("customers").update(patch).eq("id", customerId);
          if (error) {
            skipped.push(`${row.company_name}: ${error.message}`);
            continue;
          }
          clientsUpdated += 1;
        }
      } else {
        const { data: created, error } = await supabaseAdmin
          .from("customers")
          .insert({
            company_name: row.company_name,
            contact_name: row.contact_name || row.company_name,
            email: row.email || null,
            phone: row.phone || null,
            country: row.country || null,
          })
          .select("id")
          .single();
        if (error || !created) {
          skipped.push(`${row.company_name}: ${error?.message ?? "could not be added"}`);
          continue;
        }
        customerId = created.id as string;
        clientsCreated += 1;
      }

      if (!row.invoice_number) continue;

      const amount = cleanAmount(row.amount);
      if (amount === null || amount <= 0) {
        skipped.push(`${row.invoice_number}: no valid amount`);
        continue;
      }

      const { data: dupe } = await supabaseAdmin
        .from("invoices")
        .select("id")
        .eq("invoice_number", row.invoice_number)
        .maybeSingle();
      if (dupe) {
        skipped.push(`${row.invoice_number}: already on file`);
        continue;
      }

      const status = INVOICE_STATUSES.includes(row.status.toLowerCase())
        ? row.status.toLowerCase()
        : "sent";

      const { error: invoiceError } = await supabaseAdmin.from("invoices").insert({
        invoice_number: row.invoice_number,
        customer_id: customerId,
        amount,
        currency: (row.currency || "NGN").toUpperCase(),
        status,
        issued_on: cleanDate(row.issued_on) ?? new Date().toISOString().slice(0, 10),
        due_date: cleanDate(row.due_date),
      });
      if (invoiceError) {
        skipped.push(`${row.invoice_number}: ${invoiceError.message}`);
        continue;
      }
      invoicesCreated += 1;
    }

    return {
      clientsCreated,
      clientsUpdated,
      invoicesCreated,
      skipped,
      message: `${clientsCreated} new client${clientsCreated === 1 ? "" : "s"}, ${clientsUpdated} updated, ${invoicesCreated} invoice${invoicesCreated === 1 ? "" : "s"} added.`,
    };
  });

export type DemoCleanup = { clientsRemoved: number; message: string };

/** Remove the demo/sample clients (their email addresses end in .example) and everything attached. */
export const deleteDemoRecords = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<DemoCleanup> => {
    await assertCanImport(context as never);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: demo, error } = await supabaseAdmin
      .from("customers")
      .select("id, company_name")
      .like("email", "%.example");
    if (error) throw new Error(error.message);

    const ids = ((demo ?? []) as { id: string }[]).map((row) => row.id);
    if (ids.length === 0) return { clientsRemoved: 0, message: "No demo records left to remove." };

    const { data: invoices } = await supabaseAdmin
      .from("invoices")
      .select("id")
      .in("customer_id", ids);
    const invoiceIds = ((invoices ?? []) as { id: string }[]).map((row) => row.id);

    if (invoiceIds.length > 0) {
      await supabaseAdmin.from("invoice_items").delete().in("invoice_id", invoiceIds);
    }
    await supabaseAdmin.from("payment_reminders").delete().in("customer_id", ids);
    await supabaseAdmin.from("marketing_sends").delete().in("customer_id", ids);
    await supabaseAdmin.from("payments").delete().in("customer_id", ids);
    await supabaseAdmin.from("invoices").delete().in("customer_id", ids);
    await supabaseAdmin.from("onboarding_projects").delete().in("customer_id", ids);
    await supabaseAdmin.from("service_requests").delete().in("customer_id", ids);
    await supabaseAdmin.from("shipments").delete().in("customer_id", ids);
    const { error: deleteError } = await supabaseAdmin.from("customers").delete().in("id", ids);
    if (deleteError) throw new Error(deleteError.message);

    return {
      clientsRemoved: ids.length,
      message: `Removed ${ids.length} demo client${ids.length === 1 ? "" : "s"} and everything attached to them.`,
    };
  });
