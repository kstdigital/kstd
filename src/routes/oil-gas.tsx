import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Phone } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import oil from "@/assets/site/oil.jpg.asset.json";
import bunker from "@/assets/site/m-bunker.jpg.asset.json";
import underwater from "@/assets/site/m-underwater.jpg.asset.json";
import stevedores from "@/assets/site/m-stevedores.jpg.asset.json";

export const Route = createFileRoute("/oil-gas")({
  head: () => ({
    meta: [
      { title: "Oil & Gas Services — King Shipping Trading" },
      {
        name: "description",
        content:
          "Bunker and fresh water supply, marine waste removal, underwater services and offshore logistics support for energy operations at berth or at sea — from King Shipping Trading, Lagos.",
      },
      { property: "og:title", content: "Oil & Gas — Energy Logistics Support at Berth or at Sea" },
      {
        property: "og:description",
        content:
          "Bunker and fresh water supply, marine waste removal and offshore logistics support for energy operations at berth or at sea.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/oil-gas" }],
  }),
  component: OilGasPage,
});

const SERVICES = [
  {
    title: "Bunker / Fresh Water Supply",
    blurb: "Timely delivery of marine fuel and potable water to vessels at berth or offshore.",
    image: bunker.url,
  },
  {
    title: "Sludge-Slop Removal",
    blurb: "Safe and compliant disposal of marine waste, sludge, and oily water.",
    image: stevedores.url,
  },
  {
    title: "Under Water Services",
    blurb: "Expert underwater inspection, repair, and maintenance by certified divers.",
    image: underwater.url,
  },
] as const;

const TEXT_SERVICES = [
  [
    "Offshore Logistics Support",
    "Offshore logistics support for energy operations at berth or at sea.",
  ],
  [
    "Armed Men Onboard",
    "Provision of certified armed security personnel to ensure vessel protection in high-risk zones.",
  ],
  ["Security Boat Services", "Escort and patrol services for vessel protection and maritime safety."],
] as const;

function OilGasPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img
            src={oil.url}
            alt="Offshore energy operations supported by King Shipping Trading"
            className="absolute inset-0 h-full w-full object-cover opacity-30"
            width={1600}
            height={560}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground via-foreground/85 to-foreground/40" />
          <div className="relative mx-auto max-w-[1400px] px-4 pb-16 pt-20 md:px-6 md:pb-24 md:pt-28 lg:px-10">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary-foreground/70">
              Offshore energy · Marine support
            </p>
            <h1 className="mt-6 max-w-4xl font-display text-[2.4rem] uppercase leading-[0.98] sm:text-6xl md:text-[4.2rem]">
              Energy logistics support at berth or at sea
            </h1>
            <p className="mt-8 max-w-3xl text-base leading-relaxed text-background/75 md:text-lg">
              King Shipping Trading is a globally integrated maritime, logistics, oil &amp; gas, and
              construction service provider, headquartered in Lagos, Nigeria. For energy operations we
              deliver bunker and fresh water supply, marine waste removal and offshore logistics
              support — keeping vessels and installations running safely, on schedule, at berth or at
              sea.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-[1400px] px-4 py-16 md:px-6 md:py-24 lg:px-10">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary">
            Oil &amp; gas services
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
              Request a quote for your next energy operation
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
