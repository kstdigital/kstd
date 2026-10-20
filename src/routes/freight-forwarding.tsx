import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Button } from "@/components/ui/button";
import freightImage from "@/assets/site/freight-forwarding.jpg.asset.json";

const title = "Freight Forwarding — King Shipping Trading";
const description = "Freight forwarding services from King Shipping Trading: air, sea and land transport, customs clearance, documentation, cargo tracking and insurance.";

export const Route = createFileRoute("/freight-forwarding")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://kingshippingtradings.com/freight-forwarding" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/freight-forwarding" }],
  }),
  component: FreightForwardingPage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const heading = "break-words font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl";
const body = "text-base leading-relaxed text-muted-foreground";

const WHY_CHOOSE = [
  ["Global Reach", "Wide network of carriers and agents for air, sea, and land transport"],
  ["End-to-End Handling", "From pick-up to delivery, including customs clearance and documentation"],
  ["Custom Freight Solutions", "Tailored shipping routes, transit times, and pricing for different cargo types"],
  ["Expert Documentation", "Precise handling of Bills of Lading, airway bills, export/import permits, and certificates"],
  ["Real-Time Tracking", "Stay informed on your cargo’s status with live tracking updates"],
  ["Insurance & Risk Management", "Comprehensive cargo insurance to protect your investment"],
  ["Compliance-Focused", "Up-to-date with international trade regulations, reducing risk of delays or penalties"],
] as const;

function FreightForwardingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img src={freightImage.url} alt="Freight forwarding and cargo transport" className="absolute inset-0 h-full w-full object-cover" width={1920} height={687} fetchPriority="high" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/70 to-foreground/25" />
          <div className={`${shell} relative py-16 sm:py-20 md:py-28`}>
            <Button asChild variant="link" className="h-auto p-0 text-background/70"><Link to="/logistics">Logistics services</Link></Button>
            <h1 className="mt-5 max-w-5xl break-words font-display text-4xl uppercase leading-tight sm:text-5xl md:text-6xl">Freight Forwarding</h1>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <p className={`max-w-4xl ${body}`}>Freight forwarding is the backbone of international trade, ensuring that cargo is moved efficiently, securely, and cost-effectively across borders. It involves the coordination of shipping goods via air, sea, or land, managing documentation, customs, insurance, and the entire logistics chain. At <strong>King Shipping Trading</strong>, we specialize in delivering seamless freight forwarding services tailored to your business needs.</p>
          <img src={freightImage.url} alt="Original Freight Forwarding service photograph" className="mt-10 h-auto w-full" width={1920} height={687} loading="lazy" />
          <p className={`mt-10 max-w-4xl ${body}`}>Freight forwarding is the process of organizing shipments from origin to destination using one or multiple transport modes. A freight forwarder acts as an intermediary between the shipper and carriers, handling every detail of the shipping process to ensure smooth delivery.</p>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} grid gap-8 py-12 sm:py-16 md:py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <h2 className={heading}>Why Freight Forwarding Matters</h2>
            <ul className={`list-disc space-y-4 pl-5 ${body}`}>
              {['Ensures timely delivery of goods globally', 'Reduces shipping risks and complexities', 'Streamlines customs and regulatory compliance', 'Optimizes logistics costs and efficiency'].map(item => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <h2 className={`${heading} max-w-4xl`}>Why You Should Work with King Shipping Trading</h2>
          <p className={`mt-6 max-w-4xl ${body}`}><strong>King Shipping Trading (KST)</strong> brings decades of experience, global partnerships, and operational excellence to freight forwarding. Here’s why businesses trust us:</p>
          <ul className="mt-10">
            {WHY_CHOOSE.map(([label, text], index) => (
              <li key={label} className="grid gap-3 border-t border-border py-7 sm:gap-6 md:grid-cols-[auto_1fr_2fr] md:gap-10">
                <span className="font-display text-sm text-primary" aria-hidden>{String(index + 1).padStart(2, "0")}</span>
                <h3 className="break-words font-display text-lg uppercase leading-tight sm:text-xl">{label}:</h3>
                <p className={body}>{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} grid gap-8 py-12 sm:py-16 md:py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <h2 className={heading}>Industries We Support</h2>
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">{['Oil & Gas', 'Construction & Engineering', 'FMCG & Retail', 'Industrial Equipment', 'Government & NGO Logistics', 'Maritime & Offshore Supplies'].map(industry => <li key={industry} className="border-b border-border pb-4 font-semibold">{industry}</li>)}</ul>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <p className={`max-w-4xl ${body}`}>In global logistics, freight forwarding is not just about moving goods—it’s about delivering <strong>trust, speed, and precision</strong>. With <strong>King Shipping Trading</strong>, you’re not just shipping cargo, you’re gaining a partner committed to delivering value at every mile.</p>
          <Button asChild variant="link" className="mt-7 h-auto px-0"><Link to="/request">Request a service <ArrowRight aria-hidden /></Link></Button>
        </section>
      </main>
      <OilGasEnquiryForm service="Freight Forwarding" />
      <SiteFooter />
    </div>
  );
}