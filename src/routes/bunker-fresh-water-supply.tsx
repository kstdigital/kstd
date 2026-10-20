import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Phone } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import bunkerImage from "@/assets/site/bunker-fresh-water.jpg";

export const Route = createFileRoute("/bunker-fresh-water-supply")({
  head: () => ({
    meta: [
      { title: "Bunker & Fresh Water Supply — King Shipping Trading" },
      {
        name: "description",
        content:
          "Reliable bunker fuel and fresh water supply services across 11 West African countries — timely delivery of marine fuels and potable water for vessels.",
      },
      { property: "og:title", content: "Bunker & Fresh Water Supply — King Shipping Trading" },
      {
        property: "og:description",
        content:
          "Efficient and timely supply of bunker fuel and fresh water for the smooth operation of vessels across West Africa.",
      },
      { property: "og:url", content: "https://kingshippingtradings.com/bunker-fresh-water-supply" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/bunker-fresh-water-supply" }],
  }),
  component: BunkerFreshWaterPage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const eyebrow = "text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary";

const SUPPLY_TYPES = [
  [
    "Bunker Supply",
    "Bunker fuel is the fuel used by ships for propulsion. It is often heavy fuel oil, but with the shift toward environmental compliance, many vessels now use cleaner alternatives such as marine gas oil (MGO) or very low sulfur fuel oil (VLSFO). A steady and dependable supply of bunker fuel is crucial to avoid costly delays and maintain optimal ship performance.",
  ],
  [
    "Fresh Water Supply",
    "Fresh water is essential for drinking, sanitation, and daily operations on board vessels. Adequate provision of fresh water is crucial not only for crew welfare but also for compliance with international maritime health standards. Ships often require fresh water in bulk, and its timely supply is critical, especially when operating far from ports with modern facilities.",
  ],
] as const;

const WHY_CHOOSE = [
  [
    "Regional Expertise and Presence",
    "King Shipping Trading Maritime Services Limited is strategically positioned to serve the maritime industry across 11 West African nations, including Nigeria, Ghana, Ivory Coast, Togo, and Benin. With a deep understanding of the regional waters and port facilities, the company ensures timely and efficient deliveries, reducing delays and unnecessary port stays. Their local expertise allows them to navigate regulations, customs procedures, and the unique challenges posed by each port.",
  ],
  [
    "Reliability and Timeliness",
    "Shipping operations are highly sensitive to delays. A lack of bunker fuel or fresh water can result in unexpected downtime, potentially costing thousands of dollars per hour. King Shipping Trading Limited prides itself on its commitment to prompt and reliable service. Their supply chain is streamlined to ensure that vessels receive high-quality fuel and water supplies on time, wherever they are within their operational region.",
  ],
  [
    "Comprehensive Service Portfolio",
    "King Shipping Trading Maritime Services Limited offers a broad range of services tailored to meet the varying needs of vessels. Whether it’s supplying low-sulfur marine fuels to meet environmental regulations or providing potable water for crew consumption, the company ensures that all maritime supply needs are covered. The ability to provide a full suite of logistics and procurement services makes them a one-stop solution for shipping operators in West Africa.",
  ],
  [
    "Competitive Pricing",
    "In the global shipping industry, operational costs are a major concern. King Shipping Trading Limited provides competitive pricing without compromising on quality. Their deep connections with suppliers and regional logistics experts allow them to negotiate the best possible rates, helping ship operators to minimize costs while maintaining efficiency.",
  ],
  [
    "Focus on Quality and Compliance",
    "The maritime industry is governed by strict regulations, especially regarding environmental standards for bunker fuels and sanitation for water supplies. King Shipping Trading Limited ensures that all the products they supply meet international standards. They provide marine fuels that comply with the International Maritime Organization’s (IMO) sulfur cap regulations, while their fresh water supplies are subjected to rigorous quality checks to ensure safety and hygiene.",
  ],
  [
    "Customer-Centric Approach",
    "With a focus on long-term partnerships, King Shipping Trading Limited takes pride in offering personalized services that cater to the unique needs of each client. Their customer support team is available around the clock, ensuring that all queries are addressed promptly, and services are customized to match the specific requirements of different vessels and operations.",
  ],
] as const;

function BunkerFreshWaterPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img
            src={bunkerImage}
            alt="Bunker fuel and fresh water being supplied to a vessel"
            className="absolute inset-0 h-full w-full object-cover opacity-60"
            width={1920}
            height={687}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/76 to-foreground/28" />
          <div className={`${shell} relative pb-14 pt-16 sm:pb-18 sm:pt-20 md:pb-24 md:pt-28 lg:pt-32`}>
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-background/65">
              Maritime services
            </p>
            <h1 className="mt-5 max-w-5xl break-words font-display text-[2.15rem] uppercase leading-none sm:mt-7 sm:text-5xl md:text-[4.2rem] lg:text-[4.8rem]">
              Bunker-Fresh Water Supply
            </h1>
            <p className="mt-6 max-w-3xl text-[0.98rem] leading-relaxed text-background/82 sm:mt-8 md:text-lg">
              Timely delivery of marine fuel and potable water to vessels at berth or offshore.
            </p>
          </div>
        </section>

        <section className={`${shell} grid gap-10 py-14 md:py-20 lg:grid-cols-[1fr_1.4fr] lg:gap-16`}>
          <div>
            <p className={eyebrow}>Essential vessel supply</p>
            <h2 className="mt-4 font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl">
              A leading provider across 11 West African countries
            </h2>
          </div>
          <div className="space-y-5 text-[0.98rem] leading-relaxed text-muted-foreground md:text-[1.05rem]">
            <p>
              In the maritime industry, the efficient and timely supply of bunker fuel and fresh water is essential for the smooth operation of vessels at sea. These services support the operational needs of ships, ensuring their seamless transit across long distances while maintaining the safety and comfort of crew members. King Shipping Trading Maritime Services Limited is a leading provider of bunker and fresh water supply services across 11 West African countries, standing out as a reliable partner for shipowners and operators in the region.
            </p>
          </div>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} grid gap-px bg-border py-px md:grid-cols-2`}>
            {SUPPLY_TYPES.map(([title, body]) => (
              <article key={title} className="bg-background p-6 sm:p-8 md:p-10">
                <p className={eyebrow}>{title}</p>
                <h2 className="mt-4 font-display text-xl uppercase leading-tight sm:text-2xl">{title}</h2>
                <p className="mt-5 text-[0.97rem] leading-relaxed text-muted-foreground">{body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={`${shell} py-14 md:py-20`}>
          <p className={eyebrow}>Why choose King Shipping Tradings Limited?</p>
          <div className="mt-10 space-y-px">
            {WHY_CHOOSE.map(([title, body], index) => (
              <article
                key={title}
                className="grid gap-3 border-t border-border py-7 sm:gap-6 md:grid-cols-[auto_1fr_2fr] md:gap-10"
              >
                <span className="font-display text-sm uppercase tracking-[0.2em] text-primary">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="break-words font-display text-lg uppercase leading-tight sm:text-xl">
                  {title}
                </h3>
                <p className="text-[0.95rem] leading-relaxed text-muted-foreground">{body}</p>
              </article>
            ))}
          </div>
          <div className="mt-12 max-w-3xl space-y-5 text-[0.98rem] leading-relaxed text-muted-foreground">
            <p>
              Choosing a reliable partner for bunker and fresh water supply is essential for smooth maritime operations, especially in the dynamic and often challenging waters of West Africa. King Shipping Trading Maritime Services Limited, with its extensive regional presence, commitment to reliability, and customer-focused approach, stands out as the ideal choice for shipowners and operators seeking efficiency, quality, and competitive pricing.
            </p>
            <p>
              By partnering with King Shipping Trading Limited, you are choosing a company that prioritizes your operational needs, ensuring that your vessels remain fueled, supplied, and compliant while sailing the busy maritime routes of West Africa.
            </p>
          </div>
        </section>

        <section className="border-t border-border">
          <div className={`${shell} flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center md:py-20`}>
            <h2 className="font-display text-2xl uppercase leading-tight sm:text-3xl">Contact us today</h2>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/request"
                className="inline-flex items-center gap-2 bg-primary px-5 py-3.5 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-primary-foreground hover:bg-primary/90"
              >
                Request a service <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <a
                href="tel:+2349161251826"
                className="inline-flex items-center gap-2 border border-foreground/20 px-5 py-3.5 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-foreground hover:border-primary hover:text-primary"
              >
                <Phone className="h-4 w-4" aria-hidden /> +234 916 125 1826
              </a>
            </div>
          </div>
        </section>
      </main>
      <OilGasEnquiryForm service="Bunker & Fresh Water Supply" />
      <SiteFooter />
    </div>
  );
}
