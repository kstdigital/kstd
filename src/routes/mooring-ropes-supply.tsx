import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Phone } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import mooringImage from "@/assets/site/mooring-ropes.jpg";

export const Route = createFileRoute("/mooring-ropes-supply")({
  head: () => ({
    meta: [
      { title: "Mooring Ropes Supply — King Shipping Trading" },
      {
        name: "description",
        content:
          "Top-tier mooring ropes supply for safe and secure vessel docking — certified, compliant ropes with global delivery by King Shipping Tradings Limited.",
      },
      { property: "og:title", content: "Mooring Ropes Supply — King Shipping Trading" },
      {
        property: "og:description",
        content:
          "King Shipping Tradings Limited supplies mooring ropes made from the highest quality materials, ensuring exceptional strength, durability and compliance with international standards.",
      },
      { property: "og:url", content: "https://kingshippingtradings.com/mooring-ropes-supply" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/mooring-ropes-supply" }],
  }),
  component: MooringRopesSupplyPage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const eyebrow = "text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary";

const IMPORTANCE = [
  [
    "Ensuring Vessel Stability",
    "Mooring ropes are responsible for holding ships in place, preventing them from drifting due to currents, tides, and winds. This stability is crucial for the safety of the vessel, crew, and port infrastructure.",
  ],
  [
    "Facilitating Safe Docking and Undocking",
    "High-quality mooring ropes ensure that vessels can dock and undock smoothly and safely. They provide the necessary strength and elasticity to absorb the dynamic forces experienced during these maneuvers.",
  ],
  [
    "Weather Resistance",
    "Mooring ropes must withstand harsh marine environments, including saltwater, UV radiation, and extreme weather conditions. Durable mooring ropes prevent wear and tear, reducing the risk of breakage and ensuring long-term reliability.",
  ],
  [
    "Load Bearing Capacity",
    "Given the enormous weight and size of modern vessels, mooring ropes must have high load-bearing capacity to handle the stress. This ensures that ships remain securely moored, even under heavy loads.",
  ],
  [
    "Safety and Compliance",
    "Using certified and compliant mooring ropes is essential to meet international maritime safety standards. Compliance ensures the ropes’ quality and reliability, minimizing the risk of accidents and enhancing overall maritime safety.",
  ],
] as const;

const WHY_CHOOSE = [
  [
    "Unmatched Quality and Durability",
    "King Shipping Tradings Limited supplies mooring ropes made from the highest quality materials, ensuring exceptional strength, durability, and resistance to environmental factors. Their ropes are designed to perform reliably under the most demanding conditions, providing peace of mind for maritime operators.",
  ],
  [
    "Wide Range of Products",
    "Understanding that different vessels and operations require specific types of mooring ropes, King Shipping Tradings Limited offers a diverse range of products. Whether you need synthetic ropes, steel wire ropes, or specialized mooring solutions, they have the right products to meet your needs.",
  ],
  [
    "Expertise and Experience",
    "With years of experience in the maritime industry, King Shipping Tradings Limited boasts a team of experts who understand the intricacies of mooring requirements. Their knowledgeable staff can provide tailored advice and recommendations, ensuring you select the right ropes for your specific applications.",
  ],
  [
    "Compliance and Certification",
    "King Shipping Tradings Limited ensures that all their mooring ropes comply with international safety and quality standards. Their products are certified by reputable organizations, guaranteeing their performance and reliability. This compliance not only ensures safety but also meets the stringent requirements of port authorities and regulatory bodies.",
  ],
  [
    "Customization and Innovation",
    "Recognizing that each maritime operation is unique, King Shipping Tradings Limited offers customized solutions to meet specific requirements. They continually invest in research and development to innovate and improve their product offerings, staying ahead of industry trends and technological advancements.",
  ],
  [
    "Exceptional Customer Service",
    "King Shipping Tradings Limited is committed to providing outstanding customer service. From initial consultation to after-sales support, their team is dedicated to ensuring a seamless experience. Their prompt and reliable service minimizes downtime and enhances operational efficiency.",
  ],
  [
    "Global Reach",
    "With a vast network and global reach, King Shipping Tradings Limited can supply mooring ropes to clients worldwide. Their efficient logistics and distribution capabilities ensure timely delivery, no matter where your operations are based.",
  ],
] as const;

function MooringRopesSupplyPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img
            src={mooringImage}
            alt="Mooring ropes supplied by King Shipping Trading securing a vessel at port"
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
              Mooring Ropes Supply
            </h1>
            <p className="mt-6 max-w-3xl text-[0.98rem] leading-relaxed text-background/82 sm:mt-8 md:text-lg">
              Ensuring the safe and secure docking of vessels at ports and harbors.
            </p>
          </div>
        </section>

        <section className={`${shell} grid gap-10 py-14 md:py-20 lg:grid-cols-[1fr_1.4fr] lg:gap-16`}>
          <div>
            <p className={eyebrow}>Mooring ropes supply</p>
            <h2 className="mt-4 font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl">
              Quality and reliability paramount
            </h2>
          </div>
          <div className="space-y-5 text-[0.98rem] leading-relaxed text-muted-foreground md:text-[1.05rem]">
            <p>
              Mooring ropes are an essential component of maritime operations, ensuring the safe and secure docking of vessels at ports and harbors. These ropes bear the tremendous loads and forces exerted by ships, particularly in challenging weather conditions, making their quality and reliability paramount. Choosing the right supplier for mooring ropes is crucial for the safety and efficiency of maritime activities. King Shipping Tradings Limited stands out as a leader in this field, providing top-tier mooring ropes and unparalleled service. This article explores the importance of mooring ropes and why King Shipping Tradings Limited should be your go-to supplier.
            </p>
          </div>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} py-14 md:py-20`}>
            <p className={eyebrow}>The importance of mooring ropes</p>
            <p className="mt-5 max-w-3xl text-[0.98rem] leading-relaxed text-muted-foreground">
              Mooring ropes play a vital role in maritime operations by securing vessels to docks, piers, and other structures. Their primary functions include:
            </p>
            <div className="mt-10 space-y-px">
              {IMPORTANCE.map(([title, body], index) => (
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
            King Shipping Tradings Limited is a trusted name in the maritime industry, offering superior mooring ropes and comprehensive support. Here’s why they are the preferred choice:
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
              Mooring ropes are a critical element of maritime safety and efficiency, necessitating the highest standards of quality and reliability. King Shipping Trading Limited excels in providing superior mooring ropes and exceptional service, making them the ideal choice for maritime operators. Their commitment to quality, expertise, compliance, and customer satisfaction ensures that your vessels are securely moored, enhancing the safety and efficiency of your operations. By choosing King Shipping Trading Limited, you are partnering with a leader in the industry, dedicated to supporting your maritime success.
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
      <OilGasEnquiryForm service="Mooring Ropes Supply" />
      <SiteFooter />
    </div>
  );
}
