import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import brochure from "@/assets/kings-shipping-brochure.pdf.asset.json";

const KEY = "kst-brochure-popup-seen";

export function BrochurePopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(KEY)) return;
    const t = window.setTimeout(() => setOpen(true), 4000);
    return () => window.clearTimeout(t);
  }, []);

  const close = () => {
    localStorage.setItem(KEY, "1");
    setOpen(false);
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-foreground/50 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="brochure-title" onClick={close}>
      <div className="relative w-full max-w-md border-t-4 border-accent bg-background p-6 shadow-2xl sm:p-8" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={close} aria-label="Close" className="absolute right-3 top-3 p-2 text-muted-foreground hover:text-foreground">
          <X className="h-5 w-5" />
        </button>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-foreground/70">Company brochure</p>
        <h2 id="brochure-title" className="mt-2 font-display text-2xl text-primary sm:text-3xl">King Shipping Trading</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Download our brochure to see our services across maritime, logistics, oil &amp; gas and construction.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a href={brochure.url} download="Kings-Shipping-Brochure.pdf" target="_blank" rel="noopener" onClick={close}
            className="inline-flex items-center justify-center gap-2 bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
            <Download className="h-4 w-4" /> Download brochure (PDF)
          </a>
          <button type="button" onClick={close} className="px-5 py-3 text-sm font-medium text-muted-foreground hover:text-foreground">Maybe later</button>
        </div>
      </div>
    </div>
  );
}
