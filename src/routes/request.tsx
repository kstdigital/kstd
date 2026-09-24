import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  Anchor,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Container,
  FileCheck2,
  Fuel,
  HardHat,
  Home,
  LifeBuoy,
  MessageSquare,
  Package,
  Phone,
  Recycle,
  Ship,
  Truck,
  Waves,
  Warehouse,
  Wrench,
} from "lucide-react";
import kingLogo from "@/assets/king-logo.png";
import {
  SERVICES,
  SERVICE_GROUPS,
  type FieldSpec,
  type ServiceSpec,
} from "@/lib/service-request-fields";
import { submitServiceRequest } from "@/lib/service-requests.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/request")({
  head: () => ({
    meta: [
      { title: "Request a Service — King Shipping Trading & Marine Services" },
        {
          name: "description",
          content:
            "Request any King Shipping Trading service — ship agency, chandelling, underwater services, ship management, freight forwarding, customs, haulage, warehousing, oil & gas support or construction — and our team responds with the right answers.",
        },
      { property: "og:title", content: "Request a Service — King Shipping Trading" },
      {
        property: "og:description",
        content: "Send a detailed service request to King Shipping Trading & Marine Services.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RequestPage,
});

const ICONS: Record<string, typeof Ship> = {
  ship_agency: Anchor,
  ship_chandelling: Package,
  underwater_services: Waves,
  ship_management: Wrench,
  cargo_handling: Ship,
  freight_forwarding: Container,
  customs_clearance: FileCheck2,
  haulage: Truck,
  warehousing: Warehouse,
  bunker_supply: Fuel,
  marine_waste: Recycle,
  offshore_logistics: LifeBuoy,
  con_civil: HardHat,
  con_building: Building2,
  con_real_estate: Home,
  general: MessageSquare,
};

type Contact = {
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  contact_company: string;
};

function RequestPage() {
  const submit = useServerFn(submitServiceRequest);
  const [service, setService] = useState<ServiceSpec | null>(null);
  const [details, setDetails] = useState<Record<string, string>>({});
  const [contact, setContact] = useState<Contact>({
    contact_name: "",
    contact_email: "",
    contact_phone: "",
    contact_company: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [reference, setReference] = useState<string | null>(null);

  const step = reference ? 3 : service ? 2 : 1;

  const checkboxSelections = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const field of service?.fields ?? []) {
      if (field.type === "checkboxes") {
        map[field.name] = (details[field.name] ?? "")
          .split(", ")
          .map((v) => v.trim())
          .filter(Boolean);
      }
    }
    return map;
  }, [service, details]);

  function pick(spec: ServiceSpec) {
    setService(spec);
    setDetails({});
    setError(null);
  }

  function setField(name: string, value: string) {
    setDetails((prev) => ({ ...prev, [name]: value }));
  }

  function toggleCheckbox(field: FieldSpec, option: string, checked: boolean) {
    const current = checkboxSelections[field.name] ?? [];
    const next = checked ? [...current, option] : current.filter((v) => v !== option);
    setField(field.name, next.join(", "));
  }

  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (!service) return;
    setError(null);

    const missing = service.fields
      .filter((f) => f.required && !(details[f.name] ?? "").trim())
      .map((f) => f.label);
    if (missing.length) {
      setError(`Please complete: ${missing.join(", ")}.`);
      return;
    }

    setSending(true);
    try {
      const result = await submit({
        data: { service_type: service.id, ...contact, details },
      });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setReference(result.request_number ?? "");
    } catch {
      setError("Something went wrong sending your request. Please try again or call us.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-foreground/10 bg-background">
        <div className="mx-auto flex max-w-5xl items-stretch justify-between px-4 md:px-6">
          <Link
            to="/"
            className="flex items-center gap-3 bg-primary px-4 py-4 text-primary-foreground md:px-6"
          >
            <img src={kingLogo} alt="King Shipping Trading logo" className="h-9 w-9 object-contain" />
            <span className="font-display text-base font-bold uppercase sm:text-lg">
              King Shipping Trading
            </span>
          </Link>
          <a
            href="tel:+2349161251826"
            className="hidden items-center gap-2 self-center border border-foreground px-5 py-2 text-xs font-bold uppercase tracking-widest hover:border-primary hover:text-primary sm:flex"
          >
            <Phone className="h-4 w-4" />
            +234 916 125 1826
          </a>
        </div>
      </header>

      <section className="border-b border-foreground/10 bg-secondary">
        <div className="mx-auto max-w-5xl px-4 py-10 md:px-6 md:py-14">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Service request</p>
          <h1 className="mt-2 text-display text-3xl sm:text-4xl">WHAT SERVICE DO YOU NEED?</h1>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base">
            Pick a service and we will only ask the questions that matter for it. Your request goes
            straight to the operations desk with a reference number.
          </p>
          <ol className="mt-6 flex flex-wrap gap-3 text-xs font-bold uppercase tracking-widest">
            {["Choose service", "Give details", "Confirmation"].map((label, i) => (
              <li
                key={label}
                className={`flex items-center gap-2 border px-3 py-2 ${
                  step === i + 1
                    ? "border-primary bg-primary text-primary-foreground"
                    : step > i + 1
                      ? "border-primary/40 text-primary"
                      : "border-foreground/15 text-muted-foreground"
                }`}
              >
                <span>{i + 1}</span>
                {label}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <main className="mx-auto max-w-5xl px-4 py-10 md:px-6 md:py-14">
        {step === 1 && (
          <div className="space-y-10">
            {SERVICE_GROUPS.map((group) => {
              const groupServices = SERVICES.filter((s) => s.group === group);
              if (!groupServices.length) return null;
              return (
                <div key={group}>
                  <h2 className="border-b border-foreground/15 pb-2 font-display text-sm uppercase tracking-[0.18em] text-foreground/60">
                    {group === "General" ? "Other" : group} services
                  </h2>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {groupServices.map((spec) => {
                      const Icon = ICONS[spec.id] ?? Ship;
                      return (
                        <button
                          key={spec.id}
                          type="button"
                          onClick={() => pick(spec)}
                          className="group border border-foreground/12 bg-card p-5 text-left transition-colors hover:border-primary"
                        >
                          <span className="flex h-11 w-11 items-center justify-center bg-primary text-primary-foreground">
                            <Icon className="h-5 w-5" />
                          </span>
                          <h3 className="mt-4 font-display text-lg uppercase">{spec.title}</h3>
                          <p className="mt-2 text-sm text-muted-foreground">{spec.blurb}</p>
                          <span className="mt-4 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary">
                            Select <ArrowRight className="h-3.5 w-3.5" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {step === 2 && service && (
          <form onSubmit={send} className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border border-foreground/12 bg-card p-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-primary">
                  Selected service
                </p>
                <p className="font-display text-xl uppercase">{service.title}</p>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setService(null);
                  setError(null);
                }}
              >
                <ArrowLeft className="mr-2 h-4 w-4" /> Change service
              </Button>
            </div>

            <fieldset className="border border-foreground/12 bg-card p-5">
              <legend className="px-2 font-display text-sm uppercase">
                {service.title} details
              </legend>
              <div className="grid gap-4 sm:grid-cols-2">
                {service.fields.map((field) => (
                  <div
                    key={field.name}
                    className={`space-y-1.5 ${
                      field.type === "textarea" || field.type === "checkboxes" ? "sm:col-span-2" : ""
                    }`}
                  >
                    <Label htmlFor={`f-${field.name}`}>
                      {field.label}
                      {field.required && <span className="text-destructive"> *</span>}
                    </Label>

                    {field.type === "textarea" ? (
                      <Textarea
                        id={`f-${field.name}`}
                        rows={3}
                        maxLength={2000}
                        placeholder={field.placeholder}
                        value={details[field.name] ?? ""}
                        onChange={(e) => setField(field.name, e.target.value)}
                      />
                    ) : field.type === "select" ? (
                      <Select
                        value={details[field.name] ?? ""}
                        onValueChange={(value) => setField(field.name, value)}
                      >
                        <SelectTrigger id={`f-${field.name}`}>
                          <SelectValue placeholder="Select an option" />
                        </SelectTrigger>
                        <SelectContent>
                          {(field.options ?? []).map((option) => (
                            <SelectItem key={option} value={option}>
                              {option}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : field.type === "checkboxes" ? (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {(field.options ?? []).map((option) => {
                          const checked = (checkboxSelections[field.name] ?? []).includes(option);
                          return (
                            <label
                              key={option}
                              className="flex items-center gap-2 border border-foreground/10 px-3 py-2 text-sm"
                            >
                              <Checkbox
                                checked={checked}
                                onCheckedChange={(value) =>
                                  toggleCheckbox(field, option, value === true)
                                }
                              />
                              {option}
                            </label>
                          );
                        })}
                      </div>
                    ) : (
                      <Input
                        id={`f-${field.name}`}
                        type={field.type === "date" ? "date" : field.type === "number" ? "number" : "text"}
                        maxLength={field.type === "text" ? 300 : undefined}
                        placeholder={field.placeholder}
                        value={details[field.name] ?? ""}
                        onChange={(e) => setField(field.name, e.target.value)}
                      />
                    )}
                    {field.help && (
                      <p className="text-xs text-muted-foreground">{field.help}</p>
                    )}
                  </div>
                ))}
              </div>
            </fieldset>

            <fieldset className="border border-foreground/12 bg-card p-5">
              <legend className="px-2 font-display text-sm uppercase">Your contact details</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="c-name">
                    Full name<span className="text-destructive"> *</span>
                  </Label>
                  <Input
                    id="c-name"
                    required
                    maxLength={120}
                    value={contact.contact_name}
                    onChange={(e) => setContact({ ...contact, contact_name: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="c-email">
                    Email<span className="text-destructive"> *</span>
                  </Label>
                  <Input
                    id="c-email"
                    type="email"
                    required
                    maxLength={255}
                    value={contact.contact_email}
                    onChange={(e) => setContact({ ...contact, contact_email: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="c-phone">Phone</Label>
                  <Input
                    id="c-phone"
                    maxLength={40}
                    value={contact.contact_phone}
                    onChange={(e) => setContact({ ...contact, contact_phone: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="c-company">Company</Label>
                  <Input
                    id="c-company"
                    maxLength={160}
                    value={contact.contact_company}
                    onChange={(e) => setContact({ ...contact, contact_company: e.target.value })}
                  />
                </div>
              </div>
            </fieldset>

            {error && (
              <p role="alert" className="border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error}
              </p>
            )}

            <Button type="submit" size="lg" disabled={sending}>
              {sending ? "Sending…" : "Send request"}
              {!sending && <ArrowRight className="ml-2 h-4 w-4" />}
            </Button>
          </form>
        )}

        {step === 3 && (
          <div className="border border-foreground/12 bg-card p-8 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
            <h2 className="mt-4 text-display text-2xl">REQUEST RECEIVED</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Thank you{contact.contact_name ? `, ${contact.contact_name.split(" ")[0]}` : ""}. Your
              request is with our team and we will reply to {contact.contact_email}.
            </p>
            {reference && (
              <p className="mx-auto mt-5 inline-block border border-primary px-5 py-3 font-display text-xl uppercase text-primary">
                {reference}
              </p>
            )}
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setReference(null);
                  setService(null);
                  setDetails({});
                  setError(null);
                }}
              >
                Send another request
              </Button>
              <Button asChild>
                <Link to="/">Back to homepage</Link>
              </Button>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-foreground/10 bg-secondary">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-8 text-sm text-muted-foreground md:px-6">
          <span className="font-display uppercase text-foreground">
            King Shipping Trading &amp; Marine Services
          </span>
          <span>Lagos, Nigeria · +234 916 125 1826</span>
        </div>
      </footer>
    </div>
  );
}
