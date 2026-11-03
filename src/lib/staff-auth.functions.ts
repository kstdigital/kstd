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
      console.error("[staff-auth] Supabase sign-in code email failed:", otpError.status, otpError.code, otpError.message);
      const text = otpError.message.toLowerCase();
      const tooSoon = otpError.status === 429 || text.includes("rate") || text.includes("security purposes");
      return {
        ok: false as const,
        message: tooSoon
          ? "A code was sent moments ago. Please use the code in your newest email, or wait a minute before asking for another."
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
      console.error("[staff-auth] Sign-in code check failed:", error?.status, error?.code, error?.message);
      const tooMany = error?.status === 429 || error?.code === "over_request_rate_limit";
      return {
        ok: false as const,
        message: tooMany
          ? "Too many attempts. Please wait a minute, then try again."
          : "That code did not work. Only the newest code works, and it stops working once the link in the same email is opened. Tap “Send a new code” and enter the code from that email.",
      };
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
