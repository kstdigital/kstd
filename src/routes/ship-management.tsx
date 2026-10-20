import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Phone } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import managementImage from "@/assets/site/ship-management.jpg";

export const Route = createFileRoute("/ship-management")({
  head: () => ({
    meta: [
      { title: "Ship Management — King Shipping Trading" },
      {
        name: "description",
        content:
          "Efficient shipping management covering logistics coordination, fleet management, compliance and documentation, and risk management for cargo transport worldwide.",
      },
      { property: "og:title", content: "Ship Management — King Shipping Trading" },
      {
        property: "og:description",
        content:
          "Efficient shipping management is the cornerstone of success — King Shipping Tradings Limited is the ideal partner for your shipping needs.",
      },
      { property: "og:url", content: "https://kingshippingtradings.com/ship-management" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/ship-management" }],
  }),
  component: ShipManagementPage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const eyebrow = "text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary";

const PILLARS = [
  [
    "Logistics Coordination",
    "Logistics coordination is the backbone of shipping management. It involves orchestrating the movement of goods from the point of origin to the destination. Effective logistics coordination ensures timely deliveries, minimizes delays, and optimizes the supply chain. This requires meticulous planning, real-time tracking, and efficient communication.",
  ],
  [
    "Fleet Management",
    "Fleet management is crucial for maintaining a reliable and efficient shipping operation. It involves overseeing the maintenance, routing, and utilization of vessels. Effective fleet management ensures that ships are in optimal condition, routes are optimized for efficiency, and costs are minimized.",
  ],
  [
    "Compliance and Documentation",
    "Navigating the complex web of international shipping regulations is a significant challenge. Compliance with customs regulations, environmental standards, and safety protocols is essential to avoid legal issues and ensure smooth operations. Proper documentation, including bills of lading, certificates of origin, and customs declarations, is critical for legal compliance and efficient cargo handling.",
  ],
  [
    "Risk Management",
    "Shipping is fraught with risks, including weather disruptions, piracy, and logistical errors. Effective risk management strategies, such as insurance coverage, contingency planning, and robust security measures, are essential to mitigate these risks and safeguard cargo.",
  ],
] as const;

const WHY_CHOOSE = [
  [
    "Expertise and Experience",
    "With decades of experience in the shipping industry, King Shipping Tradings Limited brings unparalleled expertise to the table. Their team of seasoned professionals understands the intricacies of global trade and logistics, ensuring that your cargo is handled with the utmost care and efficiency.",
  ],
  [
    "Comprehensive Services",
    "King Shipping Tradings Limited offers a comprehensive suite of services tailored to meet diverse shipping needs. From container shipping and bulk cargo transport to specialized logistics solutions, they have the capabilities to handle any shipping requirement. Their end-to-end services encompass everything from freight forwarding to customs clearance, ensuring a seamless shipping experience.",
  ],
  [
    "Cutting-Edge Technology",
    "In an industry where technology plays a pivotal role, King Shipping Tradings Limited leverages the latest advancements to enhance their services. Their state-of-the-art tracking systems provide real-time visibility into cargo movements, allowing clients to monitor shipments and receive timely updates. This transparency fosters trust and enables proactive problem-solving.",
  ],
  [
    "Commitment to Sustainability",
    "King Shipping Tradings Limited is committed to sustainable shipping practices. They prioritize environmentally friendly solutions, such as optimizing shipping routes to reduce fuel consumption and minimizing carbon emissions. Their dedication to sustainability not only benefits the environment but also aligns with the growing demand for eco-conscious business practices.",
  ],
  [
    "Customer-Centric Approach",
    "At the heart of King Shipping Tradings Limited’s success is their unwavering commitment to customer satisfaction. They understand that each client has unique needs and tailor their services accordingly. Their responsive customer support team is available around the clock to address inquiries, resolve issues, and ensure a smooth shipping experience.",
  ],
] as const;

function ShipManagementPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img
            src={managementImage}
            alt="Ship management operations at King Shipping Trading"
            className="absolute inset-0 h-full w-full object-cover opacity-60"
            width={832}
            height={840}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/76 to-foreground/28" />
          <div className={`${shell} relative pb-14 pt-16 sm:pb-18 sm:pt-20 md:pb-24 md:pt-28 lg:pt-32`}>
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-background/65">
              Maritime services
            </p>
            <h1 className="mt-5 max-w-5xl break-words font-display text-[2.15rem] uppercase leading-none sm:mt-7 sm:text-5xl md:text-[4.2rem] lg:text-[4.8rem]">
              Ship Management
            </h1>
            <p className="mt-6 max-w-3xl text-[0.98rem] leading-relaxed text-background/82 sm:mt-8 md:text-lg">
              Efficient shipping management that moves goods swiftly, safely, and cost-effectively.
            </p>
          </div>
        </section>

        <section className={`${shell} grid gap-10 py-14 md:py-20 lg:grid-cols-[1fr_1.4fr] lg:gap-16`}>
          <div>
            <p className={eyebrow}>Shipping management</p>
            <h2 className="mt-4 font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl">
              The cornerstone of success in global trade
            </h2>
          </div>
          <div className="space-y-5 text-[0.98rem] leading-relaxed text-muted-foreground md:text-[1.05rem]">
            <p>
              In the ever-evolving world of global trade, efficient shipping management is the cornerstone of success. It ensures that goods are transported swiftly, safely, and cost-effectively, enabling businesses to meet market demands and maintain a competitive edge. For companies seeking excellence in this domain, King Shipping Tradings Limited stands out as the premier choice. This article delves into the essentials of shipping management and elucidates why King Shipping Tradings Limited is the ideal partner for your shipping needs.
            </p>
          </div>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} py-14 md:py-20`}>
            <p className={eyebrow}>The pillars of shipping management</p>
            <p className="mt-5 max-w-3xl text-[0.98rem] leading-relaxed text-muted-foreground">
              Shipping management encompasses the planning, execution, and supervision of cargo transport. It involves several critical aspects:
            </p>
            <div className="mt-10 space-y-px">
              {PILLARS.map(([title, body], index) => (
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
          </div>
        </section>

        <section className={`${shell} py-14 md:py-20`}>
          <p className={eyebrow}>Why choose King Shipping Tradings Limited?</p>
          <p className="mt-5 max-w-3xl text-[0.98rem] leading-relaxed text-muted-foreground">
            King Shipping Tradings Limited excels in all aspects of shipping management, offering unparalleled services that set them apart in the industry.
          </p>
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
              Efficient shipping management is vital for the success of global trade, and choosing the right partner can make all the difference. King Shipping Tradings Limited’s expertise, comprehensive services, cutting-edge technology, commitment to sustainability, and customer-centric approach make them the ideal choice for businesses seeking reliable and efficient shipping solutions. With King Shipping Trading Limited, you can navigate the complexities of global trade with confidence, knowing that your cargo is in capable hands.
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
      <OilGasEnquiryForm service="Ship Management" />
      <SiteFooter />
    </div>
  );
}
