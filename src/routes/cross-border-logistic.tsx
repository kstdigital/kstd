import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Button } from "@/components/ui/button";
import crossBorderImage from "@/assets/site/cross-border-logistics.jpg.asset.json";

const title = "Cross-Border Logistics — King Shipping Trading";
const description = "Cross-border logistics from King Shipping Trading: customs clearance across borders, multimodal transport, bonded transit, border tracking and ECOWAS route coordination.";

export const Route = createFileRoute("/cross-border-logistic")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://kingshippingtradings.com/cross-border-logistic" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/cross-border-logistic" }],
  }),
  component: CrossBorderLogisticsPage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const heading = "break-words font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl";
const body = "text-base leading-relaxed text-muted-foreground";

const INCLUDES = [
  "Export and import documentation",
  "Customs clearance and regulatory compliance",
  "Transportation via land, air, or sea",
  "Duties, taxes, and trade agreement management",
  "Border coordination and delivery to inland destinations",
] as const;

const WHY_IT_MATTERS = [
  ["Global Market Access", "Enables businesses to reach new customers and expand trade opportunities."],
  ["Customs Compliance", "Avoids penalties and delays through accurate documentation and classification."],
  ["Cost Optimization", "Minimizes overhead by selecting efficient routes, consolidating cargo, and leveraging trade agreements."],
  ["Supply Chain Continuity", "Ensures reliable movement of goods even across complex geopolitical or regulatory landscapes."],
] as const;

const WHY_CHOOSE = [
  ["Extensive Cross-Border Experience", "We manage cargo movements across Africa, Europe, Asia, and the Middle East—handling complex regional regulations, security protocols, and documentation requirements with ease."],
  ["Customs Expertise Across Borders", "Our in-house customs experts handle both import and export clearance, ensuring compliance with local regulations, HS code classification, and duty management in every country your cargo passes through."],
  ["Seamless Multimodal Transport", "KST combines road, rail, sea, and air transportation to create the most efficient routes—ensuring timely delivery across borders, including landlocked or remote destinations."],
  ["Real-Time Tracking & Border Visibility", "With our technology-backed systems, you get real-time updates on your cargo status, border entries, inspection events, and estimated arrival times."],
  ["Support for Trade Agreements and Duty Optimization", "We help clients leverage bilateral or regional trade agreements (like ECOWAS, AfCFTA, EU-EPA) to minimize tariffs and optimize their import/export processes."],
  ["Bonded Cargo and Inland Clearance Options", "KST offers bonded transit, allowing your goods to move across borders without paying customs duties immediately—ideal for deferred clearance or in-transit cargo."],
  ["Cross-Docking and Border Warehouse Solutions", "Need to reload or break down shipments at the border? Our cross-docking services ensure quick turnaround, while our partner facilities allow for temporary storage when needed."],
] as const;

const ROUTES = [
  "Nigeria ↔ Ghana",
  "Nigeria ↔ Benin Republic",
  "Nigeria ↔ Cameroon & Central Africa",
  "ECOWAS intra-regional shipments",
  "MENA, Asia & Europe imports and exports via ports",
] as const;

const INDUSTRIES = [
  "Oil & Gas (equipment, tools, spare parts)",
  "Construction (machinery, steel, site materials)",
  "Retail & FMCG (imported consumer goods)",
  "Maritime (vessel supplies, repair kits, marine components)",
  "Government & NGO Logistics",
  "Manufacturing & Industrial Exports",
] as const;

const GAINS = [
  "Local and international compliance expertise",
  "End-to-end cargo visibility and control",
  "Fast clearance and reduced border delays",
  "Cargo security across high-risk zones",
  "Consolidation and deconsolidation options",
  "Experienced multilingual coordination team",
] as const;

function CrossBorderLogisticsPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img src={crossBorderImage.url} alt="Cross-Border Logistics service" className="absolute inset-0 h-full w-full object-cover" width={1920} height={1080} fetchPriority="high" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/70 to-foreground/25" />
          <div className={`${shell} relative py-16 sm:py-20 md:py-28`}>
            <Button asChild variant="link" className="h-auto p-0 text-background/70"><Link to="/logistics">Logistics services</Link></Button>
            <h1 className="mt-5 max-w-5xl break-words font-display text-4xl uppercase leading-tight sm:text-5xl md:text-6xl">Cross-Border Logistics</h1>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <p className={`max-w-4xl ${body}`}>As global trade continues to expand, the need for <strong>efficient, compliant, and reliable cross-border logistics</strong> has become more essential than ever. Whether you’re moving goods between neighboring countries or across continents, navigating the complex web of customs regulations, documentation, and multi-modal transport routes can be challenging. That’s where <strong>King Shipping Trading</strong> comes in offering seamless cross-border logistics solutions that connect your business to global markets with speed, accuracy, and confidence.</p>
          <img src={crossBorderImage.url} alt="Original Cross-Border Logistics service photograph" className="mt-10 h-auto w-full" width={1920} height={1080} loading="lazy" />
          <p className={`mt-10 max-w-4xl ${body}`}>Cross-border logistics involves the planning, movement, and coordination of goods across international borders. It includes:</p>
          <ul className="mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {INCLUDES.map((item) => <li key={item} className="border-b border-border pb-4 font-semibold">{item}</li>)}
          </ul>
          <p className={`mt-10 max-w-4xl ${body}`}>Efficient cross-border logistics ensures that goods flow smoothly between countries, avoiding costly delays, fines, or seizures.</p>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} grid gap-8 py-12 sm:py-16 md:py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <h2 className={heading}>Why Cross-Border Logistics Matters</h2>
            <ul className="space-y-6">
              {WHY_IT_MATTERS.map(([label, text]) => <li key={label} className="border-b border-border pb-6"><h3 className="font-display text-lg uppercase leading-tight">{label}</h3><p className={`mt-3 ${body}`}>{text}</p></li>)}
            </ul>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <h2 className={`${heading} max-w-4xl`}>Why You Should Work with King Shipping Trading</h2>
          <p className={`mt-6 max-w-4xl ${body}`}>At <strong>King Shipping Trading (KST)</strong>, we specialize in managing the end-to-end journey of your goods across borders— <strong>from origin to destination</strong>, and everything in between.</p>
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
            <h2 className={heading}>Common Cross-Border Routes We Handle</h2>
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {ROUTES.map((route) => <li key={route} className="border-b border-border pb-4 font-semibold">{route}</li>)}
            </ul>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <div className="grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <h2 className={heading}>Industries We Serve</h2>
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {INDUSTRIES.map((industry) => <li key={industry} className="border-b border-border pb-4 font-semibold">{industry}</li>)}
            </ul>
          </div>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} py-12 sm:py-16 md:py-20`}>
            <h2 className={`${heading} max-w-4xl`}>Why Clients Trust King Shipping Trading for Cross-Border Logistics</h2>
            <ul className="mt-8 space-y-4">
              {GAINS.map((gain) => (
                <li key={gain} className="flex items-start gap-3 border-b border-border pb-4">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden />
                  <span className="font-semibold">{gain}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <p className={`max-w-4xl ${body}`}>Cross border logistics is not just about moving goods between countries—it’s about <strong>building trust, reducing friction, and unlocking new market potential</strong>. With <strong>King Shipping Trading</strong>, you get a logistics partner who understands the technical, legal, and operational demands of international transport—and delivers solutions that work.</p>
          <Button asChild variant="link" className="mt-7 h-auto px-0"><Link to="/request">Request a service <ArrowRight aria-hidden /></Link></Button>
        </section>
      </main>
      <OilGasEnquiryForm service="Cross-Border Logistic" />
      <SiteFooter />
    </div>
  );
}
