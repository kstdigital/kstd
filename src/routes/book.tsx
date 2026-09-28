import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Clock, Mail, Phone } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { MaritimeBookingForm } from "@/components/site/maritime-booking-form";

import heroImage from "@/assets/site/m-mooring.jpg";

export const Route = createFileRoute("/book")({
  head: () => ({
    meta: [
      { title: "Book a Maritime Shipment — King Shipping Trading" },
      {
        name: "description",
        content:
          "Submit a maritime shipment booking with vessel details, ports of loading and discharge, sailing and arrival dates — and receive a tracking reference immediately.",
      },
      { property: "og:title", content: "Book a Maritime Shipment — King Shipping Trading" },
      {
        property: "og:description",
        content:
          "Vessel details, ports and dates in one form. You receive a tracking reference the same minute.",
      },
      { property: "og:url", content: "https://kingshippingtradings.com/book" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/book" }],
  }),
  component: BookPage,
});

const shell = "mx-auto max-w-[1400px] px-4 md:px-6 lg:px-10";
const eyebrow = "text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary";

const FACTS = [
  ["Ports covered", "154+ countries"],
  ["Operating since", "2007"],
  ["Desk hours", "Mon – Sat, 7am – 7pm"],
  ["Reference", "Issued immediately"],
] as const;

const STEPS = [
  ["Submit the vessel", "Vessel name, ports of loading and discharge, cargo and your dates."],
  ["Get your reference", "A tracking reference is issued the same minute and emailed to you."],
  ["We confirm", "Our operations desk verifies the details and moves the booking forward."],
  ["Follow the voyage", "Track the reference on the Track & Trace page at any time."],
] as const;

function BookPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader trackHref="/track" />

      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img
            src={heroImage}
            alt="Vessel being moored alongside at the quay"
            className="absolute inset-0 h-full w-full object-cover opacity-45"
            width={1600}
            height={760}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-foreground/92 via-foreground/70 to-foreground/30" />
          <div className={`${shell} relative pb-14 pt-20 md:pb-20 md:pt-28 lg:pt-32`}>
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-background/60">
              Maritime booking
            </p>
            <h1 className="mt-7 max-w-4xl font-display text-[2.5rem] uppercase leading-[0.96] sm:text-6xl md:text-[4.4rem] lg:text-[5rem]">
              Book a maritime shipment
            </h1>
            <p className="mt-8 max-w-2xl text-base leading-relaxed text-background/75 md:text-lg">
              Give us the vessel, the ports and the dates. You receive a tracking reference
              immediately and our operations desk takes it from there.
            </p>
            <a
              href="tel:+2349161251826"
              className="mt-8 inline-flex items-center gap-3 text-sm font-semibold text-background hover:text-primary"
            >
              <Phone className="h-4 w-4 text-primary" aria-hidden /> Or speak to the desk · +234 916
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

        <section className={`${shell} py-16 md:py-24`}>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <p className={eyebrow}>How it works</p>
              <h2 className="mt-6 font-display text-[1.75rem] uppercase leading-[1.08] sm:text-4xl">
                Four steps from booking to berth
              </h2>
              <ol className="mt-8 space-y-6">
                {STEPS.map(([title, blurb], index) => (
                  <li key={title}>
                    <span className="font-display text-xs uppercase tracking-[0.2em] text-primary">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-2 font-display text-lg uppercase leading-tight">{title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{blurb}</p>
                  </li>
                ))}
              </ol>
              <div className="mt-10 space-y-3 text-sm text-muted-foreground">
                <p className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                  <a href="mailto:ops@kingshippingtradings.com" className="hover:text-primary">
                    ops@kingshippingtradings.com
                  </a>
                </p>
                <p className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                  Monday – Saturday, 7:00am – 7:00pm
                </p>
              </div>
            </div>
            <div className="lg:col-span-8">
              <MaritimeBookingForm />
            </div>
          </div>
        </section>

        <section className="border-t border-border bg-secondary/40">
          <div className={`${shell} flex flex-wrap items-center justify-between gap-6 py-12`}>
            <p className="max-w-2xl font-display text-xl uppercase leading-tight">
              Already have a reference? Follow the voyage on Track &amp; Trace.
            </p>
            <Link
              to="/track"
              className="inline-flex items-center gap-3 bg-primary px-6 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Track a shipment <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
