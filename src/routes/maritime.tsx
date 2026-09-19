import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Phone } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import chandelling from "@/assets/site/m-chandelling.jpg.asset.json";
import stevedores from "@/assets/site/m-stevedores.jpg.asset.json";
import husbandry from "@/assets/site/m-husbandry.jpg.asset.json";
import underwater from "@/assets/site/m-underwater.jpg.asset.json";
import shipmgmt from "@/assets/site/m-shipmgmt.jpg.asset.json";
import bunker from "@/assets/site/m-bunker.jpg.asset.json";
import bonded from "@/assets/site/m-bonded.jpg.asset.json";

export const Route = createFileRoute("/maritime")({
  head: () => ({
    meta: [
      { title: "Maritime Services — King Shipping Trading" },
      {
        name: "description",
        content:
          "Ship chandelling, port stevedores, ship agency and husbandry, underwater services, bunkering, ship management, security and bonded terminal support from King Shipping Trading.",
      },
      { property: "og:title", content: "Comprehensive Maritime Solutions for Global Vessel Operations" },
      {
        property: "og:description",
        content:
          "A full suite of maritime services supporting seamless vessel operations across international waters, in port and offshore, 24/7.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/maritime" }],
  }),
  component: MaritimePage,
});

const SERVICES = [
  {
    title: "Ship Chandelling",
    blurb: "Supplying vessels with quality provisions, equipment, and technical stores at all ports.",
    image: chandelling.url,
  },
  {
    title: "Port Stevedores",
    blurb: "Professional loading and unloading of cargo with speed, safety, and precision.",
    image: stevedores.url,
  },
  {
    title: "Ship Agency / Husbandry Services",
    blurb:
      "Full vessel support during port calls, including coordination with authorities and crew services.",
    image: husbandry.url,
  },
  {
    title: "Under Water Services",
    blurb: "Expert underwater inspection, repair, and maintenance by certified divers.",
    image: underwater.url,
  },
  {
    title: "Bunker / Fresh Water Supply",
    blurb: "Timely delivery of marine fuel and potable water to vessels at berth or offshore.",
    image: bunker.url,
  },
  {
    title: "Ship Management",
    blurb: "Comprehensive technical and crew management for efficient vessel operations.",
    image: shipmgmt.url,
  },
  {
    title: "Bonded Terminal",
    blurb: "Secure bonded storage and handling solutions for vessels and cargo in transit.",
    image: bonded.url,
  },
] as const;

const TEXT_SERVICES = [
  ["Sludge-Slop Removal", "Safe and compliant disposal of marine waste, sludge, and oily water."],
  [
    "Armed Men Onboard",
    "Provision of certified armed security personnel to ensure vessel protection in high-risk zones.",
  ],
  ["Mooring Ropes", "Reliable supply of high-strength mooring ropes and deck equipment."],
  [
    "Admiralty Charts Publication",
    "Accurate nautical charts and official publications to support safe navigation.",
  ],
  ["Security Boat Services", "Escort and patrol services for vessel protection and maritime safety."],
  [
    "Ship Spare Parts Supply & Repairs",
    "Sourcing and installation of quality spare parts with skilled repair support.",
  ],
] as const;

function MaritimePage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img
            src={stevedores.url}
            alt="Containers stacked at a port terminal with a vessel alongside"
            className="absolute inset-0 h-full w-full object-cover opacity-30"
            width={1600}
            height={560}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground via-foreground/85 to-foreground/40" />
          <div className="relative mx-auto max-w-[1400px] px-4 pb-16 pt-20 md:px-6 md:pb-24 md:pt-28 lg:px-10">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary-foreground/70">
              Trusted Experts in Global Vessel Operations
            </p>
            <h1 className="mt-6 max-w-4xl font-display text-[2.4rem] uppercase leading-[0.98] sm:text-6xl md:text-[4.2rem]">
              Comprehensive maritime solutions for global vessel operations
            </h1>
            <p className="mt-8 max-w-3xl text-base leading-relaxed text-background/75 md:text-lg">
              At King Shipping Trading, we deliver a full suite of maritime services designed to
              support seamless vessel operations across international waters. With decades of
              industry expertise and a global network, we provide reliable and efficient support
              from ship chandelling and port agency to underwater repairs, security, and ship
              management. Whether your vessel is in port or offshore, our skilled teams are ready to
              serve 24/7 with precision, professionalism, and strict adherence to international
              standards. We are your trusted partner at sea — ensuring smooth voyages, safe
              operations, and complete maritime support every step of the way.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-[1400px] px-4 py-16 md:px-6 md:py-24 lg:px-10">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary">
            Maritime services
          </p>
          <div className="mt-10 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service) => (
              <article key={service.title} className="group bg-card">
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    loading="lazy"
                    width={640}
                    height={400}
                  />
                </div>
                <div className="p-6 md:p-8">
                  <h2 className="font-display text-lg uppercase leading-tight">{service.title}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{service.blurb}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-px grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
            {TEXT_SERVICES.map(([title, blurb]) => (
              <article key={title} className="bg-secondary p-6 md:p-8">
                <h2 className="font-display text-lg uppercase leading-tight">{title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{blurb}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-primary text-primary-foreground">
          <div className="mx-auto flex max-w-[1400px] flex-col gap-8 px-4 py-14 md:flex-row md:items-center md:justify-between md:px-6 md:py-20 lg:px-10">
            <h2 className="max-w-2xl font-display text-3xl uppercase leading-[1.05] sm:text-4xl">
              Request a quote for your next port call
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
