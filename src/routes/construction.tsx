import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Phone } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import road from "@/assets/site/c-road.jpg.asset.json";
import warehouse from "@/assets/site/l-warehouse.jpg.asset.json";
import freight from "@/assets/site/l-freight.jpg.asset.json";
import about4 from "@/assets/site/about4.jpg.asset.json";

export const Route = createFileRoute("/construction")({
  head: () => ({
    meta: [
      { title: "Construction Services — King Shipping Trading" },
      {
        name: "description",
        content:
          "Road and bridge construction, culvert installation, school and hospital projects, residential housing, real estate development and public infrastructure maintenance.",
      },
      { property: "og:title", content: "Building Strong Foundations for Lasting Impact" },
      {
        property: "og:description",
        content:
          "High quality construction solutions across residential, commercial and public infrastructure sectors.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/construction" }],
  }),
  component: ConstructionPage,
});

const FEATURED = [
  {
    title: "Road Construction",
    blurb: "Durable and expertly engineered roadways for urban and rural infrastructure.",
    image: road.url,
  },
  {
    title: "Culvert Installation",
    blurb: "Professional culvert construction for effective water drainage and flood control.",
    image: warehouse.url,
  },
  {
    title: "School Maintenance & Renovation",
    blurb: "Restoring and upgrading educational facilities to create safer learning environments.",
    image: freight.url,
  },
] as const;

const SERVICES = [
  ["Bridge Construction", "Safe, long lasting bridges designed to connect communities and boost mobility."],
  [
    "Hospital Construction & Rehabilitation",
    "Building and renovating healthcare centers with functionality and care in mind.",
  ],
  [
    "Residential Housing Projects",
    "Quality-driven housing development for individuals, communities, and government contracts.",
  ],
  [
    "Real Estate Development",
    "End to end project execution — from land development to property construction and sales.",
  ],
  [
    "Public Infrastructure Maintenance",
    "Ongoing repair and maintenance of roads, buildings, and public utilities.",
  ],
  ["Facility Upgrades & Expansion", "Expanding and modernizing existing structures to meet evolving needs."],
] as const;

function ConstructionPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img
            src={about4.url}
            alt="Heavy transport and infrastructure work"
            className="absolute inset-0 h-full w-full object-cover opacity-30"
            width={1600}
            height={560}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground via-foreground/85 to-foreground/40" />
          <div className="relative mx-auto max-w-[1400px] px-4 pb-16 pt-20 md:px-6 md:pb-24 md:pt-28 lg:px-10">
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary-foreground/70">
              Quality Construction. Reliable Delivery.
            </p>
            <h1 className="mt-6 max-w-3xl font-display text-[2.4rem] uppercase leading-[0.98] sm:text-6xl md:text-[4.2rem]">
              Building strong foundations for lasting impact
            </h1>
            <div className="mt-8 grid max-w-4xl gap-5 text-base leading-relaxed text-background/75 md:text-lg">
              <p>
                At King Shipping Trading, we deliver high quality construction solutions across
                residential, commercial, and public infrastructure sectors. From road and bridge
                construction to culverts, hospitals, schools, and housing projects, we handle each
                project with precision, safety, and efficiency.
              </p>
              <p>
                Our team of experienced engineers, project managers, and craftsmen ensures every
                phase — planning, design, execution, and maintenance — is done to the highest
                standards. We also offer interior decoration and real estate development, bringing
                beauty and functionality into every space we build.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1400px] px-4 py-16 md:px-6 md:py-24 lg:px-10">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary">
            Construction services
          </p>
          <div className="mt-10 grid gap-px bg-border md:grid-cols-3">
            {FEATURED.map((item) => (
              <article key={item.title} className="group bg-card">
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    loading="lazy"
                    width={640}
                    height={400}
                  />
                </div>
                <div className="p-6 md:p-8">
                  <h2 className="font-display text-lg uppercase leading-tight">{item.title}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.blurb}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-px grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map(([title, blurb]) => (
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
              Tell us about your project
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
