import { z } from "zod";

export const brochureActivitySchema = z.object({
  offerId: z.string().uuid(),
  sourcePage: z.string().max(300).regex(/^\/([A-Za-z0-9_/-]|%[A-Fa-f0-9]{2})*$/),
  event: z.enum(["view", "download"]),
});

export function brochureConversion(views: number, downloads: number) {
  return views > 0 ? Math.round((downloads / views) * 1000) / 10 : 0;
}