import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Phone } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import securityImage from "@/assets/site/armed-men-onboard.jpg";

export const Route = createFileRoute("/armed-men-onboard")({
  head: () => ({
    meta: [
      { title: "Armed Men Onboard — King Shipping Trading" },
      {
        name: "description",
        content:
          "Certified armed security personnel onboard to protect vessels, crew and cargo from piracy, armed robbery and maritime threats — with compliance to international standards.",
      },
      { property: "og:title", content: "Armed Men Onboard — King Shipping Trading" },
      {
        property: "og:description",
        content:
          "King Shipping Tradings Limited is a leader in maritime security services, including the deployment of armed men onboard to safeguard vessels, crew and cargo.",
      },
      { property: "og:url", content: "https://kingshippingtradings.com/armed-men-onboard" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/armed-men-onboard" }],
  }),
  component: ArmedMenOnboardPage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const eyebrow = "text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary";

const NEEDS = [
  [
    "Deterrence",
    "The visible presence of armed security personnel serves as a strong deterrent to potential attackers. Pirates and other criminals are less likely to target vessels that are well-defended, opting instead for easier, less-protected targets.",
  ],
  [
    "Immediate Response to Threats",
    "In the event of an attack, armed security personnel can respond immediately, using their training and weapons to protect the vessel and its occupants. This quick response can prevent or mitigate the impact of an attack, saving lives and cargo.",
  ],
  [
    "Enhanced Crew Morale",
    "Knowing that there are trained security personnel onboard can significantly boost the morale of the crew. This sense of security allows the crew to focus on their duties without the constant fear of being attacked.",
  ],
  [
    "Compliance with Insurance and Regulatory Requirements",
    "Many maritime insurance policies and international regulations now require vessels to have armed security personnel onboard when transiting high-risk areas. Compliance with these requirements can ensure that vessels are adequately insured and meet international safety standards.",
  ],
] as const;

const WHY_CHOOSE = [
  [
    "Expertise and Experience",
    "King Shipping Tradings Limited has extensive experience in maritime security, with a team of highly trained and experienced security personnel. Their expertise includes advanced tactical training, crisis management, and threat assessment, ensuring that your vessel is protected by professionals who can handle any situation.",
  ],
  [
    "Customized Security Solutions",
    "Every vessel and voyage is unique, requiring tailored security solutions. King Shipping Tradings Limited works closely with clients to assess their specific needs and develop customized security plans. This personalized approach ensures that each vessel receives the appropriate level of protection based on its route, cargo, and risk profile.",
  ],
  [
    "State-of-the-Art Equipment",
    "King Shipping Tradings Limited equips their security personnel with the latest technology and weapons to ensure maximum effectiveness. This includes advanced surveillance equipment, communication systems, and non-lethal deterrents, providing a comprehensive security package.",
  ],
  [
    "Compliance with International Standards",
    "King Shipping Tradings Limited is committed to maintaining the highest standards of compliance with international maritime security regulations. Their security personnel are well-versed in the International Ship and Port Facility Security (ISPS) Code and other relevant regulations, ensuring that your vessel meets all legal requirements.",
  ],
  [
    "Proactive Risk Management",
    "King Shipping Tradings Limited employs a proactive approach to risk management, continuously monitoring global maritime security threats and adapting their strategies accordingly. This proactive stance ensures that their clients are always one step ahead of potential threats, providing peace of mind and enhanced security.",
  ],
  [
    "Comprehensive Support and Training",
    "Beyond deploying armed men onboard, King Shipping Tradings Limited offers comprehensive support and training for the vessel’s crew. This includes security drills, emergency response training, and ongoing support throughout the voyage. Their holistic approach ensures that the entire crew is prepared to handle security threats effectively.",
  ],
] as const;

function ArmedMenOnboardPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img
            src={securityImage}
            alt="Armed security personnel deployed onboard a vessel by King Shipping Trading"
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
              Armed Men Onboard
            </h1>
            <p className="mt-6 max-w-3xl text-[0.98rem] leading-relaxed text-background/82 sm:mt-8 md:text-lg">
              Maritime security is a critical concern in today’s global shipping industry.
            </p>
          </div>
        </section>

        <section className={`${shell} grid gap-10 py-14 md:py-20 lg:grid-cols-[1fr_1.4fr] lg:gap-16`}>
          <div>
            <p className={eyebrow}>Maritime security</p>
            <h2 className="mt-4 font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl">
              Protecting vessels, crew and cargo
            </h2>
          </div>
          <div className="space-y-5 text-[0.98rem] leading-relaxed text-muted-foreground md:text-[1.05rem]">
            <p>
              Maritime security is a critical concern in today’s global shipping industry. With the rise of piracy, armed robbery, and other maritime threats, ensuring the safety of vessels, crew, and cargo has never been more important. One effective measure to counter these threats is the deployment of armed security personnel onboard. King Shipping Tradings Limited stands out as a leader in providing top-notch maritime security services, including the deployment of armed men onboard. This article explores the significance of having armed men onboard and highlights why King Shipping Tradings Limited is the best choice for securing your maritime operations.
            </p>
          </div>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} py-14 md:py-20`}>
            <p className={eyebrow}>The need for armed men onboard</p>
            <p className="mt-5 max-w-3xl text-[0.98rem] leading-relaxed text-muted-foreground">
              Maritime security involves protecting ships, crew, and cargo from threats such as piracy, armed robbery, terrorism, and smuggling. The presence of armed security personnel onboard provides several key benefits:
            </p>
            <div className="mt-10 space-y-px">
              {NEEDS.map(([title, body], index) => (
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
            King Shipping Tradings Limited is a premier provider of maritime security services, offering comprehensive solutions to protect vessels and their cargo. Here’s why they are the preferred choice for deploying armed men onboard:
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
              In an era where maritime security is paramount, the presence of armed men onboard is a critical measure to protect vessels, crew, and cargo from threats. King Shipping Tradings Limited stands out as the premier provider of maritime security services, offering expert personnel, customized solutions, state-of-the-art equipment, and comprehensive support. By choosing King Shipping Tradings Limited, you ensure that your vessel is safeguarded by the best in the industry, allowing you to navigate high-risk waters with confidence and peace of mind.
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
      <OilGasEnquiryForm service="Armed Men Onboard" />
      <SiteFooter />
    </div>
  );
}
