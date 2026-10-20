import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Button } from "@/components/ui/button";
import cargoImage from "@/assets/site/cargo-consolidation.jpg.asset.json";

const title = "Cargo Consolidation — King Shipping Trading";
const description = "Cargo consolidation from King Shipping Trading: groupage and less-than-container-load shipping, packing, customs clearance and end-to-end cargo handling.";

export const Route = createFileRoute("/cargo-consolidation")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://kingshippingtradings.com/cargo-consolidation" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/cargo-consolidation" }],
  }),
  component: CargoConsolidationPage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const heading = "break-words font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl";
const body = "text-base leading-relaxed text-muted-foreground";

const BENEFITS = [
  ["Cost Savings", "You only pay for the space your cargo occupies no need to cover the cost of a full container."],
  ["Improved Efficiency", "Consolidated cargo reduces transit frequency by grouping shipments, which improves container utilization and lowers per-unit shipping cost."],
  ["Customs Simplification", "Grouped shipments can be processed together, reducing paperwork and improving the speed of clearance."],
  ["Reduced Risk of Damage", "Consolidation involves professional packing and container optimization, reducing movement and risk inside containers."],
  ["Scalable Logistics", "Small to mid-size businesses can enjoy international logistics services without committing to full-container volume."],
] as const;

const WHY_CHOOSE = [
  ["Strategic Consolidation Hubs", "We operate from major consolidation hubs across key ports and airports, enabling us to group cargo efficiently and dispatch on optimized routes. This leads to faster transit and lower costs."],
  ["Multi-Origin Consolidation", "Whether your suppliers are in different cities or countries, KST can gather cargo from multiple points and consolidate them into one shipment. Perfect for importers managing a complex supply chain."],
  ["End-to-End Handling", "From supplier pickup to final destination delivery, we manage the full logistics journey. That includes inland transportation, warehouse storage, packing, documentation, and final delivery."],
  ["Custom Packing & Palletization", "To ensure safety and space efficiency, our team carefully repacks and arranges cargo using industry-standard methods for stacking, securing, and labeling."],
  ["Advanced Tracking & Visibility", "You’ll know exactly where your cargo is at all times. Our real-time tracking tools give you peace of mind throughout the transit process."],
  ["Customs & Regulatory Compliance", "KST handles documentation and customs clearance for each shipment within the consolidated load, ensuring legal and seamless movement across borders."],
  ["Flexible Delivery Options", "We can deliver consolidated cargo to one final destination or deconsolidate and distribute to multiple recipients—based on your exact business needs."],
] as const;

function CargoConsolidationPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img src={cargoImage.url} alt="Cargo Consolidation service" className="absolute inset-0 h-full w-full object-cover" width={1920} height={687} fetchPriority="high" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/70 to-foreground/25" />
          <div className={`${shell} relative py-16 sm:py-20 md:py-28`}>
            <Button asChild variant="link" className="h-auto p-0 text-background/70"><Link to="/logistics">Logistics services</Link></Button>
            <h1 className="mt-5 max-w-5xl break-words font-display text-4xl uppercase leading-tight sm:text-5xl md:text-6xl">Cargo Consolidation</h1>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <p className={`max-w-4xl ${body}`}>In international logistics, businesses are constantly looking for ways to reduce costs, optimize space, and improve delivery timelines. <strong>Cargo consolidation</strong>—the process of combining multiple smaller shipments into a single container is one of the most effective solutions. At <strong>King Shipping Trading</strong>, we specialize in professionally managing consolidated shipments to help clients lower freight costs, streamline customs processing, and deliver with confidence.</p>
          <img src={cargoImage.url} alt="Original Cargo Consolidation service photograph" className="mt-10 h-auto w-full" width={1920} height={687} loading="lazy" />
          <p className={`mt-10 max-w-4xl ${body}`}>Cargo consolidation (also called <strong>groupage</strong> or <strong>LCL – Less than Container Load</strong> shipping) is the practice of bundling cargo from multiple suppliers or customers into one full shipping container or transport unit. It’s ideal for businesses that don’t have enough goods to fill a full container (FCL) but still want the benefits of international shipping without overpaying.</p>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} grid gap-8 py-12 sm:py-16 md:py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <h2 className={heading}>Why Cargo Consolidation Matters in Logistics</h2>
            <ul className="space-y-6">
              {BENEFITS.map(([label, text]) => <li key={label} className="border-b border-border pb-6"><h3 className="font-display text-lg uppercase leading-tight">{label}</h3><p className={`mt-3 ${body}`}>{text}</p></li>)}
            </ul>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <h2 className={`${heading} max-w-4xl`}>Why You Should Work with King Shipping Trading for Cargo Consolidation</h2>
          <p className={`mt-6 max-w-4xl ${body}`}>At <strong>King Shipping Trading (KST)</strong>, we make consolidation not just possible—but <strong>easy, secure, and reliable</strong>. Here’s how we deliver maximum value:</p>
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
            <h2 className={heading}>Who Benefits from Cargo Consolidation?</h2>
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">{['Importers/Exporters with Small or Medium-Sized Shipments', 'Retailers and E-commerce Businesses', 'Construction or Oil & Gas Companies Shipping Components or Equipment', 'NGOs or Government Agencies with Multiple Cargo Sources', 'Manufacturers Sourcing from Multiple Suppliers'].map(industry => <li key={industry} className="border-b border-border pb-4 font-semibold">{industry}</li>)}</ul>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <p className={`max-w-4xl ${body}`}>In a global shipping landscape where costs, timing, and control are critical, <strong>cargo consolidation is a smart logistics strategy</strong> and <strong>King Shipping Trading</strong> is the ideal partner to execute it effectively. Whether you ship occasionally or regularly, we help you save money, stay compliant, and deliver goods reliably.</p>
          <Button asChild variant="link" className="mt-7 h-auto px-0"><Link to="/request">Request a service <ArrowRight aria-hidden /></Link></Button>
        </section>
      </main>
      <OilGasEnquiryForm service="Cargo Consolidation" />
      <SiteFooter />
    </div>
  );
}