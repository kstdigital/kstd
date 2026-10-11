import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Phone } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";

const ROUTE_LINKS = [
  "/bonded-terminal",
  "/ship-chandelling",
  "/port-stevedores",
  "/ship-agency-husbandry",
  "/underwater-services",
  "/sludge-slop-removal",
  "/bunker-fresh-water-supply",
  "/ship-management",
  "/armed-men-onboard",
  "/mooring-ropes-supply",
  "/admiralty-charts-publication",
  "/security-boat-services",
  "/ship-spare-parts-supply-repairs",
] as const;

type ServiceRouteLink = (typeof ROUTE_LINKS)[number];

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const eyebrow = "text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary";

export type FeaturedService = {
  title: string;
  blurb: string;
  image?: string;
  alt?: string;
  to?: ServiceRouteLink;
};

export type ServicePageProps = {
  eyebrow: string;
  title: ReactNode;
  lede: string;
  heroImage: string;
  heroAlt: string;
  facts: readonly (readonly [string, string])[];
  statement: string;
  statementBody: readonly string[];
  statementImage: string;
  statementAlt: string;
  capabilitiesLabel: string;
  featured: readonly FeaturedService[];
  services: readonly (
    | readonly [string, string]
    | readonly [string, string, string]
    | readonly [string, string, string, ServiceRouteLink]
  )[];
  ctaHeading: string;
  related: readonly { to: string; label: string }[];
};

