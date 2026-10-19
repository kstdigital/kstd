import type React from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Phone } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Button } from "@/components/ui/button";
import rigSupply from "@/assets/site/oilgas-offshore-rig-supply.jpg.asset.json";
import fuelLubricant from "@/assets/site/oilgas-fuel-lubricant-delivery.jpg.asset.json";
import equipment from "@/assets/site/oilgas-equipment-supply.jpg.asset.json";
import marineLogistics from "@/assets/site/oilgas-marine-logistics-support.jpg.asset.json";
import pipeline from "@/assets/site/oilgas-pipeline-support-services.jpg.asset.json";
import terminal from "@/assets/site/oilgas-terminal-operations-management.jpg.asset.json";
import crewChange from "@/assets/site/oilgas-crew-change-transportation.jpg.asset.json";
import safety from "@/assets/site/oilgas-safety-equipment-supply.jpg.asset.json";
import emergency from "@/assets/site/oilgas-emergency-response-support.jpg.asset.json";
import waste from "@/assets/site/oilgas-waste-management-services.jpg.asset.json";
import hse from "@/assets/site/oilgas-hse-monitoring-reporting.jpg.asset.json";
import quote from "@/assets/site/oilgas-request-quote.jpg.asset.json";

const description =
  "Integrated oil & gas support services for onshore and offshore operations from King Shipping Trading: offshore rig supply, marine logistics, fuel and lubricant delivery, pipeline services, equipment sourcing and waste management.";

