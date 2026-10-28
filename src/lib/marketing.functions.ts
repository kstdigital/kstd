import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { BROADCAST_DESIGNS } from "./broadcast-designs";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const TEMPLATE_IDS = ["new_client", "overdue_balance", "shipping_update"] as const;

const audienceInput = z.object({ template: z.enum(TEMPLATE_IDS) });

const campaignInput = z.object({
  template: z.enum(TEMPLATE_IDS),
  subject: z.string().trim().min(3).max(200),
  message: z.string().trim().min(10).max(4000),
  customer_ids: z.array(z.string().uuid()).min(1).max(200),
});

export type MarketingRecipient = {
  customer_id: string;
  company_name: string;
  contact_name: string | null;
  email: string;
  outstanding: number;
  active_shipments: number;
  marketing_opt_in: boolean;
};

export type CampaignOutcome = {
  sent: number;
  failed: number;
  skipped: number;
  message: string;
};

/** Recipients that fit a template: opted in, with an email, and matching the template's condition. */
export const listMarketingAudience = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => audienceInput.parse(data))
  .handler(async ({ data, context }): Promise<MarketingRecipient[]> => {
    const { data: accounts, error } = await context.supabase
      .from("customer_account_summary")
      .select("customer_id, company_name, contact_name, email, outstanding, overdue_amount")
      .order("company_name");
    if (error) throw new Error(error.message);

    const { data: customers, error: customersError } = await context.supabase
      .from("customers")
      .select("id, marketing_opt_in, account_status, created_at");
    if (customersError) throw new Error(customersError.message);

    const { data: shipments, error: shipmentsError } = await context.supabase
      .from("shipments")
      .select("customer_id, status");
    if (shipmentsError) throw new Error(shipmentsError.message);

    const flags = new Map(
      (customers ?? []).map((c) => [
        c.id,
        { optIn: c.marketing_opt_in !== false, status: c.account_status, createdAt: c.created_at },
      ]),
    );
    const activeCount = new Map<string, number>();
    for (const s of shipments ?? []) {
      if (!s.customer_id) continue;
      if (["delivered", "cancelled"].includes(s.status)) continue;
      activeCount.set(s.customer_id, (activeCount.get(s.customer_id) ?? 0) + 1);
    }

    const rows: MarketingRecipient[] = [];
    for (const account of accounts ?? []) {
      if (!account.customer_id || !account.email) continue;
      const flag = flags.get(account.customer_id);
      if (!flag || !flag.optIn || flag.status === "closed") continue;

      const outstanding = Number(account.outstanding ?? 0);
      const active = activeCount.get(account.customer_id) ?? 0;

      if (data.template === "overdue_balance" && Number(account.overdue_amount ?? 0) <= 0) continue;
      if (data.template === "shipping_update" && active === 0) continue;
      if (data.template === "new_client") {
        const created = flag.createdAt ? new Date(flag.createdAt).getTime() : 0;
        if (created && Date.now() - created > 90 * 86_400_000) continue;
      }

      rows.push({
        customer_id: account.customer_id,
        company_name: account.company_name ?? "—",
        contact_name: account.contact_name ?? null,
        email: account.email,
        outstanding,
        active_shipments: active,
        marketing_opt_in: true,
      });
    }
    return rows;
  });