export function ServicePageLayout({
  eyebrow: eyebrowText,
  title,
  lede,
  heroImage,
  heroAlt,
  facts,
  statement,
  statementBody,
  statementImage,
  statementAlt,
  capabilitiesLabel,
  featured,
  services,
  ctaHeading,
  related,
}: ServicePageProps) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-foreground text-background">
          <img
            src={heroImage}
            alt={heroAlt}
            className="absolute inset-0 h-full w-full object-cover opacity-45"
            width={1600}
            height={760}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-foreground/92 via-foreground/70 to-foreground/30" />
          <div className={`${shell} relative pb-10 pt-12 sm:pb-14 sm:pt-16 md:pb-20 md:pt-28 lg:pt-32`}>
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-background/60">
              {eyebrowText}
            </p>
            <h1 className="mt-5 max-w-4xl break-words font-display text-[2.15rem] uppercase leading-[1] sm:mt-7 sm:text-5xl md:text-[4.4rem] md:leading-[0.96] lg:text-[5rem]">
              {title}
            </h1>
            <p className="mt-6 max-w-2xl text-[0.95rem] leading-relaxed text-background/80 sm:mt-8 sm:text-base md:text-lg">
              {lede}
            </p>
          </div>
          <div className="relative border-t border-background/15 bg-foreground">
            <div className={shell}>
              <dl className="grid grid-cols-2 gap-px bg-background/15 lg:grid-cols-4">
                {facts.map(([label, value]) => (
                  <div key={label} className="min-w-0 bg-foreground/95 px-4 py-5 sm:px-6 sm:py-7">
                    <dt className="break-words text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-background/55 sm:text-[0.68rem] sm:tracking-[0.2em]">
                      {label}
                    </dt>
                    <dd className="mt-2 break-words font-display text-base uppercase leading-tight sm:text-xl">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* Editorial statement */}
        <section className={`${shell} py-12 sm:py-16 md:py-24 lg:py-28`}>
          <div className="grid gap-9 sm:gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="min-w-0 lg:col-span-7">
              <p className={eyebrow}>What we do</p>
              <h2 className="mt-5 break-words font-display text-[1.65rem] uppercase leading-[1.08] sm:mt-6 sm:text-4xl md:text-[2.9rem]">
                {statement}
              </h2>
              <div className="mt-8 max-w-2xl space-y-5 text-[0.98rem] leading-relaxed text-muted-foreground md:text-base">
                {statementBody.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                ))}
              </div>
            </div>
            <div className="min-w-0 lg:col-span-5">
              <img
                src={statementImage}
                alt={statementAlt}
                className="aspect-[16/11] w-full object-cover sm:aspect-[4/3] lg:aspect-[4/5]"
                loading="lazy"
                width={720}
                height={900}
              />
            </div>
          </div>
        </section>

        {/* Featured capabilities — alternating editorial rows */}
        <section className="border-t border-border bg-secondary/40">
          <div className={`${shell} py-12 sm:py-16 md:py-24`}>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 sm:gap-6">
              <p className={eyebrow}>{capabilitiesLabel}</p>
              <p className="shrink-0 whitespace-nowrap font-display text-xs uppercase tracking-[0.12em] text-muted-foreground sm:text-sm sm:tracking-[0.18em]">
                {String(featured.length + services.length).padStart(2, "0")} capabilities
              </p>
            </div>

            <div className="mt-9 space-y-px sm:mt-12 md:mt-16">
              {featured.map((service, index) => (
                <article
                  key={service.title}
                    className="group grid min-w-0 items-stretch gap-0 border-t border-border bg-background md:grid-cols-12"
                >
                  {service.image ? (
                    <div
                      className={`overflow-hidden md:col-span-6 lg:col-span-5 ${
                        index % 2 === 1 ? "md:order-2" : ""
                      }`}
                    >
                      <img
                        src={service.image}
                        alt={service.alt ?? service.title}
                        className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] md:aspect-auto md:h-full md:min-h-[280px]"
                        loading="lazy"
                        width={800}
                        height={560}
                      />
                    </div>
                  ) : null}
                  <div
                    className={`min-w-0 flex flex-col justify-center gap-4 p-5 sm:p-6 md:p-10 lg:p-14 ${
                      service.image ? "md:col-span-6 lg:col-span-7" : "md:col-span-12"
                    }`}
                  >
                    <span className="font-display text-sm uppercase tracking-[0.2em] text-primary">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="break-words font-display text-[1.4rem] uppercase leading-[1.08] sm:text-2xl md:text-[2rem]">
                      {service.title}
                    </h3>
                    <p className="max-w-xl text-[0.98rem] leading-relaxed text-muted-foreground">
                      {service.blurb}
                    </p>
                    {service.to ? (
                      <Link
                        to={service.to}
                        className="mt-2 inline-flex w-fit items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-primary transition-colors hover:text-foreground"
                      >
                        View service <ArrowRight className="h-4 w-4" aria-hidden />
                      </Link>
                    ) : null}
                  </div>
                </article>
              ))}

            </div>

            <div className="mt-px grid gap-px border-t border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
              {services.map((entry, index) => {
                const [title, blurb, image, to] = entry;
                return (
                  <article key={title} className="flex min-w-0 flex-col bg-background">
                    {image ? (
                      <div className="overflow-hidden">
                        <img
                          src={image}
                          alt={title}
                          className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.03] sm:aspect-[16/10] lg:aspect-auto lg:h-48"
                          loading="lazy"
                          width={640}
                          height={400}
                        />
                      </div>
                    ) : null}
                    <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6 md:p-8">
                      <span className="font-display text-xs uppercase tracking-[0.2em] text-primary">
                        {String(featured.length + index + 1).padStart(2, "0")}
                      </span>
                      <h3 className="mt-4 break-words font-display text-lg uppercase leading-tight">{title}</h3>
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{blurb}</p>
                      {to ? (
                        <Link
                          to={to}
                          className="mt-auto inline-flex w-fit items-center gap-2 pt-4 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-primary transition-colors hover:text-foreground"
                        >
                          View service <ArrowRight className="h-4 w-4" aria-hidden />
                        </Link>
                      ) : null}
                    </div>
                  </article>
                );
              })}

            </div>
          </div>
        </section>

        {/* Related divisions */}
        <section className={`${shell} py-12 sm:py-14 md:py-20`}>
          <p className={eyebrow}>Other divisions</p>
          <div className="mt-8 grid gap-px bg-border sm:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="group flex items-center justify-between gap-4 bg-background px-6 py-7 transition-colors hover:bg-secondary"
              >
                <span className="font-display text-lg uppercase leading-tight">{item.label}</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-1"
                  aria-hidden
                />
              </Link>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="bg-primary text-primary-foreground">
          <div
            className={`${shell} flex flex-col gap-7 py-12 sm:py-14 md:flex-row md:items-center md:justify-between md:gap-8 md:py-20`}
          >
            <h2 className="max-w-2xl break-words font-display text-[1.7rem] uppercase leading-[1.08] sm:text-4xl">
              {ctaHeading}
            </h2>
            <div className="grid w-full gap-3 sm:w-auto sm:grid-cols-2 sm:gap-4 md:shrink-0">
              <Link
                to="/request"
                className="inline-flex min-h-12 items-center justify-center gap-3 bg-primary-foreground px-5 py-4 text-center text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-primary sm:px-6 sm:text-[0.72rem] sm:tracking-[0.16em]"
              >
                Request a service <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <a
                href="tel:+2349161251826"
                className="inline-flex min-h-12 items-center justify-center gap-3 border border-primary-foreground/60 px-5 py-4 text-center text-[0.7rem] font-semibold uppercase tracking-[0.1em] transition-colors hover:bg-primary-foreground hover:text-primary sm:px-6 sm:text-[0.72rem] sm:tracking-[0.16em]"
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
