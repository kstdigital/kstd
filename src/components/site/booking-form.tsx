import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, Ship } from "lucide-react";
import { bookShipment } from "@/lib/bookings.functions";

type Fields = {
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  contact_company: string;
  origin: string;
  destination: string;
  cargo_type: string;
  container_count: string;
  preferred_date: string;
  notes: string;
};

const EMPTY: Fields = {
  contact_name: "",
  contact_email: "",
  contact_phone: "",
  contact_company: "",
  origin: "",
  destination: "",
  cargo_type: "",
  container_count: "",
  preferred_date: "",
  notes: "",
};

const inputClass =
  "w-full border border-border bg-background px-4 py-3 text-sm font-medium text-foreground outline-none placeholder:font-normal placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const labelClass =
  "mb-2 block text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground";

export function BookingForm({ onBooked }: { onBooked?: (reference: string) => void }) {
  const submit = useServerFn(bookShipment);
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);

  function set<K extends keyof Fields>(key: K, value: string) {
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const result = await submit({
        data: {
          ...fields,
          container_count: fields.container_count === "" ? 0 : Number(fields.container_count),
        },
      });
      if (!result.ok || !result.reference) {
        setError(result.message);
      } else {
        setReference(result.reference);
        setFields(EMPTY);
        onBooked?.(result.reference);
      }
    } catch {
      setError("We could not submit your booking right now. Please call us on +234 916 125 1826.");
    } finally {
      setLoading(false);
    }
  }

  if (reference) {
    return (
      <div className="border border-border bg-card p-8" aria-live="polite">
        <CheckCircle2 className="h-8 w-8 text-primary" aria-hidden />
        <h3 className="mt-5 font-display text-2xl uppercase leading-tight">Booking received</h3>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Your tracking reference is below. Use it in the Track &amp; Trace box above at any time —
          a confirmation has also been emailed to you.
        </p>
        <p className="mt-6 border border-primary/40 bg-secondary/40 px-6 py-4 font-display text-2xl uppercase tracking-[0.1em] text-primary">
          {reference}
        </p>
        <button
          type="button"
          onClick={() => setReference(null)}
          className="mt-6 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-primary hover:underline"
        >
          Book another shipment
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="border border-border bg-card p-6 md:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="b-origin">
            Origin
          </label>
          <input
            id="b-origin"
            required
            className={inputClass}
            value={fields.origin}
            onChange={(e) => set("origin", e.target.value)}
            placeholder="Port or city of loading"
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="b-destination">
            Destination
          </label>
          <input
            id="b-destination"
            required
            className={inputClass}
            value={fields.destination}
            onChange={(e) => set("destination", e.target.value)}
            placeholder="Final delivery point"
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="b-cargo">
            Cargo type
          </label>
          <input
            id="b-cargo"
            required
            className={inputClass}
            value={fields.cargo_type}
            onChange={(e) => set("cargo_type", e.target.value)}
            placeholder="General cargo, bulk, project cargo…"
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="b-containers">
            Containers (if any)
          </label>
          <input
            id="b-containers"
            type="number"
            min={0}
            className={inputClass}
            value={fields.container_count}
            onChange={(e) => set("container_count", e.target.value)}
            placeholder="0"
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="b-date">
            Preferred date
          </label>
          <input
            id="b-date"
            type="date"
            className={inputClass}
            value={fields.preferred_date}
            onChange={(e) => set("preferred_date", e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="b-company">
            Company (optional)
          </label>
          <input
            id="b-company"
            className={inputClass}
            value={fields.contact_company}
            onChange={(e) => set("contact_company", e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="b-name">
            Your name
          </label>
          <input
            id="b-name"
            required
            className={inputClass}
            value={fields.contact_name}
            onChange={(e) => set("contact_name", e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="b-email">
            Email address
          </label>
          <input
            id="b-email"
            type="email"
            required
            className={inputClass}
            value={fields.contact_email}
            onChange={(e) => set("contact_email", e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="b-phone">
            Phone (optional)
          </label>
          <input
            id="b-phone"
            className={inputClass}
            value={fields.contact_phone}
            onChange={(e) => set("contact_phone", e.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <label className={labelClass} htmlFor="b-notes">
            Anything else we should know (optional)
          </label>
          <textarea
            id="b-notes"
            rows={3}
            className={inputClass}
            value={fields.notes}
            onChange={(e) => set("notes", e.target.value)}
          />
        </div>
      </div>

      {error && (
        <p aria-live="polite" className="mt-5 text-sm font-medium text-destructive">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-7 inline-flex items-center justify-center gap-3 bg-primary px-8 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        ) : (
          <Ship className="h-4 w-4" aria-hidden />
        )}
        Submit booking
      </button>
    </form>
  );
}
