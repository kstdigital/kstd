import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Phone } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Button } from "@/components/ui/button";
import admiraltyImage from "@/assets/site/admiralty-charts-publication.jpg.asset.json";

export const Route = createFileRoute("/admiralty-charts-publication")({
  head: () => ({
    meta: [
      { title: "Admiralty Charts Publication — King Shipping Trading" },
      { name: "description", content: "Admiralty Charts and Publications from King Shipping Trading, with navigation support, chart corrections, route planning and compliance guidance." },
      { property: "og:title", content: "Admiralty Charts Publication — King Shipping Trading" },
      { property: "og:description", content: "Official Admiralty Charts and Publications for safe and efficient voyages, with expert navigation support from King Shipping Trading." },
      { property: "og:url", content: "https://kingshippingtradings.com/admiralty-charts-publication" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/admiralty-charts-publication" }],
  }),
  component: AdmiraltyChartsPublicationPage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const eyebrow = "text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary";

const PUBLICATIONS = [
  ["Admiralty Sailing Directions (Pilots)", "Guidance for navigating specific coastal areas."],
  ["Admiralty List of Lights", "Detailed information on over 80,000 navigational lights worldwide."],
  ["Admiralty Tide Tables", "Predictive tide data to plan port entries and passages."],
  ["Admiralty Radio Signals", "Information on radio stations, communication procedures, and vessel traffic services."],
] as const;

const WHY_CHOOSE = [
  ["Licensed Distributor", "We supply official, up-to-date Admiralty Charts and Publications directly from authorized sources—guaranteeing authenticity and compliance."],
  ["Expert Navigation Support", "Our maritime professionals assist with chart corrections, route planning, and regulatory updates to ensure optimal voyage planning."],
  ["Fast Delivery", "Whether digital or paper, we ensure timely delivery to any location globally, reducing downtime and maximizing operational efficiency."],
  ["End-to-End Maritime Services", "From chart supply to offshore logistics, vessel management, and port agency services, King Shipping Trading offers a complete maritime solution under one trusted umbrella."],
  ["Compliance Assurance", "We help your vessels meet SOLAS, ISM, and flag state requirements with the proper chart folios and publications tailored to your voyage plan."],
] as const;

function AdmiraltyChartsPublicationPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img src={admiraltyImage.url} alt="Admiralty nautical charts and navigation publications" className="absolute inset-0 h-full w-full object-cover opacity-60" width={1920} height={687} />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/76 to-foreground/28" />
          <div className={`${shell} relative pb-14 pt-16 sm:pb-18 sm:pt-20 md:pb-24 md:pt-28 lg:pt-32`}>
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-background/65">Maritime services</p>
            <h1 className="mt-5 max-w-5xl break-words font-display text-[2rem] uppercase leading-none sm:mt-7 sm:text-5xl md:text-[4.2rem] lg:text-[4.8rem]">Admiralty Charts Publication</h1>
          </div>
        </section>

        <section className={`${shell} py-14 md:py-20`}>
          <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
            <div>
              <p className={eyebrow}>Admiralty Charts and Publications</p>
              <h2 className="mt-4 font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl">Accuracy and reliability in navigation</h2>
            </div>
            <div className="space-y-5 text-[0.98rem] leading-relaxed text-muted-foreground md:text-[1.05rem]">
              <p>In the vast and often unpredictable world of maritime operations, accuracy and reliability in navigation are non-negotiable. Admiralty Charts and Publications, produced by the United Kingdom Hydrographic Office (UKHO), remain the gold standard for global maritime navigation. These tools provide detailed, up-to-date, and internationally recognized nautical charts and publications essential for safe and efficient voyages.</p>
              <p>At <strong>King Shipping Trading</strong>, we provide licensed Admiralty Charts and Publications to ensure your vessels are always equipped with the most accurate navigation resources—meeting international compliance, enhancing operational safety, and reducing maritime risks.</p>
            </div>
          </div>
          <img src={admiraltyImage.url} alt="Original Admiralty Charts Publication service photograph" className="mt-12 h-auto w-full" width={1920} height={687} loading="lazy" />
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} py-14 md:py-20`}>
            <h2 className="max-w-3xl break-words font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl">What Are Admiralty Charts &amp; Publications?</h2>
            <p className="mt-6 max-w-3xl text-[0.98rem] leading-relaxed text-muted-foreground">Admiralty Charts are nautical charts covering global waters, offering detailed information about coastlines, depths, hazards, and aids to navigation. Admiralty Publications complement these charts with critical guidance on tides, ports, routing, and regulations. Key publications include:</p>
            <ul className="mt-10 space-y-px">
              {PUBLICATIONS.map(([title, body], index) => (
                <li key={title} className="grid gap-3 border-t border-border py-7 sm:gap-6 md:grid-cols-[auto_1fr_2fr] md:gap-10">
                  <span className="font-display text-sm uppercase tracking-[0.2em] text-primary" aria-hidden>{String(index + 1).padStart(2, "0")}</span>
                  <h3 className="break-words font-display text-lg uppercase leading-tight sm:text-xl">{title}</h3>
                  <p className="text-[0.95rem] leading-relaxed text-muted-foreground">– {body}</p>
                </li>
              ))}
            </ul>
            <p className="mt-8 max-w-3xl text-[0.98rem] leading-relaxed text-muted-foreground">These resources are essential for SOLAS-compliant voyages and are trusted by over 90% of international shipping companies.</p>
          </div>
        </section>

        <section className={`${shell} py-14 md:py-20`}>
          <h2 className="max-w-4xl break-words font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl">Why Choose King Shipping Trading for Admiralty Publications?</h2>
          <p className="mt-6 max-w-3xl text-[0.98rem] leading-relaxed text-muted-foreground">At <strong>King Shipping Trading</strong>, we go beyond simply supplying charts. We provide tailored maritime solutions for shipping companies, offshore platforms, logistic firms, and marine operators. Here’s why we’re the preferred partner:</p>
          <div className="mt-10 space-y-px">
            {WHY_CHOOSE.map(([title, body], index) => (
              <article key={title} className="grid gap-3 border-t border-border py-7 sm:gap-6 md:grid-cols-[auto_1fr_2fr] md:gap-10">
                <span className="font-display text-sm uppercase tracking-[0.2em] text-primary">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="break-words font-display text-lg uppercase leading-tight sm:text-xl">{title}</h3>
                <p className="text-[0.95rem] leading-relaxed text-muted-foreground">{body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-t border-border">
          <div className={`${shell} flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center md:py-20`}>
            <h2 className="font-display text-2xl uppercase leading-tight sm:text-3xl">Contact us today</h2>
            <div className="flex flex-wrap gap-3">
              <Button asChild className="h-auto px-5 py-3.5 text-[0.72rem] font-semibold uppercase tracking-[0.16em]">
                <Link to="/request">Request a service <ArrowRight aria-hidden /></Link>
              </Button>
              <Button asChild variant="outline" className="h-auto px-5 py-3.5 text-[0.72rem] font-semibold uppercase tracking-[0.16em]">
                <a href="tel:+2349161251826"><Phone aria-hidden /> +234 916 125 1826</a>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <OilGasEnquiryForm service="Admiralty Charts Publication" />
      <SiteFooter />
    </div>
  );
}