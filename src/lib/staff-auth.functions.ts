import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";


const startSchema = z.object({
  email: z.string().email().transform((value) => value.trim().toLowerCase()),
  password: z.string().min(6).max(200),
});

const verifySchema = z.object({
  email: z.string().email().transform((value) => value.trim().toLowerCase()),
  code: z.string().regex(/^\d{6,8}$/, "Enter the code from your email"),
});

/** Step 1 — check the password, then email a one-time code. No session is issued here. */
export const requestStaffLoginCode = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => startSchema.parse(input))
  .handler(async ({ data }) => {
    const { createClient } = await import("@supabase/supabase-js");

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

    const { error: otpError } = await check.auth.signInWithOtp({
      email: data.email,
      options: { shouldCreateUser: false },
    });
    if (otpError) {
      console.error("[staff-auth] Supabase sign-in code email failed:", otpError.status, otpError.message);
      return {
        ok: false as const,
        message: otpError.message.toLowerCase().includes("rate")
          ? "Too many codes requested. Please wait a minute and try again."
          : "We could not email your sign-in code. Please contact the Super Admin.",
      };
    }

    return {
      ok: true as const,
      message: `We emailed a sign-in code to ${data.email}.`,
    };
  });

/** Step 2 — check the Supabase email code and hand the session back to the browser. */
export const verifyStaffLoginCode = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => verifySchema.parse(input))
  .handler(async ({ data }) => {
    const { createClient } = await import("@supabase/supabase-js");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const check = createClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!, {
      auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    });
    const { data: verified, error } = await check.auth.verifyOtp({
      email: data.email,
      token: data.code,
      type: "email",
    });
    if (error || !verified.session) {
      return { ok: false as const, message: "That code is not correct or has expired." };
    }

    await supabaseAdmin
      .from("staff_invites")
      .update({ status: "active", last_login_at: new Date().toISOString() })
      .eq("email", data.email);

    return {
      ok: true as const,
      accessToken: verified.session.access_token,
      refreshToken: verified.session.refresh_token,
    };
  });
