import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Phone } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import sludgeImage from "@/assets/site/sludge-slop-removal.jpg";

export const Route = createFileRoute("/sludge-slop-removal")({
  head: () => ({
    meta: [
      { title: "Sludge/Slop Removal — King Shipping Trading" },
      {
        name: "description",
        content:
          "Specialized sludge and slop removal services for shipowners and operators — reliable, compliant marine waste management across West Africa.",
      },
      { property: "og:title", content: "Sludge/Slop Removal — King Shipping Trading" },
      {
        property: "og:description",
        content:
          "Specialized sludge and slop removal services, ensuring environmental compliance and operational efficiency for vessels in West Africa.",
      },
      { property: "og:url", content: "https://kingshippingtradings.com/sludge-slop-removal" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/sludge-slop-removal" }],
  }),
  component: SludgeSlopRemovalPage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const eyebrow = "text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary";

const GAS_TYPES = [
  [
    "Industrial Gases",
    "Gases like oxygen, nitrogen, and acetylene are used for various welding, cutting, and repair tasks onboard ships and offshore platforms. They are vital for maintenance operations and the construction industry, where precision work is required.",
  ],
  [
    "Refrigerant Gases",
    "Refrigerant gases such as Freon (R-134a) and ammonia are essential for cooling systems, especially in refrigerated cargo vessels and onshore storage units. Proper maintenance of refrigeration systems ensures the safe transport and storage of perishable goods like food and pharmaceuticals.",
  ],
  [
    "Fire Suppression Gases",
    "In the case of onboard fire safety, gases like carbon dioxide (CO2) are crucial for fire suppression systems. Ensuring that fire extinguishers and fire suppression systems are fully charged with the necessary gases is essential for compliance with international maritime safety standards.",
  ],
  [
    "Medical Gases",
    "Vessels carrying medical supplies or operating in remote locations often require medical-grade oxygen. Ships with onboard medical facilities must have an adequate supply of oxygen and other medical gases to handle emergencies.",
  ],
] as const;

const WHY_CHOOSE = [
  [
    "Comprehensive Gas Supply Solutions",
    "King Shipping Trading Limited provides refill services for a wide variety of gases, including but not limited to oxygen, nitrogen, acetylene, CO2, argon, and refrigerants. Whether it’s industrial use, medical-grade gases, or gases for fire suppression, King Shipping covers all your needs. Their extensive inventory ensures that the right gas in the right volume is always available.",
  ],
  [
    "Regional Reach and Rapid Response",
    "With operations spanning 11 West African countries, including Nigeria, Ghana, Ivory Coast, Togo, and Benin, King Shipping Trading Limited has established a strong network of refilling stations and partners. Their ability to rapidly respond to requests in multiple locations ensures that vessels and industrial clients never have to face downtime due to a lack of essential gases.",
  ],
  [
    "Safety and Compliance",
    "Handling and refilling gases require strict adherence to safety protocols and international standards. King Shipping Trading Limited ensures that all gases supplied meet the necessary safety and quality regulations, particularly the International Maritime Organization (IMO) standards. Each refill is conducted by highly trained technicians who follow stringent safety protocols, minimizing risks and ensuring that gases are handled and delivered safely.",
  ],
  [
    "Cost Efficiency and Value",
    "One of the critical factors when selecting a gas supplier is the cost. King Shipping Trading Limited offers competitive pricing for gas refills while maintaining high-quality standards. Their streamlined supply chain, regional expertise, and long-standing relationships with manufacturers allow them to offer cost-effective solutions that help clients manage their budgets without compromising on quality.",
  ],
  [
    "Reliable Supply Chain Management",
    "King Shipping Trading Limited prides itself on its efficient supply chain management, ensuring that clients receive gases on time and in the required quantities. With a dedicated logistics team, the company can coordinate gas deliveries across ports and industrial facilities, keeping operations running smoothly without any interruptions.",
  ],
  [
    "Tailored Solutions for Maritime and Industrial Clients",
    "Different industries and vessels have unique requirements for gas types and volumes. King Shipping Trading Limited offers customized solutions tailored to the specific needs of each client. Whether it’s large-scale industrial operations or specialized gas requirements for niche vessels, their team works closely with clients to design gas supply solutions that fit operational needs.",
  ],
  [
    "Environmentally Friendly Practices",
    "In today’s world, environmental responsibility is crucial for all industries, including maritime and industrial gas supply. King Shipping Trading Limited takes environmental stewardship seriously, offering eco-friendly refrigerant gases that meet international regulations for reducing greenhouse gas emissions. Their commitment to sustainable practices ensures that your gas needs are met without compromising environmental standards.",
  ],
] as const;

function SludgeSlopRemovalPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img
            src={sludgeImage}
            alt="Sludge and slop removal operations alongside a vessel"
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
              Sludge/Slop Removal
            </h1>
            <p className="mt-6 max-w-3xl text-[0.98rem] leading-relaxed text-background/82 sm:mt-8 md:text-lg">
              Safe and compliant disposal of marine waste, sludge, and oily water.
            </p>
          </div>
        </section>

        <section className={`${shell} grid gap-10 py-14 md:py-20 lg:grid-cols-[1fr_1.4fr] lg:gap-16`}>
          <div>
            <p className={eyebrow}>Environmental compliance</p>
            <h2 className="mt-4 font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl">
              Specialized sludge and slop removal services
            </h2>
          </div>
          <div className="space-y-5 text-[0.98rem] leading-relaxed text-muted-foreground md:text-[1.05rem]">
            <p>
              In maritime operations, the removal and disposal of sludge and slop is a critical service for maintaining environmental compliance and operational efficiency. Proper management of these waste products not only ensures smooth vessel operations but also helps in preserving marine ecosystems by adhering to international regulations. King Shipping Trading Maritime Services Limited, a leading maritime service provider in West Africa, offers specialized sludge and slop removal services, making them the go-to partner for shipowners and operators seeking reliable and compliant waste management solutions.
            </p>
          </div>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} py-14 md:py-20`}>
            <p className={eyebrow}>The importance of gas refill services</p>
            <h2 className="mt-4 max-w-3xl font-display text-2xl uppercase leading-tight sm:text-3xl">
              Gases play a crucial role in maritime and industrial operations
            </h2>
            <div className="mt-10 grid gap-px bg-border sm:grid-cols-2">
              {GAS_TYPES.map(([title, body]) => (
                <article key={title} className="bg-background p-6 sm:p-8">
                  <h3 className="font-display text-lg uppercase leading-tight">{title}</h3>
                  <p className="mt-3 text-[0.95rem] leading-relaxed text-muted-foreground">{body}</p>
                </article>
              ))}
            </div>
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
              Choosing the right partner for the refill of essential gases is critical to maintaining uninterrupted operations, whether on a vessel or in an industrial facility. King Shipping Trading Maritime Services Limited offers a complete package of gas refilling services that cater to a wide range of needs, from industrial gases for welding and refrigeration to fire suppression and medical-grade oxygen.
            </p>
            <p>
              With their extensive regional presence, commitment to safety and compliance, competitive pricing, and customer-focused approach, King Shipping Trading Limited stands out as the ideal partner for your gas supply needs. Trusting them with your gas refill services ensures that you have a reliable, safe, and cost-efficient solution, keeping your operations running smoothly across the West African region.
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
      <OilGasEnquiryForm service="Sludge/Slop Removal" />
      <SiteFooter />
    </div>
  );
}
