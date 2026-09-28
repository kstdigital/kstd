import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Clock, Mail, Phone, Search } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { TrackBox } from "@/components/site/track-box";

import heroImage from "@/assets/site/l-freight.jpg";
import supportImage from "@/assets/site/l-warehouse.jpg";

export const Route = createFileRoute("/track")({
  head: () => ({
    meta: [
      { title: "Track & Trace — King Shipping Trading Shipment Tracking" },
      {
        name: "description",
        content:
          "Enter the reference on your booking confirmation to see live status, route, progress and ETA for your King Shipping Trading shipment.",
      },
      { property: "og:title", content: "Track & Trace — King Shipping Trading" },
      {
        property: "og:description",
        content: "Real time tracking for cargo moving by sea, land and air across our network.",
      },
      { property: "og:url", content: "https://kingshippingtradings.com/track" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/track" }],
  }),
  component: TrackPage,
});

const shell = "mx-auto max-w-[1400px] px-4 md:px-6 lg:px-10";
const eyebrow = "text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary";

const FACTS = [
  ["Coverage", "154+ countries"],
  ["Clients worldwide", "32K+"],
  ["Delivered packages", "8,845"],
  ["Support", "Mon – Sat, 7am – 7pm"],
] as const;

const STAGES = [
  ["Booking", "Your shipment is confirmed and documentation is being prepared."],
  ["Loading", "Cargo is received, handled and loaded at the port of origin."],
  ["In transit", "Your consignment is moving on the water, the road or in the air."],
  ["Delivered", "The consignment has reached its final destination."],
] as const;

function TrackPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader trackHref="/track" />

      <main>
        {/* Hero + tracking form */}
        <section className="relative overflow-hidden bg-foreground text-background">
          <img
            src={heroImage}
            alt="Freight containers being handled at a terminal"
            className="absolute inset-0 h-full w-full object-cover opacity-45"
            width={1600}
            height={760}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-foreground/92 via-foreground/70 to-foreground/30" />
          <div className={`${shell} relative pb-14 pt-20 md:pb-20 md:pt-28 lg:pt-32`}>
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-background/60">
              Real time tracking
            </p>
            <h1 className="mt-7 max-w-4xl font-display text-[2.5rem] uppercase leading-[0.96] sm:text-6xl md:text-[4.4rem] lg:text-[5rem]">
              Track your shipment
            </h1>
            <p className="mt-8 max-w-2xl text-base leading-relaxed text-background/75 md:text-lg">
              Enter the reference on your booking confirmation to see live status, route and ETA.
            </p>
            <div className="mt-10 max-w-2xl">
              <TrackBox inputId="track-page-reference" />
            </div>
            <Link
              to="/status"
              className="mt-6 inline-flex text-sm font-semibold text-background underline decoration-primary decoration-2 underline-offset-4 hover:text-primary"
            >
              Full booking status &amp; dated update log →
            </Link>
            <a
              href="tel:+2349161251826"
              className="mt-8 inline-flex items-center gap-3 text-sm font-semibold text-background hover:text-primary"
            >
              <Phone className="h-4 w-4 text-primary" aria-hidden /> Or give us a call · +234 916
              125 1826
            </a>
          </div>
          <div className="relative border-t border-background/15 bg-foreground">
            <div className={shell}>
              <dl className="grid gap-px bg-background/15 sm:grid-cols-2 lg:grid-cols-4">
                {FACTS.map(([label, value]) => (
                  <div key={label} className="bg-foreground/95 px-6 py-7">
                    <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-background/50">
                      {label}
                    </dt>
                    <dd className="mt-2 font-display text-xl uppercase leading-tight">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* What the statuses mean */}
        <section className={`${shell} py-16 md:py-24`}>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className={eyebrow}>Shipment status</p>
              <h2 className="mt-6 font-display text-[1.75rem] uppercase leading-[1.08] sm:text-4xl">
                Every stage, clearly reported
              </h2>
              <p className="mt-8 max-w-xl text-[0.98rem] leading-relaxed text-muted-foreground">
                We prioritize smart, effective logistics solutions — from receiving your package to
                transporting it and delivering it to its final destination. Your reference shows
                where the consignment is and what happens next.
              </p>
            </div>
            <div className="lg:col-span-7">
              <ol className="grid gap-px bg-border sm:grid-cols-2">
                {STAGES.map(([title, blurb], index) => (
                  <li key={title} className="bg-background p-6 md:p-8">
                    <span className="font-display text-xs uppercase tracking-[0.2em] text-primary">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-4 font-display text-lg uppercase leading-tight">{title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{blurb}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Book a shipment */}
        <section id="book" className="border-t border-border bg-secondary/30">
          <div className={`${shell} grid gap-8 py-16 md:py-20 lg:grid-cols-12 lg:items-end lg:gap-16`}>
            <div className="lg:col-span-7">
              <p className={eyebrow}>Book a shipment</p>
              <h2 className="mt-6 font-display text-[1.75rem] uppercase leading-[1.08] sm:text-4xl">
                Submit a shipment, track it the same minute
              </h2>
              <p className="mt-6 max-w-xl text-[0.98rem] leading-relaxed text-muted-foreground">
                Tell us where the cargo moves from and to, what it is and when you want it to sail.
                You receive a tracking reference immediately — and a confirmation email — while our
                operations desk confirms the details.
              </p>
            </div>
            <div className="flex flex-col gap-3 lg:col-span-5 lg:items-end">
              <Link
                to="/book-shipment"
                className="inline-flex items-center gap-3 bg-primary px-7 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Book a shipment <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                to="/book"
                className="inline-flex items-center gap-3 border border-foreground/25 px-6 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] transition-colors hover:border-primary hover:text-primary"
              >
                Booking a vessel? Maritime booking form <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </div>
        </section>


        {/* Help split */}
        <section className="border-t border-border bg-secondary/40">
          <div className={`${shell} grid gap-12 py-16 md:py-24 lg:grid-cols-12 lg:gap-16`}>
            <div className="lg:col-span-5">
              <img
                src={supportImage}
                alt="Warehouse team preparing cargo for onward transport"
                className="aspect-[4/5] w-full object-cover"
                loading="lazy"
                width={720}
                height={900}
              />
            </div>
            <div className="lg:col-span-7">
              <p className={eyebrow}>Need help with a reference?</p>
              <h2 className="mt-6 font-display text-[1.75rem] uppercase leading-[1.08] sm:text-4xl">
                Our operations desk is on hand
              </h2>
              <div className="mt-8 space-y-4 text-[0.98rem] leading-relaxed text-muted-foreground">
                <p className="flex items-start gap-3">
                  <Phone className="mt-1 h-5 w-5 shrink-0 text-primary" aria-hidden />
                  <a href="tel:+2349161251826" className="hover:text-primary">
                    +234 916 125 1826
                  </a>
                </p>
                <p className="flex items-start gap-3">
                  <Mail className="mt-1 h-5 w-5 shrink-0 text-primary" aria-hidden />
                  <a href="mailto:ops@kingshippingtradings.com" className="hover:text-primary">
                    ops@kingshippingtradings.com
                  </a>
                </p>
                <p className="flex items-start gap-3">
                  <Clock className="mt-1 h-5 w-5 shrink-0 text-primary" aria-hidden />
                  Monday – Saturday, 7:00am – 7:00pm
                </p>
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Link
                  to="/request"
                  className="inline-flex items-center gap-3 bg-primary px-6 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Get a quote <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-3 border border-foreground/25 px-6 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] transition-colors hover:border-primary hover:text-primary"
                >
                  <Search className="h-4 w-4" aria-hidden /> Contact us
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