/** Sends the chosen marketing template to the selected clients from marketing@. */
export const sendMarketingCampaign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => campaignInput.parse(data))
  .handler(async ({ data, context }): Promise<CampaignOutcome> => {
    const { data: customers, error } = await context.supabase
      .from("customers")
      .select("id, company_name, contact_name, email, marketing_opt_in, balance")
      .in("id", data.customer_ids);
    if (error) throw new Error(error.message);

    const { data: summaries } = await context.supabase
      .from("customer_account_summary")
      .select("customer_id, outstanding")
      .in("customer_id", data.customer_ids);
    const outstandingById = new Map(
      (summaries ?? []).map((s) => [s.customer_id, Number(s.outstanding ?? 0)]),
    );

    const { data: shipments } = await context.supabase
      .from("shipments")
      .select("customer_id, reference, origin, destination, status, progress_percent, vessel_name, eta, last_update")
      .in("customer_id", data.customer_ids);

    const { marketingHtml } = await import("./marketing-email.server");
    const { sendZeptoMail } = await import("./zeptomail.server");

    let sent = 0;
    let failed = 0;
    let skipped = 0;

    for (const customer of customers ?? []) {
      if (!customer.email || customer.marketing_opt_in === false) {
        skipped += 1;
        continue;
      }

      const html = marketingHtml(data.template, data.message, {
        company_name: customer.company_name,
        contact_name: customer.contact_name ?? null,
        outstanding: outstandingById.get(customer.id) ?? Number(customer.balance ?? 0),
        currency: "NGN",
        shipments: (shipments ?? [])
          .filter((s) => s.customer_id === customer.id && !["delivered", "cancelled"].includes(s.status))
          .map((s) => ({
            reference: s.reference,
            origin: s.origin,
            destination: s.destination,
            status: s.status,
            progress_percent: s.progress_percent,
            vessel_name: s.vessel_name,
            eta: s.eta,
            last_update: s.last_update,
          })),
      });

      const result = await sendZeptoMail({
        to: customer.email,
        toName: customer.contact_name ?? customer.company_name,
        subject: data.subject,
        html,
        sender: "marketing",
      });

      if (result.sent) sent += 1;
      else if (result.reason === "missing_token") skipped += 1;
      else failed += 1;

      await context.supabase.from("marketing_sends").insert({
        customer_id: customer.id,
        template: data.template,
        subject: data.subject,
        to_email: customer.email,
        to_name: customer.contact_name ?? customer.company_name,
        status: result.sent ? "sent" : result.reason === "missing_token" ? "pending" : "failed",
        provider_message_id: result.sent ? result.messageId : null,
        error: result.sent ? null : result.error,
        created_by: context.userId,
      });
    }

    return {
      sent,
      failed,
      skipped,
      message:
        `${sent} email${sent === 1 ? "" : "s"} sent from marketing@` +
        (failed ? `, ${failed} failed` : "") +
        (skipped ? `, ${skipped} skipped` : "") +
        ".",
    };
  });

/** Manual "send now" for overdue reminders — used for urgent chasing. */
export const runOverdueRemindersNow = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({ customer_id: z.string().uuid().nullish(), force: z.boolean().default(true) }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { data: allowed } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "finance",
    });
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "super_admin",
    });
    if (!allowed && !isAdmin) throw new Error("Only Finance and Super Admins can send reminders.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { runOverdueReminderSweep } = await import("./overdue-reminders.server");
    const result = await runOverdueReminderSweep(supabaseAdmin as never, {
      force: data.force,
      customerId: data.customer_id ?? null,
    });
    return {
      ...result,
      message:
        result.sent > 0
          ? `${result.sent} overdue reminder${result.sent === 1 ? "" : "s"} emailed.`
          : result.raised > 0
            ? "Reminders raised but not yet delivered — check the reminder log."
            : "Nothing overdue to chase right now.",
    };
  });

const broadcastInput = z.object({
  design: z.enum(BROADCAST_DESIGNS).default("classic"),
  subject: z.string().trim().min(3).max(200),
  message: z.string().trim().min(10).max(20000),
  recipients: z
    .array(z.object({ email: z.string().trim().email(), name: z.string().trim().nullish() }))
    .min(1)
    .max(300),
});

/** Sends a free-form branded broadcast from marketing@ to any list of email addresses. */
export const sendMarketingBroadcast = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => broadcastInput.parse(data))
  .handler(async ({ data, context }): Promise<CampaignOutcome> => {
    const { broadcastHtml } = await import("./marketing-email.server");
    const { sendZeptoMail } = await import("./zeptomail.server");

    let sent = 0;
    let failed = 0;
    let skipped = 0;

    const seen = new Set<string>();
    for (const recipient of data.recipients) {
      const email = recipient.email.toLowerCase();
      if (seen.has(email)) continue;
      seen.add(email);

      const result = await sendZeptoMail({
        to: recipient.email,
        toName: recipient.name ?? recipient.email,
        subject: data.subject,
        html: broadcastHtml(data.message, recipient.name ?? null, data.design, data.subject),
        sender: "marketing",
      });

      if (result.sent) sent += 1;
      else if (result.reason === "missing_token") skipped += 1;
      else failed += 1;

      await context.supabase.from("marketing_sends").insert({
        customer_id: null,
        template: "broadcast",
        subject: data.subject,
        to_email: recipient.email,
        to_name: recipient.name ?? null,
        status: result.sent ? "sent" : result.reason === "missing_token" ? "pending" : "failed",
        provider_message_id: result.sent ? result.messageId : null,
        error: result.sent ? null : result.error,
        created_by: context.userId,
      });
    }

    return {
      sent,
      failed,
      skipped,
      message:
        `${sent} email${sent === 1 ? "" : "s"} sent from marketing@` +
        (failed ? `, ${failed} failed` : "") +
        (skipped ? `, ${skipped} skipped` : "") +
        ".",
    };
  });
