import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Download, X } from "lucide-react";
import brochure from "@/assets/kings-shipping-brochure.pdf.asset.json";
import { Button } from "@/components/ui/button";
import { brochureActivitySchema } from "@/lib/brochure-activity";
import { recordBrochureActivity } from "@/lib/brochure-activity.functions";

const KEY = "kst-brochure-popup-seen";

export function BrochurePopup() {
  const [open, setOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(false);
  const offer = useRef<{ offerId: string; sourcePage: string } | null>(null);
  const record = useServerFn(recordBrochureActivity);

  useEffect(() => {
    try { if (localStorage.getItem(KEY)) return; } catch { /* Offer still works when storage is blocked. */ }
    const t = window.setTimeout(() => {
      offer.current = { offerId: crypto.randomUUID(), sourcePage: window.location.pathname };
      setOpen(true);
      const event = brochureActivitySchema.safeParse({ ...offer.current, event: "view" });
      if (event.success) void record({ data: event.data }).catch(() => { /* Telemetry must not block the offer. */ });
    }, 4000);
    return () => window.clearTimeout(t);
  }, [record]);

  const close = () => {
    try { localStorage.setItem(KEY, "1"); } catch { /* Closing does not require storage. */ }
    setOpen(false);
  };

  const download = async () => {
    if (downloading) return;
    setDownloading(true);
    setDownloadError(false);
    try {
      const response = await fetch(brochure.url);
      if (!response.ok || !response.headers.get("content-type")?.includes("application/pdf")) throw new Error("Brochure unavailable");
      const file = await response.blob();
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = "Kings-Shipping-Brochure.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
      const event = brochureActivitySchema.safeParse({ ...offer.current, event: "download" });
      if (event.success) void record({ data: event.data }).catch(() => { /* Never prevent the download. */ });
      close();
    } catch {
      setDownloadError(true);
    } finally {
      setDownloading(false);
    }
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-foreground/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="brochure-title" onClick={close}>
      <div className="relative w-full max-w-md border-t-4 border-accent bg-background p-6 shadow-2xl sm:p-8" onClick={(e) => e.stopPropagation()}>
        <Button variant="ghost" size="icon" onClick={close} aria-label="Close" className="absolute right-3 top-3 text-muted-foreground">
          <X className="h-5 w-5" />
        </Button>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-foreground/70">Company brochure</p>
        <h2 id="brochure-title" className="mt-2 font-display text-2xl text-primary sm:text-3xl">King Shipping Trading</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Download our brochure to see our services across maritime, logistics, oil &amp; gas and construction.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button onClick={() => void download()} disabled={downloading} className="h-11 px-5">
            <Download className="h-4 w-4" /> {downloading ? "Preparing PDF…" : "Download brochure (PDF)"}
          </Button>
          <Button variant="ghost" onClick={close} className="h-11 text-muted-foreground">Maybe later</Button>
        </div>
        {downloadError && <p role="alert" className="mt-3 text-sm text-destructive">The brochure could not be downloaded. Please try again.</p>}
      </div>
    </div>
  );
}
