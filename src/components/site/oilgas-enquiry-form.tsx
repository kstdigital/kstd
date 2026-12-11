import { useId, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Send, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { oilGasEnquirySchema } from "@/lib/oilgas-enquiry";
import { submitOilGasEnquiry } from "@/lib/oilgas-enquiry.functions";

export function OilGasEnquiryForm({ service, label, blogPostId, productId, title = "Send an enquiry" }: { service: string; label?: string; blogPostId?: string; productId?: string; title?: string }) {
  const id = useId();
  const submit = useServerFn(submitOilGasEnquiry);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const fields = new FormData(event.currentTarget);
    const parsed = oilGasEnquirySchema.safeParse({ service, blogPostId, productId, ...Object.fromEntries(fields) });
    if (!parsed.success) {
      setResult({ ok: false, message: parsed.error.issues[0]?.message ?? "Please check your details." });
      return;
    }
    setPending(true);
    setResult(null);
    try { setResult(await submit({ data: parsed.data })); }
    catch { setResult({ ok: false, message: "We could not submit your enquiry. Please try again." }); }
    finally { setPending(false); }
  }
  return (
    <section id="enquiry" className="border-t border-border bg-secondary/40">
      <div className="mx-auto grid w-full max-w-[1400px] gap-10 px-4 py-12 sm:px-5 sm:py-16 md:px-6 md:py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16 lg:px-10">
        <div>
          <h2 className="break-words font-display text-2xl uppercase leading-tight sm:text-3xl">{title}</h2>
          <p className="mt-5 break-words text-lg font-semibold text-primary">{label ?? service}</p>
        </div>
        {result?.ok ? (
          <div role="status" className="space-y-5">
            <CheckCircle2 className="h-8 w-8 text-primary" aria-hidden />
            <p className="text-lg font-semibold">{result.message}</p>
            <Button variant="outline" onClick={() => setResult(null)}>Send another enquiry</Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="min-w-0 space-y-6" aria-label={`${service} enquiry`}>
            <fieldset disabled={pending} className="grid min-w-0 gap-6 sm:grid-cols-2">
              <div className="space-y-2"><Label htmlFor={`${id}-name`}>Name *</Label><Input id={`${id}-name`} name="name" autoComplete="name" required minLength={2} maxLength={120} /></div>
              <div className="space-y-2"><Label htmlFor={`${id}-email`}>Email *</Label><Input id={`${id}-email`} name="email" type="email" autoComplete="email" required maxLength={255} /></div>
              <div className="space-y-2"><Label htmlFor={`${id}-company`}>Company</Label><Input id={`${id}-company`} name="company" autoComplete="organization" maxLength={160} /></div>
              <div className="space-y-2"><Label htmlFor={`${id}-phone`}>Phone</Label><Input id={`${id}-phone`} name="phone" type="tel" autoComplete="tel" maxLength={40} /></div>
              <div className="space-y-2 sm:col-span-2"><Label htmlFor={`${id}-message`}>Message *</Label><Textarea id={`${id}-message`} name="message" required minLength={10} maxLength={2000} rows={6} /></div>
              <div hidden aria-hidden="true"><label htmlFor={`${id}-website`}>Website</label><input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" /></div>
            </fieldset>
            {result && <p role="alert" className="text-destructive">{result.message}</p>}
            <Button type="submit" disabled={pending}><Send aria-hidden />{pending ? "Submitting…" : "Submit enquiry"}</Button>
          </form>
        )}
      </div>
    </section>
  );
}