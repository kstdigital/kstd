import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const CODE_TTL_MINUTES = 10;
const MAX_ATTEMPTS = 5;

const startSchema = z.object({
  email: z.string().email().transform((value) => value.trim().toLowerCase()),
  password: z.string().min(6).max(200),
});

const verifySchema = z.object({
  email: z.string().email().transform((value) => value.trim().toLowerCase()),
  code: z.string().regex(/^\d{6}$/, "Enter the 6-digit code from your email"),
});

/** Step 1 — check the password, then email a one-time code. No session is issued here. */
export const requestStaffLoginCode = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => startSchema.parse(input))
  .handler(async ({ data }) => {
    const { createClient } = await import("@supabase/supabase-js");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { sendZeptoMail } = await import("./zeptomail.server");
    const { loginCodeHtml } = await import("./staff-email.server");
    const { createHash, randomInt } = await import("crypto");

    const url = process.env["SUPABASE_URL"]!;
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
    const check = createClient(url, key, {
      auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    });

    const { data: signIn, error } = await check.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });
    if (error || !signIn.user) {
      return { ok: false as const, message: "Email or password is not correct." };
    }
    await check.auth.signOut();

    const { data: invite } = await supabaseAdmin
      .from("staff_invites")
      .select("full_name")
      .eq("email", data.email)
      .maybeSingle();

    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    const codeHash = createHash("sha256").update(`${data.email}:${code}`).digest("hex");

    await supabaseAdmin
      .from("login_codes")
      .update({ consumed_at: new Date().toISOString() })
      .eq("email", data.email)
      .is("consumed_at", null);

    const { error: insertError } = await supabaseAdmin.from("login_codes").insert({
      email: data.email,
      code_hash: codeHash,
      expires_at: new Date(Date.now() + CODE_TTL_MINUTES * 60_000).toISOString(),
    });
    if (insertError) throw insertError;

    const fullName =
      invite?.full_name ||
      (signIn.user.user_metadata?.["full_name"] as string | undefined) ||
      data.email;

    const sent = await sendZeptoMail({
      to: data.email,
      toName: fullName,
      subject: `King Shipping Trading sign-in code: ${code}`,
      html: loginCodeHtml({ fullName, code, minutes: CODE_TTL_MINUTES }),
      sender: "ops",
    });

    if (!sent.sent) {
      return {
        ok: false as const,
        message: "We could not email your sign-in code. Please contact the Super Admin.",
      };
    }

    return {
      ok: true as const,
      message: `We emailed a 6-digit code to ${data.email}. It expires in ${CODE_TTL_MINUTES} minutes.`,
    };
  });

/** Step 2 — check the code and hand back a one-time token the browser exchanges for a session. */
export const verifyStaffLoginCode = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => verifySchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { createHash } = await import("crypto");

    const { data: row } = await supabaseAdmin
      .from("login_codes")
      .select("id, code_hash, expires_at, attempts")
      .eq("email", data.email)
      .is("consumed_at", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!row) {
      return { ok: false as const, message: "No active code. Start again with your password." };
    }
    if (new Date(row.expires_at).getTime() < Date.now()) {
      return { ok: false as const, message: "That code has expired. Start again to get a new one." };
    }
    if (row.attempts >= MAX_ATTEMPTS) {
      await supabaseAdmin
        .from("login_codes")
        .update({ consumed_at: new Date().toISOString() })
        .eq("id", row.id);
      return { ok: false as const, message: "Too many wrong codes. Start again with your password." };
    }

    const codeHash = createHash("sha256").update(`${data.email}:${data.code}`).digest("hex");
    if (codeHash !== row.code_hash) {
      await supabaseAdmin
        .from("login_codes")
        .update({ attempts: row.attempts + 1 })
        .eq("id", row.id);
      return { ok: false as const, message: "That code is not correct." };
    }

    const { data: link, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
      type: "magiclink",
      email: data.email,
    });
    if (linkError || !link.properties?.hashed_token) {
      return { ok: false as const, message: "Could not complete sign-in. Please try again." };
    }

    await supabaseAdmin
      .from("login_codes")
      .update({ consumed_at: new Date().toISOString() })
      .eq("id", row.id);

    await supabaseAdmin
      .from("staff_invites")
      .update({ status: "active", last_login_at: new Date().toISOString() })
      .eq("email", data.email);

    return { ok: true as const, tokenHash: link.properties.hashed_token };
  });
