import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

/**
 * Scheduled jobs are triggered from Postgres (pg_cron + pg_net) with a bearer
 * token held in DB_CRON_SECRET. Platform-managed schedules keep working through
 * authenticateCronRequest, so both callers are accepted.
 */
export async function guardScheduledRequest(request: Request): Promise<Response | null> {
  const dbSecret = process.env["DB_CRON_SECRET"];
  if (dbSecret) {
    const match = /^Bearer ([^\s,]+)$/.exec(request.headers.get("authorization") ?? "");
    const token = match?.[1];
    if (token) {
      const { createHash, timingSafeEqual } = await import("node:crypto");
      const digest = (value: string) => createHash("sha256").update(value, "utf8").digest();
      if (timingSafeEqual(digest(token), digest(dbSecret))) return null;
    }
  }
  return authenticateCronRequest(request);
}
