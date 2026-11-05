import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Clock, Mail, MapPin, Phone, Search } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import heroPort from "@/assets/site/m-husbandry.jpg";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact King Shipping Trading — Lagos Head Office & Global Offices" },
      {
        name: "description",
        content:
          "Reach King Shipping Trading at 27 Calucrick Road, Apapa 102272, Lagos, on +234 916 125 1826 or ops@kingshippingtradings.com. Operation offices in Port Harcourt, Ghana, Togo, Cotonou, India and Mali.",
      },
      { property: "og:title", content: "Contact King Shipping Trading" },
      {
        property: "og:description",
        content:
          "Head office in Apapa, Lagos, open Monday to Saturday, 7:00am – 7:00pm, with operation offices across Africa and Asia.",
      },
      { property: "og:url", content: "https://kingshippingtradings.com/contact" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/contact" }],
  }),
  component: ContactPage,
});

const shell = "mx-auto max-w-[1400px] px-4 md:px-6 lg:px-10";
const eyebrow = "text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary";

const DETAILS = [
  { icon: MapPin, label: "Head office", value: "27 Calucrick Road, Apapa 102272, Lagos, Nigeria" },
  { icon: Phone, label: "Telephone", value: "+234 916 125 1826", href: "tel:+2349161251826" },
  {
    icon: Mail,
    label: "Email",
    value: "ops@kingshippingtradings.com",
    href: "mailto:ops@kingshippingtradings.com",
  },
  { icon: Clock, label: "Opening hours", value: "Monday – Saturday, 7:00am – 7:00pm" },
] as const;

const BRANCHES = [
  ["Port Harcourt", "No 2 Charles Ogan Avenue Amadi Ama Extension behind Rivers State Internal Revenue House"],
  ["Ghana", "5 Achicba Street, Middle East Ashama, Tems, Ghana"],
  ["Togo", "Luxolin Baguida, Lomé, Togo"],
  ["Cotonou", "Maison Feu Atchiu Francois, Quatiero Hee Lot 72, Cotonou, Benin"],
  ["India", "45/A Shakti Nagar, opp Police Quarter, Gandhidham, 370201"],
  ["Mali", "Bamako Djicoroni-Para, Mali"],
] as const;

function ContactPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-foreground text-background">
          <img
            src={heroPort}
            alt="Vessel alongside a berth during port operations"
            className="absolute inset-0 h-full w-full object-cover opacity-45"
            width={1600}
            height={760}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-foreground/92 via-foreground/70 to-foreground/30" />
          <div className={`${shell} relative pb-14 pt-20 md:pb-20 md:pt-28 lg:pt-32`}>
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-background/60">
              Contact
            </p>
            <h1 className="mt-7 max-w-4xl font-display text-[2.5rem] uppercase leading-[0.96] sm:text-6xl md:text-[4.4rem] lg:text-[5rem]">
              Talk to our team
            </h1>
            <p className="mt-8 max-w-2xl text-base leading-relaxed text-background/75 md:text-lg">
              Our head office in Apapa, Lagos coordinates every operation, supported by operation
              offices across Africa and Asia. Send us your requirement and our team responds with a
              tailored quote.
            </p>
          </div>
          <div className="relative border-t border-background/15 bg-foreground">
            <div className={shell}>
              <dl className="grid gap-px bg-background/15 sm:grid-cols-2 lg:grid-cols-4">
                {DETAILS.map(({ icon: Icon, label, value, ...rest }) => (
                  <div key={label} className="bg-foreground/95 px-6 py-7">
                    <dt className="flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-background/50">
                      <Icon className="h-3.5 w-3.5 text-primary" aria-hidden />
                      {label}
                    </dt>
                    <dd className="mt-2 text-sm font-medium leading-relaxed text-background/90">
                      {"href" in rest && rest.href ? (
                        <a href={rest.href} className="hover:text-primary">
                          {value}
                        </a>
                      ) : (
                        value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <OilGasEnquiryForm service="Contact us" />

        {/* Editorial split */}
        <section className={`${shell} py-16 md:py-24 lg:py-28`}>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <p className={eyebrow}>How to reach us</p>
              <h2 className="mt-6 font-display text-[1.75rem] uppercase leading-[1.08] sm:text-4xl md:text-[2.9rem]">
                One team, reachable wherever your cargo is
              </h2>
              <div className="mt-8 max-w-2xl space-y-5 text-[0.98rem] leading-relaxed text-muted-foreground md:text-base">
                <p>
                  Call or email us directly for vessel calls, freight movements, offshore support or
                  construction projects. For anything that needs pricing, use the quote request —
                  choose the service, answer a few questions, and the request reaches our operations
                  desk immediately with a reference number for follow-up.
                </p>
                <p>
                  Already moving cargo with us? Track it live with your reference number and see the
                  latest status, vessel and estimated arrival.
                </p>
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Link
                  to="/request"
                  className="inline-flex items-center gap-3 bg-primary px-6 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-primary-foreground"
                >
                  Get a quote <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <a
                  href="/#track"
                  className="inline-flex items-center gap-3 border border-foreground/25 px-6 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] transition-colors hover:border-primary hover:text-primary"
                >
                  <Search className="h-4 w-4" aria-hidden /> Track &amp; trace
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-primary p-8 text-primary-foreground md:p-10">
                <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-primary-foreground/70">
                  Head office
                </p>
                <h3 className="mt-4 font-display text-2xl uppercase leading-tight sm:text-3xl">
                  Apapa, Lagos
                </h3>
                <ul className="mt-8 space-y-5 text-sm">
                  <li className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                    27 Calucrick Road, Apapa 102272, Lagos, Nigeria
                  </li>
                  <li className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                    <a href="tel:+2349161251826" className="hover:underline">
                      +234 916 125 1826
                    </a>
                  </li>
                  <li className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                    <a href="mailto:ops@kingshippingtradings.com" className="hover:underline">
                      ops@kingshippingtradings.com
                    </a>
                  </li>
                  <li className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                    Monday – Saturday, 7:00am – 7:00pm
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Operation offices */}
        <section className="border-t border-border bg-secondary/40">
          <div className={`${shell} py-16 md:py-24`}>
            <p className={eyebrow}>Operation offices</p>
            <h2 className="mt-6 max-w-2xl font-display text-[1.75rem] uppercase leading-[1.08] sm:text-4xl">
              Present where your operations are
            </h2>
            <div className="mt-12 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
              {BRANCHES.map(([place, address]) => (
                <div key={place} className="bg-background p-6 md:p-8">
                  <p className="font-display text-lg uppercase leading-tight">{place}</p>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{address}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-primary text-primary-foreground">
          <div
            className={`${shell} flex flex-col gap-8 py-14 md:flex-row md:items-center md:justify-between md:py-20`}
          >
            <h2 className="max-w-2xl font-display text-3xl uppercase leading-[1.05] sm:text-4xl">
              Tell us what you need and we will come back with a quote.
            </h2>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/request"
                className="inline-flex items-center gap-3 bg-primary-foreground px-6 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-primary"
              >
                Request a service <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <a
                href="tel:+2349161251826"
                className="inline-flex items-center gap-3 border border-primary-foreground/60 px-6 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] transition-colors hover:bg-primary-foreground hover:text-primary"
              >
                <Phone className="h-4 w-4" aria-hidden /> +234 916 125 1826
              </a>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
