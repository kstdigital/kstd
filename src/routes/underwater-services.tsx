import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Phone } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import underwaterImage from "@/assets/site/underwater-services.jpg";

export const Route = createFileRoute("/underwater-services")({
  head: () => ({
    meta: [
      { title: "Underwater Services — King Shipping Trading" },
      {
        name: "description",
        content:
          "Underwater hull cleaning, propeller polishing, inspection, repair and maintenance by certified divers — eliminating the need for dry docking.",
      },
      { property: "og:title", content: "Underwater Services — King Shipping Trading" },
      {
        property: "og:description",
        content:
          "Factory approved underwater repair, hull cleaning and maintenance executed by trained and certified diver technicians.",
      },
      { property: "og:url", content: "https://kingshippingtradings.com/underwater-services" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/underwater-services" }],
  }),
  component: UnderwaterServicesPage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const eyebrow = "text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary";

function UnderwaterServicesPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img
            src={underwaterImage}
            alt="Certified diver carrying out underwater work on a vessel"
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
              Under Water Services
            </h1>
            <p className="mt-6 max-w-3xl text-[0.98rem] leading-relaxed text-background/82 sm:mt-8 md:text-lg">
              Expert underwater inspection, repair, and maintenance by certified divers.
            </p>
          </div>
        </section>

        <section className={`${shell} grid gap-10 py-14 md:py-20 lg:grid-cols-[1fr_1.4fr] lg:gap-16`}>
          <div>
            <p className={eyebrow}>Since September 2000</p>
            <h2 className="mt-4 font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl">
              King Shipping Trading Underwater Services
            </h2>
          </div>
          <div className="space-y-5 text-[0.98rem] leading-relaxed text-muted-foreground md:text-[1.05rem]">
            <p>
              King Shipping Trading Underwater Services started its journey in September 2000 as an underwater service provider with a team of two divers, specialising in repairing, overhauling and servicing seagoing vessels, marine installations and rigs for the commercial, energy and navy markets. Since then, it has established a far-reaching partner network of factory-trained, industry-certified diver technicians operating on a global scale, as well as a number of offices . That, combined with its industry-specific product training programmes and access to Original Equipment Manufacturer (OEM) products and solutions, position it to offer technical maritime support and solutions when customers need it most, while guaranteeing a high standard of service and commercial diving equipment. Its innovative approach, outside-the-box thinking and ability to handle warrantee claims have proven invaluable to customers, which is why King Shipping Trading Underwater Services is considered the OEM’s underwater service provider of choice.
            </p>
            <p>
              We have underwater factory approved repair options available, executed by trained and certified technicians. Product improvement and procedure development together with major Original Equipment Manufacturers (OEMs) allow us to provide a safe, reliable and cost effective underwater service. King Shipping Trading underwater solutions eliminate the need for dry docking, saving time and money.
            </p>
            <p className="font-medium text-foreground">
              Our underwater maintenance and repair services are divided into four areas of expertise.
            </p>
            <p>
              The purpose of underwater hull cleaning is to remove biological roughness or fouling. A build-up of marine fouling can Lead to increased drag, resulting in a detrimental impact on a vessel’s hydrodynamic performance.
            </p>
            <p>
              Our highly trained personnel with the technical expertise and many years of experience in the field of under-water services, combined with modern technology and equipment. Guarantees excellent on-schedule results in all diving work. Underwater cleaning is performed either by a diver with brushers and live monitoring service can be provided during final inspection. We provide high quality solutions in repairing and replacement problems encountered by ships.
            </p>
          </div>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} grid gap-px bg-border py-px md:grid-cols-2`}>
            <article className="bg-background p-6 sm:p-8 md:p-10">
              <p className={eyebrow}>Hull cleaning</p>
              <h2 className="mt-4 font-display text-xl uppercase leading-tight sm:text-2xl">
                King Shipping Trading Hull Cleaning Services
              </h2>
              <div className="mt-5 space-y-4 text-[0.97rem] leading-relaxed text-muted-foreground">
                <p>
                  Underwater cleaning and propeller polishing of vessels carried out while the vessel is loading or offloading by the terminal quay as well as at the anchorage. The maintenance of the hull and propellers is indispensable for vessels in operation as it turns out to be the most economical solution reducing the drag and excessive fuel costs. Ships with rough hulls often also have rough propellers, although the reasons for the surface deterioration after a period of time in-service are different. In the past researchers, as well as practical ship operators, have focused their attention mainly on the hull maintenance problem.
                </p>
                <p>
                  <span className="font-semibold text-foreground">King Shipping Trading Diving services</span>{" "}
                  operates the multi-brush cleaning system for hull cleaning. The machine is capable of cleaning up to 700m2 per hour using appropriate bristles to protect the shell plating coating system. The brushes which are used specifically for each operation are configured to remove any type of soft or hard marine growth.
                </p>
              </div>
            </article>
            <article className="bg-background p-6 sm:p-8 md:p-10">
              <p className={eyebrow}>Repair &amp; maintenance</p>
              <h2 className="mt-4 font-display text-xl uppercase leading-tight sm:text-2xl">
                Underwater Repair and Maintenance
              </h2>
              <p className="mt-5 text-[0.97rem] leading-relaxed text-muted-foreground">
                We provides a fast response team of certified class approved welders for a number of different underwater maintenance and repair solutions for various individual applications anywhere in the world. Using specially designed cofferdams, defective shell plating sections can be replaced in hours. Our welding procedures are approved by the classification surveyors. Our efficient and cost effective service is carried out on location or place of accident. Temporary repairs are carried out on site in order to make the vessel safe and secure.
              </p>
            </article>
          </div>
        </section>

        <section className={`${shell} flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center md:py-20`}>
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
        </section>
      </main>
      <OilGasEnquiryForm service="Underwater Services" />
      <SiteFooter />
    </div>
  );
}
