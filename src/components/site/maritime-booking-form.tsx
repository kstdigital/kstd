import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, Ship } from "lucide-react";
import { bookMaritimeShipment } from "@/lib/maritime-booking.functions";

type Fields = {
  vessel_name: string;
  imo_number: string;
  vessel_type: string;
  port_of_loading: string;
  port_of_discharge: string;
  eta: string;
  etd: string;
  cargo_type: string;
  container_count: string;
  services_required: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  contact_company: string;
  notes: string;
};

const EMPTY: Fields = {
  vessel_name: "",
  imo_number: "",
  vessel_type: "",
  port_of_loading: "",
  port_of_discharge: "",
  eta: "",
  etd: "",
  cargo_type: "",
  container_count: "",
  services_required: "",
  contact_name: "",
  contact_email: "",
  contact_phone: "",
  contact_company: "",
  notes: "",
};

const inputClass =
  "w-full border border-border bg-background px-4 py-3 text-sm font-medium text-foreground outline-none placeholder:font-normal placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const labelClass =
  "mb-2 block text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground";
const legendClass =
  "mb-5 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary";

export function MaritimeBookingForm() {
  const submit = useServerFn(bookMaritimeShipment);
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
          Your tracking reference is below. Enter it on the Track &amp; Trace page at any time to
          follow the vessel — a confirmation has also been emailed to you.
        </p>
        <p className="mt-6 border border-primary/40 bg-secondary/40 px-6 py-4 font-display text-2xl uppercase tracking-[0.1em] text-primary">
          {reference}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-5">
          <Link
            to="/track"
            className="inline-flex items-center gap-3 bg-primary px-6 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Track this booking
          </Link>
          <button
            type="button"
            onClick={() => setReference(null)}
            className="text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-primary hover:underline"
          >
            Book another vessel
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="border border-border bg-card p-6 md:p-8">
      <fieldset className="border-0 p-0">
        <legend className={legendClass}>Vessel details</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="m-vessel">
              Vessel name
            </label>
            <input
              id="m-vessel"
              required
              className={inputClass}
              value={fields.vessel_name}
              onChange={(e) => set("vessel_name", e.target.value)}
              placeholder="MV …"
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="m-imo">
              IMO number (optional)
            </label>
            <input
              id="m-imo"
              className={inputClass}
              value={fields.imo_number}
              onChange={(e) => set("imo_number", e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="m-vtype">
              Vessel type (optional)
            </label>
            <input
              id="m-vtype"
              className={inputClass}
              value={fields.vessel_type}
              onChange={(e) => set("vessel_type", e.target.value)}
              placeholder="Bulk carrier, tanker, container…"
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="m-services">
              Services required (optional)
            </label>
            <input
              id="m-services"
              className={inputClass}
              value={fields.services_required}
              onChange={(e) => set("services_required", e.target.value)}
              placeholder="Port agency, chandelling, stevedoring…"
            />
          </div>
        </div>
      </fieldset>

      <fieldset className="mt-10 border-0 p-0">
        <legend className={legendClass}>Ports, cargo &amp; dates</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="m-pol">
              Port of loading
            </label>
            <input
              id="m-pol"
              required
              className={inputClass}
              value={fields.port_of_loading}
              onChange={(e) => set("port_of_loading", e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="m-pod">
              Port of discharge
            </label>
            <input
              id="m-pod"
              required
              className={inputClass}
              value={fields.port_of_discharge}
              onChange={(e) => set("port_of_discharge", e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="m-cargo">
              Cargo type
            </label>
            <input
              id="m-cargo"
              required
              className={inputClass}
              value={fields.cargo_type}
              onChange={(e) => set("cargo_type", e.target.value)}
              placeholder="General cargo, bulk, project cargo…"
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="m-containers">
              Containers (if any)
            </label>
            <input
              id="m-containers"
              type="number"
              min={0}
              className={inputClass}
              value={fields.container_count}
              onChange={(e) => set("container_count", e.target.value)}
              placeholder="0"
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="m-etd">
              ETD — sailing date
            </label>
            <input
              id="m-etd"
              type="date"
              className={inputClass}
              value={fields.etd}
              onChange={(e) => set("etd", e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="m-eta">
              ETA — arrival date
            </label>
            <input
              id="m-eta"
              type="date"
              className={inputClass}
              value={fields.eta}
              onChange={(e) => set("eta", e.target.value)}
            />
          </div>
        </div>
      </fieldset>

      <fieldset className="mt-10 border-0 p-0">
        <legend className={legendClass}>Your details</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="m-name">
              Your name
            </label>
            <input
              id="m-name"
              required
              className={inputClass}
              value={fields.contact_name}
              onChange={(e) => set("contact_name", e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="m-email">
              Email address
            </label>
            <input
              id="m-email"
              type="email"
              required
              className={inputClass}
              value={fields.contact_email}
              onChange={(e) => set("contact_email", e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="m-phone">
              Phone (optional)
            </label>
            <input
              id="m-phone"
              className={inputClass}
              value={fields.contact_phone}
              onChange={(e) => set("contact_phone", e.target.value)}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="m-company">
              Company (optional)
            </label>
            <input
              id="m-company"
              className={inputClass}
              value={fields.contact_company}
              onChange={(e) => set("contact_company", e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass} htmlFor="m-notes">
              Anything else we should know (optional)
            </label>
            <textarea
              id="m-notes"
              rows={3}
              className={inputClass}
              value={fields.notes}
              onChange={(e) => set("notes", e.target.value)}
            />
          </div>
        </div>
      </fieldset>

      {error && (
        <p aria-live="polite" className="mt-6 text-sm font-medium text-destructive">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-8 inline-flex items-center justify-center gap-3 bg-primary px-8 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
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
