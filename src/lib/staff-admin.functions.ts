import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const ROLES = [
  "super_admin",
  "operations",
  "finance",
  "customer_service",
  "content_manager",
] as const;

const ROLE_LABELS: Record<(typeof ROLES)[number], string> = {
  super_admin: "Super Admin",
  operations: "Operations",
  finance: "Finance",
  customer_service: "Customer Service",
  content_manager: "Content Manager",
};

const inviteSchema = z.object({
  email: z.string().email().transform((value) => value.trim().toLowerCase()),
  full_name: z.string().trim().min(2).max(120),
  role: z.enum(ROLES),
});

function tempPassword() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  let out = "";
  const bytes = new Uint8Array(14);
  crypto.getRandomValues(bytes);
  for (const byte of bytes) out += alphabet[byte % alphabet.length];
  return `${out}#7`;
}

function siteOrigin() {
  const request = getRequest();
  const origin = request?.headers.get("origin");
  if (origin) return origin;
  const host = request?.headers.get("host");
  if (host) return `https://${host}`;
  return "https://kstd.lovable.app";
}

async function assertSuperAdmin(context: { supabase: any; userId: string }) {
  const { data, error } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "super_admin",
  });
  if (error) throw error;
  if (!data) throw new Error("Only a Super Admin can manage staff accounts.");
}

/** Create a staff account, assign its role and email the invitation. */
export const inviteStaffMember = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => inviteSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { sendZeptoMail } = await import("./zeptomail.server");
    const { staffInviteHtml } = await import("./staff-email.server");

    const password = tempPassword();
    const created = await supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password,
      email_confirm: true,
      user_metadata: { full_name: data.full_name },
    });

    let userId = created.data.user?.id;
    if (created.error) {
      const message = created.error.message.toLowerCase();
      if (!message.includes("already")) throw created.error;
      const { data: list } = await supabaseAdmin.auth.admin.listUsers({ perPage: 1000 });
      const existing = list?.users.find(
        (user) => user.email?.toLowerCase() === data.email,
      );
      if (!existing) throw created.error;
      userId = existing.id;
      await supabaseAdmin.auth.admin.updateUserById(existing.id, { password });
    }
    if (!userId) throw new Error("Could not create the staff account.");

    await supabaseAdmin
      .from("profiles")
      .upsert({ id: userId, full_name: data.full_name }, { onConflict: "id" });

    await supabaseAdmin
      .from("user_roles")
      .upsert({ user_id: userId, role: data.role }, { onConflict: "user_id,role" });

    await supabaseAdmin.from("staff_invites").upsert(
      {
        email: data.email,
        full_name: data.full_name,
        role: data.role,
        user_id: userId,
        invited_by: context.userId,
        status: "invited",
      },
      { onConflict: "email" },
    );

    const sent = await sendZeptoMail({
      to: data.email,
      toName: data.full_name,
      subject: "Your King Shipping Trading workspace invitation",
      html: staffInviteHtml({
        fullName: data.full_name,
        email: data.email,
        roleLabel: ROLE_LABELS[data.role],
        tempPassword: password,
        signInUrl: `${siteOrigin()}/auth`,
      }),
      sender: "ops",
    });

    return {
      ok: true as const,
      emailed: sent.sent,
      credentials: { email: data.email, password },
      message: sent.sent
        ? `Invitation emailed to ${data.email}.`
        : `Account created. The email could not be sent, so share the sign-in details shown on screen.`,
    };
  });

/** Issue a fresh temporary password and re-send the invitation email. */
export const resendStaffInvite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ email: z.string().email().transform((v) => v.trim().toLowerCase()) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { sendZeptoMail } = await import("./zeptomail.server");
    const { staffInviteHtml } = await import("./staff-email.server");

    const { data: invite } = await supabaseAdmin
      .from("staff_invites")
      .select("email, full_name, role, user_id")
      .eq("email", data.email)
      .maybeSingle();
    if (!invite?.user_id) throw new Error("That staff member was not found.");

    const password = tempPassword();
    const { error } = await supabaseAdmin.auth.admin.updateUserById(invite.user_id, { password });
    if (error) throw error;

    const sent = await sendZeptoMail({
      to: invite.email,
      toName: invite.full_name,
      subject: "Your King Shipping Trading workspace invitation",
      html: staffInviteHtml({
        fullName: invite.full_name,
        email: invite.email,
        roleLabel: ROLE_LABELS[invite.role as (typeof ROLES)[number]],
        tempPassword: password,
        signInUrl: `${siteOrigin()}/auth`,
      }),
      sender: "ops",
    });

    await supabaseAdmin
      .from("staff_invites")
      .update({ status: "invited" })
      .eq("email", invite.email);

    return {
      ok: true as const,
      emailed: sent.sent,
      credentials: { email: invite.email, password },
      message: sent.sent
        ? `New invitation emailed to ${invite.email}.`
        : `New password set. The email could not be sent, so share the sign-in details shown on screen.`,
    };
  });

/** Remove every role from a staff member and block their access. */
export const revokeStaffMember = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ user_id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context);
    if (data.user_id === context.userId) {
      return { ok: false as const, message: "You cannot remove your own access." };
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("user_roles").delete().eq("user_id", data.user_id);
    await supabaseAdmin
      .from("staff_invites")
      .update({ status: "revoked" })
      .eq("user_id", data.user_id);
    await supabaseAdmin.auth.admin.updateUserById(data.user_id, { ban_duration: "876000h" });
    return { ok: true as const, message: "Access removed." };
  });
