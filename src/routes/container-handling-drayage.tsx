import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Button } from "@/components/ui/button";
import containerImage from "@/assets/site/container-handling-drayage.jpg.asset.json";

const title = "Container Handling & Drayage — King Shipping Trading";
const description = "Container handling and drayage from King Shipping Trading: port-to-door container transport, terminal handling, customs-linked inland movement and real-time tracking.";

export const Route = createFileRoute("/container-handling-drayage")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://kingshippingtradings.com/container-handling-drayage" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/container-handling-drayage" }],
  }),
  component: ContainerHandlingDrayagePage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const heading = "break-words font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl";
const body = "text-base leading-relaxed text-muted-foreground";

const WHY_CRITICAL = [
  ["Time-Sensitive Operations", "Delays in drayage can result in missed cut-offs, penalties, or project delays."],
  ["Port Efficiency", "Smooth container movement ensures port operations stay fluid and reduces congestion."],
  ["Cost Control", "Efficient handling and timely retrieval help avoid storage surcharges, detention, and demurrage."],
  ["Supply Chain Continuity", "Drayage connects key stages in your cargo’s journey from vessel discharge to inland delivery."],
] as const;

const WHY_CHOOSE = [
  ["Port-to-Door and Door-to-Port Services", "Whether you’re importing or exporting, KST handles the seamless transport of containers between ports, ICDs, warehouses, and your project or customer site."],
  ["Licensed Terminal Operators & Port Access", "With established working relationships at major ports and terminals, we ensure priority access, faster clearance, and efficient handling of both FCL (Full Container Load) and LCL (Less than Container Load) shipments."],
  ["Modern Container Handling Equipment", "We utilize cranes, reach stackers, forklifts, and lift trucks for safe, fast loading and unloading of containers. Our operators are trained to handle various container types, including standard, flat rack, reefer, and tank containers."],
  ["Dedicated Drayage Fleet", "KST owns and operates a fleet of container trucks, chassis, and low-bed trailers for the reliable transport of 20ft, 40ft, and specialized containers across cities and border zones."],
  ["Customs-Linked Inland Movement", "We also support bonded drayage and customs-cleared transfers between ports and bonded warehouses or free zones, reducing downtime and regulatory friction."],
  ["24/7 Scheduling and Real-Time Tracking", "Our dispatch system allows flexible pick-up and drop-off times, while our real-time tracking tools give you full visibility into your container’s location and ETA."],
  ["Empty Container Return & Repositioning", "We manage the timely return of empty containers to designated depots, avoiding late charges and keeping your supply chain compliant and cost-effective."],
] as const;

const INDUSTRIES = [
  "Shipping Lines & NVOCCs",
  "Importers & Exporters (Retail, FMCG, Manufacturing)",
  "Oil & Gas Logistics",
  "Construction & Engineering Projects",
  "Government & Defense Cargo",
  "Maritime & Offshore Logistics",
] as const;

const GAINS = [
  "End-to-end container movement from vessel to destination",
  "Priority terminal handling and port coordination",
  "Accurate documentation and cargo monitoring",
  "Container stuffing, stripping, and repositioning support",
  "Seamless integration with warehousing and distribution",
  "Transparent pricing and full compliance with port rules",
] as const;

function ContainerHandlingDrayagePage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img src={containerImage.url} alt="Container Handling and Drayage service" className="absolute inset-0 h-full w-full object-cover" width={1920} height={1080} fetchPriority="high" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/70 to-foreground/25" />
          <div className={`${shell} relative py-16 sm:py-20 md:py-28`}>
            <Button asChild variant="link" className="h-auto p-0 text-background/70"><Link to="/logistics">Logistics services</Link></Button>
            <h1 className="mt-5 max-w-5xl break-words font-display text-4xl uppercase leading-tight sm:text-5xl md:text-6xl">Container Handling &amp; Drayage</h1>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <p className={`max-w-4xl ${body}`}>In the global shipping and logistics industry, the efficient movement of containers is essential for smooth supply chain operations. <strong>Container Handling and Drayage Services</strong> serve as the critical link between ports, terminals, warehouses, and distribution centers. At <strong>King Shipping Trading</strong>, we provide professional, reliable, and cost-effective container handling and drayage services that ensure your cargo moves swiftly and securely no matter the destination.</p>
          <img src={containerImage.url} alt="Original Container Handling and Drayage service photograph" className="mt-10 h-auto w-full" width={1920} height={1080} loading="lazy" />
          <p className={`mt-10 max-w-4xl ${body}`}><strong>Container handling</strong> refers to the loading, unloading, stacking, and transfer of containers at ports, terminals, and storage facilities. <strong>Drayage</strong> is the short-distance transport of full or empty containers, typically between the port and a nearby warehouse, freight terminal, or rail yard. Though often overlooked, this service is vital to maintaining delivery schedules and avoiding costly delays or port demurrage fees.</p>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} grid gap-8 py-12 sm:py-16 md:py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <h2 className={heading}>Why Container Handling &amp; Drayage Are Critical</h2>
            <ul className="space-y-6">
              {WHY_CRITICAL.map(([label, text]) => <li key={label} className="border-b border-border pb-6"><h3 className="font-display text-lg uppercase leading-tight">{label}</h3><p className={`mt-3 ${body}`}>{text}</p></li>)}
            </ul>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <h2 className={`${heading} max-w-4xl`}>Why You Should Work with King Shipping Trading</h2>
          <p className={`mt-6 max-w-4xl ${body}`}><strong>King Shipping Trading (KST)</strong> delivers dependable and fully-managed container handling and drayage services that connect your cargo to its next stop—fast, secure, and with complete visibility.</p>
          <ul className="mt-10">
            {WHY_CHOOSE.map(([label, text], index) => (
              <li key={label} className="grid gap-3 border-t border-border py-7 sm:gap-6 md:grid-cols-[auto_1fr_2fr] md:gap-10">
                <span className="font-display text-sm text-primary" aria-hidden>{String(index + 1).padStart(2, "0")}</span>
                <h3 className="break-words font-display text-lg uppercase leading-tight sm:text-xl">{label}</h3>
                <p className={body}>{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} grid gap-8 py-12 sm:py-16 md:py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <h2 className={heading}>Industries We Serve</h2>
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {INDUSTRIES.map((industry) => <li key={industry} className="border-b border-border pb-4 font-semibold">{industry}</li>)}
            </ul>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <h2 className={`${heading} max-w-4xl`}>Why Businesses Trust KST for Container Logistics</h2>
          <ul className="mt-8 space-y-4">
            {GAINS.map((gain) => (
              <li key={gain} className="flex items-start gap-3 border-b border-border pb-4">
                <Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden />
                <span className="font-semibold">{gain}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <p className={`max-w-4xl ${body}`}>Container handling and drayage may seem like short-distance tasks, but they are <strong>pivotal to your cargo’s timely and cost-efficient journey</strong>. With <strong>King Shipping Trading</strong>, you get a partner who understands the urgency, precision, and professionalism required to manage containers at scale—whether local or cross-border.</p>
          <Button asChild variant="link" className="mt-7 h-auto px-0"><Link to="/request">Request a service <ArrowRight aria-hidden /></Link></Button>
        </section>
      </main>
      <OilGasEnquiryForm service="Container Handling & Drayage" />
      <SiteFooter />
    </div>
  );
}
