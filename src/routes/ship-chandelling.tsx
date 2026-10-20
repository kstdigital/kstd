import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, Phone } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";

const shipChandellingImage =
  "/__l5e/assets-v1/ecf3a0f4-fffb-485f-9250-934c896d5e58/ship-chandelling.jpg";

export const Route = createFileRoute("/ship-chandelling")({
  head: () => ({
    meta: [
      { title: "Ship Chandelling Services — King Shipping Trading" },
      {
        name: "description",
        content:
          "Ship chandelling services for vessels in West Africa, including provisions, technical supplies, safety equipment, fuel, lubricants and general stores.",
      },
      { property: "og:title", content: "Ship Chandelling Services — King Shipping Trading" },
      {
        property: "og:description",
        content:
          "Essential provisions, technical supplies, safety equipment, fuel, lubricants and general stores for vessels in West Africa.",
      },
      { property: "og:url", content: "https://kingshippingtradings.com/ship-chandelling" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/ship-chandelling" }],
  }),
  component: ShipChandellingPage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const eyebrow = "text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary";

const IMPORTANCE = [
  {
    title: "Comprehensive Provisioning",
    body: "Ship chandlers provide food, beverages, and other consumables needed for the crew’s sustenance during long voyages. This includes fresh produce, frozen goods, canned foods, and beverages.",
  },
  {
    title: "Technical Supplies",
    body: "They supply essential technical equipment and spare parts necessary for the maintenance and repair of the ship’s machinery. This includes engine parts, electrical components, and navigation equipment.",
  },
  {
    title: "Safety Equipment",
    body: "Ensuring the safety of the crew and vessel is paramount. Ship chandlers provide life-saving equipment such as life jackets, fire extinguishers, and medical supplies.",
  },
  {
    title: "Fuel and Lubricants",
    body: "Ships require a steady supply of fuel and lubricants to operate efficiently. Chandlers coordinate the delivery of these vital resources to the vessel.",
  },
  {
    title: "General Supplies",
    body: "This category includes everything from cleaning supplies to stationery, ensuring that the ship’s daily operations run smoothly.",
  },
] as const;

const REASONS = [
  {
    title: "Extensive Coverage",
    body: "King Shipping Trading Limited operates in 11 West African countries, providing a wide-reaching network of services. This extensive coverage ensures that no matter where your vessel docks within this region, you can rely on consistent and high-quality service.",
  },
  {
    title: "Expertise and Experience",
    body: "With years of experience in the maritime industry, King Shipping Trading Limited has developed a deep understanding of the unique needs and challenges faced by vessels operating in West African waters. Their expertise translates into efficient and effective solutions tailored to each client’s specific requirements.",
  },
  {
    title: "Quality Assurance",
    body: "King Shipping Trading Limited is committed to delivering top-notch products and services. They source their supplies from reputable manufacturers and maintain strict quality control standards to ensure that everything they provide meets or exceeds industry standards.",
  },
  {
    title: "24/7 Service Availability",
    body: "The maritime industry operates around the clock, and so does King Shipping Trading Limited. Their team is available 24/7 to respond to any urgent needs or last-minute requests, ensuring that your vessel is never left without essential supplies.",
  },
  {
    title: "Customer-Centric Approach",
    body: "Customer satisfaction is at the heart of King Shipping Trading Limited’s operations. They work closely with their clients to understand their specific needs and preferences, offering personalized services that enhance the overall experience.",
  },
  {
    title: "Competitive Pricing",
    body: "Despite offering high-quality services and products, King Shipping Trading Limited remains competitively priced. They strive to provide value for money, ensuring that their clients receive the best possible service without breaking the bank.",
  },
] as const;

function ShipChandellingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img
            src={shipChandellingImage}
            alt="Fresh vegetables, provisions and meat prepared for vessel supply"
            className="absolute inset-0 h-full w-full object-cover opacity-55"
            width={1920}
            height={687}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/78 to-foreground/35" />
          <div className={`${shell} relative pb-14 pt-16 sm:pb-18 sm:pt-20 md:pb-24 md:pt-28 lg:pt-32`}>
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-background/65">
              Maritime services
            </p>
            <h1 className="mt-5 max-w-4xl break-words font-display text-[2.2rem] uppercase leading-none sm:mt-7 sm:text-5xl md:text-[4.4rem] lg:text-[5rem]">
              Ship Chandelling
            </h1>
            <p className="mt-6 max-w-2xl text-[0.98rem] leading-relaxed text-background/82 sm:mt-8 md:text-lg">
              Ship chandelling is a crucial service in the maritime industry, providing essential
              supplies and provisions to ships while they are docked at ports.
            </p>
          </div>
          <div className="relative border-t border-background/15 bg-foreground">
            <div className={shell}>
              <dl className="grid grid-cols-2 gap-px bg-background/15 lg:grid-cols-4">
                {[
                  ["Coverage", "11 West African countries"],
                  ["Availability", "24/7 service"],
                  ["Supply groups", "05 categories"],
                  ["Focus", "Vessel readiness"],
                ].map(([label, value]) => (
                  <div key={label} className="min-w-0 bg-foreground/95 px-4 py-5 sm:px-6 sm:py-7">
                    <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-background/55 sm:text-[0.68rem] sm:tracking-[0.2em]">
                      {label}
                    </dt>
                    <dd className="mt-2 break-words font-display text-base uppercase leading-tight sm:text-xl">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-24 lg:py-28`}>
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <p className={eyebrow}>Essential vessel supply</p>
              <h2 className="mt-5 break-words font-display text-[1.7rem] uppercase leading-[1.08] sm:mt-6 sm:text-4xl md:text-[2.9rem]">
                Keeping vessels stocked for safe, efficient voyages
              </h2>
            </div>
            <div className="space-y-5 text-[0.98rem] leading-relaxed text-muted-foreground lg:col-span-5">
              <p>
                This service ensures that vessels are adequately stocked with food, fuel, spare
                parts, and other necessities, allowing them to continue their voyages efficiently
                and safely.
              </p>
              <p>
                The term “chandler” dates back to the 18th century when it primarily referred to
                candle makers, but in the maritime context, it has evolved to encompass a wide range
                of services and supplies for ships.
              </p>
            </div>
          </div>
        </section>

        <section className="border-t border-border bg-secondary/40">
          <div className={`${shell} py-12 sm:py-16 md:py-24`}>
            <p className={eyebrow}>Importance of Ship Chandelling</p>
            <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <h2 className="break-words font-display text-[1.7rem] uppercase leading-[1.08] sm:text-4xl">
                  Operational readiness, supplied at port
                </h2>
                <p className="mt-6 max-w-xl text-[0.98rem] leading-relaxed text-muted-foreground">
                  The role of a ship chandler is pivotal in maintaining the operational readiness of
                  a vessel. These services contribute to the smooth functioning of the maritime
                  supply chain by offering:
                </p>
              </div>
              <ol className="grid gap-px bg-border sm:grid-cols-2 lg:col-span-7">
                {IMPORTANCE.map((item, index) => (
                  <li key={item.title} className="min-w-0 bg-background p-5 sm:p-7">
                    <span className="font-display text-xs uppercase tracking-[0.2em] text-primary">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-4 break-words font-display text-lg uppercase leading-tight">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-24`}>
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className={eyebrow}>Why choose King Shipping Trading Limited?</p>
              <h2 className="mt-6 break-words font-display text-[1.7rem] uppercase leading-[1.08] sm:text-4xl">
                Ship chandelling across West Africa
              </h2>
              <p className="mt-6 max-w-xl text-[0.98rem] leading-relaxed text-muted-foreground">
                King Shipping Trading Limited stands out in the competitive field of ship
                chandelling, particularly in the West African region. Here are compelling reasons
                why you should choose King Shipping Trading Limited for your ship chandelling needs:
              </p>
            </div>
            <ol className="space-y-px bg-border lg:col-span-7">
              {REASONS.map((item, index) => (
                <li key={item.title} className="flex min-w-0 gap-4 bg-background p-5 sm:gap-6 sm:p-7">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-primary text-primary-foreground">
                    <Check className="h-4 w-4" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-primary">
                      {String(index + 1).padStart(2, "0")}
                    </p>
                    <h3 className="mt-1 break-words font-display text-lg uppercase leading-tight">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="border-t border-border bg-foreground text-background">
          <div className={`${shell} grid gap-10 py-12 sm:py-16 lg:grid-cols-12 lg:items-start lg:gap-16 lg:py-20`}>
            <div className="lg:col-span-8">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary">
                Ready for the next voyage
              </p>
              <p className="mt-6 max-w-3xl text-[0.98rem] leading-relaxed text-background/72">
                Ship chandelling is an indispensable service that keeps the maritime industry
                running smoothly. Choosing the right chandler can significantly impact the
                efficiency and safety of your vessel’s operations. King Shipping Trading Limited,
                with its extensive coverage, expertise, commitment to quality, round-the-clock
                service, customer-centric approach, and competitive pricing, emerges as the premier
                choice for ship chandelling services in West Africa. Trust King Shipping Trading
                Limited to keep your vessel well-supplied and ready for its next voyage.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
              <Link
                to="/request"
                className="inline-flex min-h-12 items-center justify-center gap-3 bg-primary px-6 py-4 text-center text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Request chandelling <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <a
                href="tel:+2349161251826"
                className="inline-flex min-h-12 items-center justify-center gap-3 border border-background/40 px-6 py-4 text-center text-[0.72rem] font-semibold uppercase tracking-[0.12em] transition-colors hover:bg-background hover:text-foreground"
              >
                <Phone className="h-4 w-4" aria-hidden /> +234 916 125 1826
              </a>
            </div>
          </div>
        </section>
      </main>
      <OilGasEnquiryForm service="Ship Chandelling" />
      <SiteFooter />
    </div>
  );
}