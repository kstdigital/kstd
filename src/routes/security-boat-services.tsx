import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Phone } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Button } from "@/components/ui/button";
import boatImage from "@/assets/site/security-boat-services.jpg.asset.json";

export const Route = createFileRoute("/security-boat-services")({
  head: () => ({
    meta: [
      { title: "Security Boat Services — King Shipping Trading" },
      { name: "description", content: "Maritime security and boat services in West Africa from King Shipping Trading, including vessel protection, crew transfers, resupply, towing and pilotage." },
      { property: "og:title", content: "Security Boat Services — King Shipping Trading" },
      { property: "og:description", content: "Security and boat services for vessel, crew and cargo protection, with logistical support for port and offshore operations in West Africa." },
      { property: "og:url", content: "https://kingshippingtradings.com/security-boat-services" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/security-boat-services" }],
  }),
  component: SecurityBoatServicesPage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const eyebrow = "text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary";

const INTRO = "Maritime security and efficient boat services are critical components for safe operations, especially in regions like West Africa where piracy, illegal activities, and other maritime threats pose significant risks. Ensuring the safety of vessels, crew, and cargo is paramount for shipowners and operators. King Shipping Trading Maritime Services Limited, a trusted provider of maritime services in 11 West African countries, offers comprehensive security and boat services designed to protect vessels and enhance operational efficiency.";
const IMPORTANCE = [
  [
    "Maritime Security",
    "Security risks, such as piracy, armed robbery, and unauthorized boarding, are major concerns in certain maritime zones, particularly in the Gulf of Guinea, one of the world’s most notorious regions for maritime threats. Protecting vessels and cargo from these risks is crucial to ensuring the safety of crew members, maintaining schedules, and safeguarding valuable assets. Without reliable maritime security services, vessels may be vulnerable to attacks, which can lead to significant financial losses and endanger lives."
  ],
  [
    "Boat Services",
    "Boat services encompass a range of support activities, such as crew transfers, ship-to-shore transport, pilotage, towing, and supply runs. These services are essential for the smooth operation of vessels, especially in ports or offshore environments where vessels may require logistical support. Whether it’s transferring crew members, delivering provisions, or assisting with anchoring, efficient boat services help keep maritime operations running seamlessly."
  ]
] as const;
const WHY_CHOOSE = [
  [
    "1. Comprehensive Maritime Security Solutions",
    "King Shipping Trading Maritime Services Limited provides top-tier maritime security services tailored to the unique challenges of operating in West African waters. Their security services include armed and unarmed escorts, patrol boats, and onboard security personnel who are trained to handle a wide range of maritime threats. By choosing King Shipping, you can be confident that your vessel is protected from piracy and other risks, ensuring the safety of your crew and cargo."
  ],
  [
    "2. Local Knowledge and Expertise",
    "Operating across 11 West African countries, including Nigeria, Ghana, Ivory Coast, Togo, and Benin, King Shipping Trading Limited has an in-depth understanding of the security landscape in the region. This local knowledge allows them to anticipate potential threats, plan the safest routes, and coordinate with local authorities and naval forces to ensure the protection of vessels. Their familiarity with the region’s specific risks makes them a valuable partner for maritime security in West Africa."
  ],
  [
    "3. 24/7 On-Call Support",
    "Maritime security needs can arise at any time, whether during transit or while docked in port. King Shipping Trading Limited offers 24/7 on-call security support, ensuring that vessels have access to protection whenever and wherever they need it. Whether it’s a routine patrol or an emergency response, their security team is always prepared to take action and provide the necessary assistance."
  ],
  [
    "4. Efficient and Reliable Boat Services",
    "In addition to security, King Shipping Trading Limited provides a full range of boat services to support maritime operations. These services include crew transfers, supply deliveries, ship-to-shore transportation, and pilotage. With a fleet of well-maintained boats and highly trained crew, they ensure that your logistical needs are met promptly and efficiently, helping your vessel maintain operational continuity while at port or offshore."
  ],
  [
    "5. Fast Crew Transfers and Resupply",
    "Efficient crew transfers are vital for ensuring that crew members can embark and disembark safely and on time. King Shipping Trading Limited provides reliable and fast crew transfer services, allowing you to change crew members without delaying your vessel’s schedule. Additionally, their boat services ensure that necessary provisions, fuel, and other supplies are delivered to your vessel quickly and safely, minimizing downtime and keeping operations running smoothly."
  ],
  [
    "6. Integrated Towing and Pilotage Services",
    "When vessels need assistance navigating through congested or tricky waters, King Shipping Trading Limited offers towing and pilotage services. Their expert pilots have extensive experience in navigating West Africa’s coastal waters, ensuring that vessels can enter and exit ports safely. Towing services are also available for vessels that require assistance in positioning or maneuvering within ports or offshore."
  ],
  [
    "7. High-Quality Equipment and Professional Crew",
    "King Shipping Trading Limited invests in high-quality boats and equipment, ensuring that all boat services are performed safely and efficiently. Their fleet of modern vessels is designed to handle a variety of tasks, from crew transfers to heavy-duty towing. Moreover, their crew members are highly trained professionals with extensive experience in maritime logistics, security, and navigation, ensuring that every operation is handled with the highest level of professionalism."
  ],
  [
    "8. Customizable Security and Boat Service Packages",
    "Every vessel has unique needs when it comes to security and boat services. King Shipping Trading Limited offers customizable packages that are tailored to the specific requirements of each vessel and operation. Whether you need full-time onboard security for a long voyage or periodic patrols while docked, they can create a solution that fits your needs and budget. Their boat services are also flexible, accommodating everything from routine resupply missions to emergency crew transfers."
  ],
  [
    "9. Proven Track Record in West Africa",
    "King Shipping Trading Limited has built a strong reputation for delivering reliable and effective security and boat services across West Africa. Their long-standing relationships with local maritime authorities, port operators, and naval forces give them the advantage of seamless coordination when addressing security concerns or providing essential logistical support. With years of experience protecting vessels in one of the most challenging maritime regions, King Shipping has earned the trust of clients across the shipping, oil, gas, and construction sectors."
  ]
] as const;
const CLOSING = [
  "Ensuring the safety and efficiency of maritime operations requires a partner with the expertise, local knowledge, and resources to provide top-tier security and boat services. King Shipping Trading Maritime Services Limited is the ideal choice for shipowners and operators looking for comprehensive protection and reliable logistical support in West Africa.",
  "Their integrated approach to maritime security, combined with their wide range of boat services, ensures that your vessel, crew, and cargo are protected from threats while keeping your operations running smoothly. With their proven track record, 24/7 support, and customizable solutions, King Shipping Trading Limited stands out as a trusted partner for maritime security and boat services in the West African region."
] as const;

function SecurityBoatServicesPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img src={boatImage.url} alt="Security boat supporting maritime operations" className="absolute inset-0 h-full w-full object-cover opacity-60" width={1920} height={687} />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/76 to-foreground/28" />
          <div className={`${shell} relative pb-14 pt-16 sm:pb-18 sm:pt-20 md:pb-24 md:pt-28 lg:pt-32`}>
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-background/65">Maritime services</p>
            <h1 className="mt-5 max-w-5xl break-words font-display text-[2rem] uppercase leading-none sm:mt-7 sm:text-5xl md:text-[4.2rem] lg:text-[4.8rem]">Security Boat Services</h1>
          </div>
        </section>

        <section className={`${shell} py-14 md:py-20`}>
          <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
            <div>
              <p className={eyebrow}>Security Boat Services</p>
              <h2 className="mt-4 font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl">Maritime security and efficient boat services</h2>
            </div>
            <p className="text-[0.98rem] leading-relaxed text-muted-foreground md:text-[1.05rem]">{INTRO}</p>
          </div>
          <img src={boatImage.url} alt="Original Security Boat Services photograph" className="mt-12 h-auto w-full" width={1920} height={687} loading="lazy" />
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} py-14 md:py-20`}>
            <h2 className="max-w-4xl break-words font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl">The Importance of Maritime Security and Boat Services</h2>
            <div className="mt-10 space-y-px">
              {IMPORTANCE.map(([title, body]) => (
                <article key={title} className="grid gap-4 border-t border-border py-7 md:grid-cols-[1fr_2fr] md:gap-10">
                  <h3 className="break-words font-display text-lg uppercase leading-tight sm:text-xl">{title}</h3>
                  <p className="text-[0.95rem] leading-relaxed text-muted-foreground">{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={`${shell} py-14 md:py-20`}>
          <h2 className="max-w-4xl break-words font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl">Why Choose King Shipping Tradings Limited?</h2>
          <div className="mt-10 space-y-px">
            {WHY_CHOOSE.map(([title, body]) => (
              <article key={title} className="grid gap-4 border-t border-border py-7 md:grid-cols-[1fr_2fr] md:gap-10">
                <h3 className="break-words font-display text-lg uppercase leading-tight sm:text-xl">{title}</h3>
                <p className="text-[0.95rem] leading-relaxed text-muted-foreground">{body}</p>
              </article>
            ))}
          </div>
          <div className="mt-12 max-w-3xl space-y-5 text-[0.98rem] leading-relaxed text-muted-foreground">
            {CLOSING.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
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
      <OilGasEnquiryForm service="Security Boat Services" />
      <SiteFooter />
    </div>
  );
}