export const Route = createFileRoute("/oil-gas")({
  head: () => ({
    meta: [
      { title: "Oil & Gas Services — King Shipping Trading" },
      { name: "description", content: description },
      { property: "og:title", content: "Oil & Gas Services — King Shipping Trading" },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://kingshippingtradings.com/oil-gas" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/oil-gas" }],
  }),
  component: OilGasPage,
});

const SERVICES = [
  { title: "Offshore Rig Supply", blurb: "Timely delivery of fuel, provisions, spare parts, and equipment to offshore platforms", image: rigSupply.url, slug: "offshore-rig-supply" },
  { title: "Fuel & Lubricant Delivery", blurb: "Reliable sourcing and delivery of high-grade fuels and lubricants to rigs and terminals.", image: fuelLubricant.url, slug: "fuel-lubricant-delivery" },
  { title: "Equipment Supply", blurb: "Fast and secure procurement of critical oilfield equipment and machinery.", image: equipment.url, slug: "equipment-supply" },
  { title: "Marine Logistics Support", blurb: "Coordinated transport and supply chain services for offshore and onshore oil operations.", image: marineLogistics.url, slug: "marine-logistics-support" },
  { title: "Pipeline Support Services", blurb: "End to end logistics and manpower support for pipeline construction, inspection, and maintenance", image: pipeline.url, slug: "pipeline-support-services" },
  { title: "Terminal Operations Management", blurb: "Operational support for loading, unloading, and storage at oil & gas terminals", image: terminal.url, slug: "terminal-operations-management" },
  { title: "Crew Change & Transportation", blurb: "Safe and efficient personnel transfer from shore to offshore facilities and back.", image: crewChange.url, slug: "crew-change-transportation" },
  { title: "Safety Equipment Supply", blurb: "Provision of certified safety gear and PPE for oilfield and offshore personnel.", image: safety.url, slug: "safety-equipment-supply" },
  { title: "Emergency Response Support", blurb: "Rapid response logistics and supplies during oilfield or offshore emergencies", image: emergency.url, slug: "emergency-response-support" },
  { title: "Waste Management Services", blurb: "Environmentally compliant handling and disposal of oilfield waste and byproducts", image: waste.url, slug: "waste-management-services" },
  { title: "HSE Monitoring & Reporting", blurb: "Health, safety, and environmental compliance tracking for risk-managed operations.", image: hse.url, slug: "hse-monitoring-reporting" },
] as const;

// Detail links point at the original source-site pages until dedicated local service pages exist.
const SOURCE_BASE = "https://kingshippingtradings.com/ks";

const LOCAL_ROUTES: Partial<Record<string, "/offshore-rig-supply" | "/fuel-lubricant-delivery" | "/equipment-supply" | "/marine-logistics-support" | "/pipeline-support-services" | "/terminal-operations-management" | "/crew-change-transportation" | "/safety-equipment-supply" | "/emergency-response-support" | "/waste-management-services" | "/hse-monitoring-reporting">> = { "hse-monitoring-reporting": "/hse-monitoring-reporting", "waste-management-services": "/waste-management-services", "emergency-response-support": "/emergency-response-support", "safety-equipment-supply": "/safety-equipment-supply", "crew-change-transportation": "/crew-change-transportation", "terminal-operations-management": "/terminal-operations-management", "pipeline-support-services": "/pipeline-support-services", "marine-logistics-support": "/marine-logistics-support", "offshore-rig-supply": "/offshore-rig-supply", "fuel-lubricant-delivery": "/fuel-lubricant-delivery", "equipment-supply": "/equipment-supply" };

function ServiceLink({ slug, label, className, children }: { slug: string; label: string; className?: string; children: React.ReactNode }) {
  const local = LOCAL_ROUTES[slug];
  if (local) return <Link to={local} aria-label={label} className={className}>{children}</Link>;
  return <a href={`${SOURCE_BASE}/${slug}/`} target="_blank" rel="noopener noreferrer" aria-label={label} className={className}>{children}</a>;
}

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const eyebrow = "text-xs font-semibold uppercase tracking-[0.2em] text-primary";

function OilGasPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img src={rigSupply.url} alt="Offshore rig supply operation" className="absolute inset-0 h-full w-full object-cover" width={1920} height={1080} fetchPriority="high" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/80 to-foreground/40" />
          <div className={`${shell} relative py-12 sm:py-16 md:py-20`}>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-background/70">Reliable Support for Energy Operations</p>
            <h1 className="mt-5 max-w-4xl font-display text-4xl uppercase leading-tight sm:text-5xl md:text-6xl">Integrated Oil &amp; Gas Support Services for Onshore &amp; Offshore Operations</h1>
            <p className="mt-6 max-w-3xl text-base leading-relaxed text-background/85 md:text-lg">At King Shipping Trading, we offer comprehensive oil and gas services designed to support upstream and downstream operations across the energy sector. With a focus on safety, compliance, and operational efficiency, our services include offshore rig supply, marine logistics, fuel and lubricant delivery, pipeline services, routine maintenance, equipment sourcing, and waste management.</p>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-background/85 md:text-lg">Whether you need full-scale logistical support, emergency response coordination, or terminal operations management, our experienced team is equipped to handle the demands of remote and high-risk environments. We ensure timely delivery, strict adherence to HSE standards, and seamless integration with your operations.</p>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className={eyebrow}>Oil &amp; gas services</h2>
            <span className="font-display text-xs uppercase text-muted-foreground">11 services</span>
          </div>
          <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
            {SERVICES.map((service, index) => (
              <article key={service.slug} className="group flex min-w-0 flex-col border-b border-border pb-6">
                <ServiceLink slug={service.slug} label={service.title} className="block overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <img src={service.image} alt={service.title} className="aspect-[16/10] w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.03]" width={640} height={400} loading="lazy" />
                </ServiceLink>
                <p className="mt-5 font-display text-xs text-primary">{String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-3 break-words font-display text-xl uppercase leading-tight">{service.title}</h3>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">{service.blurb}</p>
                <Button asChild variant="link" className="mt-auto h-auto w-fit justify-start px-0 pt-5 text-xs font-semibold uppercase tracking-[0.12em]">
                  <ServiceLink slug={service.slug} label={`Learn more about ${service.title}`}>Learn more <ArrowRight aria-hidden /></ServiceLink>
                </Button>
              </article>
            ))}
          </div>
        </section>

        <section className={`${shell} py-12 md:py-16`}>
          <h2 className={eyebrow}>Other divisions</h2>
          <div className="mt-6 grid gap-px bg-border sm:grid-cols-3">
            {([{ to: "/maritime", label: "Maritime Services" }, { to: "/logistics", label: "Logistics" }, { to: "/construction", label: "Construction" }] as const).map((item) => (
              <Button key={item.to} asChild variant="ghost" className="h-auto justify-between whitespace-normal bg-background px-6 py-7 text-left font-display text-lg uppercase"><Link to={item.to}>{item.label}<ArrowRight className="text-primary" aria-hidden /></Link></Button>
            ))}
          </div>
        </section>

        <section className="bg-primary text-primary-foreground">
          <div className={`${shell} grid gap-8 py-12 md:grid-cols-2 md:items-center md:py-16`}>
            <img src={quote.url} alt="Oil and gas operations" className="aspect-[16/10] w-full object-cover" loading="lazy" width={800} height={500} />
            <div>
              <h2 className="font-display text-3xl uppercase sm:text-4xl">Request A Quote</h2>
              <div className="mt-7 flex flex-wrap gap-4">
                <Button asChild variant="secondary" className="h-auto whitespace-normal px-5 py-4 text-xs font-semibold uppercase tracking-[0.12em]"><Link to="/request">Get A Quote <ArrowRight aria-hidden /></Link></Button>
                <Button asChild variant="ghost" className="h-auto whitespace-normal border border-primary-foreground/60 px-5 py-4 text-xs font-semibold"><a href="tel:+2349161251826"><Phone aria-hidden /> +234 916 125 1826</a></Button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
