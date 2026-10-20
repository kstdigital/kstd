import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, X } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Button } from "@/components/ui/button";
import customsImage from "@/assets/site/customs-clearance.jpg.asset.json";

const description = "Customs clearance from King Shipping Trading: import and export documentation, regulatory compliance, duties, inspections and cargo release.";

export const Route = createFileRoute("/customs-clearance")({
  head: () => ({
    meta: [
      { title: "Customs Clearance — King Shipping Trading" },
      { name: "description", content: description },
      { property: "og:title", content: "Customs Clearance — King Shipping Trading" },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://kingshippingtradings.com/customs-clearance" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/customs-clearance" }],
  }),
  component: CustomsClearancePage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const heading = "break-words font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl";
const body = "text-base leading-relaxed text-muted-foreground";

const STEPS = [
  ["Documentation Preparation", "Includes invoices, packing lists, bills of lading, certificates of origin, and licenses."],
  ["Customs Filing", "Submission of required documents to the relevant customs authorities for assessment."],
  ["Duty and Tax Payment", "Accurate calculation and payment of applicable duties and VAT based on the classification of goods."],
  ["Inspection and Release", "Physical examination (if flagged) and final clearance for release or onward transport."],
] as const;

const BENEFITS = [
  ["Regulatory Compliance", "Ensures your business stays on the right side of the law."],
  ["Cost Management", "Avoids penalties, delays, and demurrage fees."],
  ["Time Efficiency", "Speeds up supply chains with faster border processing."],
  ["Trade Facilitation", "Makes cross-border operations smoother and more predictable."],
] as const;

const WHY_CHOOSE = [
  ["Experienced Customs Brokers", "KST employs licensed customs experts who understand the complexities of international trade regulations across various countries and regions. They ensure your goods are classified and declared correctly saving you time and money."],
  ["End-to-End Customs Support", "From document preparation to final release, KST manages the entire clearance process for both imports and exports, ensuring compliance with all regulatory standards."],
  ["Strong Government & Port Relationships", "With years of active service in key ports and terminals across Africa, Asia, Europe, and beyond, KST has established solid working relationships with customs officials and port authorities—helping to resolve issues swiftly and efficiently."],
  ["Speed and Accuracy", "KST’s team ensures all documentation is accurate and submitted promptly, reducing the risk of shipment delays or rejections."],
  ["Tailored Compliance Solutions", "Each shipment is different. Whether you’re shipping oil tools, machinery, perishables, or construction materials, KST offers customs solutions that match the nature of your goods and industry-specific regulations."],
  ["Technology-Driven Processes", "KST uses advanced logistics platforms and clearance tracking tools to keep you informed at every stage—from documentation to cargo release."],
] as const;

function ArticleRows({ items }: { items: readonly (readonly [string, string])[] }) {
  return <ol className="mt-10">{items.map(([title, text], index) => (
    <li key={title} className="grid gap-3 border-t border-border py-7 sm:gap-6 md:grid-cols-[auto_1fr_2fr] md:gap-10">
      <span className="font-display text-sm text-primary" aria-hidden>{String(index + 1).padStart(2, "0")}</span>
      <h3 className="break-words font-display text-lg uppercase leading-tight sm:text-xl">{title}</h3>
      <p className={body}>{text}</p>
    </li>
  ))}</ol>;
}

function CustomsClearancePage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img src={customsImage.url} alt="Customs clearance and cargo documentation" className="absolute inset-0 h-full w-full object-cover" width={1920} height={687} fetchPriority="high" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/70 to-foreground/25" />
          <div className={`${shell} relative py-16 sm:py-20 md:py-28`}>
            <Button asChild variant="link" className="h-auto p-0 text-background/70"><Link to="/logistics">Logistics services</Link></Button>
            <h1 className="mt-5 max-w-5xl break-words font-display text-4xl uppercase leading-tight sm:text-5xl md:text-6xl">Customs Clearance</h1>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <p className={`max-w-4xl ${body}`}>In international trade, <strong>customs clearance</strong> is a critical checkpoint that can either smoothen or disrupt the flow of goods across borders. It’s a complex process involving documentation, regulatory compliance, duties, taxes, and inspections. For businesses engaged in global commerce, partnering with an experienced logistics provider like <strong>King Shipping Trading</strong> ensures your cargo moves efficiently, legally, and without costly delays.</p>
          <img src={customsImage.url} alt="Original Customs Clearance service photograph" className="mt-10 h-auto w-full" width={1920} height={687} loading="lazy" />
          <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <h2 className={heading}>What is Customs Clearance in Logistics?</h2>
            <div className={`space-y-5 ${body}`}>
              <p>Customs clearance is the official process of moving goods through customs authorities so they can enter or leave a country. It involves:</p>
              <ul className="list-disc space-y-3 pl-5">
                {['Preparing and submitting import/export documents', 'Paying duties, tariffs, and taxes', 'Ensuring compliance with country-specific trade regulations', 'Coordinating inspections or audits when required'].map(item => <li key={item}>{item}</li>)}
              </ul>
              <p>Delays or errors in customs clearance can lead to storage penalties, shipment seizures, or legal issues, affecting both timelines and profitability.</p>
            </div>
          </div>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} py-12 sm:py-16 md:py-20`}>
            <h2 className={`${heading} max-w-4xl`}>Key Steps in the Customs Clearance Process</h2>
            <ArticleRows items={STEPS} />
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <h2 className={`${heading} max-w-4xl`}>Why Customs Clearance is Crucial in Logistics</h2>
          <ul className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2">{BENEFITS.map(([title, text]) => <li key={title} className={`border-t border-border pt-5 ${body}`}><strong className="text-foreground">{title}</strong>: {text}</li>)}</ul>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} py-12 sm:py-16 md:py-20`}>
            <h2 className={`${heading} max-w-4xl`}>Why You Should Work With King Shipping Trading</h2>
            <p className={`mt-6 max-w-4xl ${body}`}>When it comes to customs clearance, experience, local knowledge, and attention to detail make all the difference. Here’s how <strong>King Shipping Trading (KST)</strong> delivers unmatched value:</p>
            <ArticleRows items={WHY_CHOOSE} />
          </div>
        </section>

        <section className={`${shell} grid gap-8 py-12 sm:py-16 md:py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
          <h2 className={heading}>Industries We Serve with Customs Solutions</h2>
          <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">{['Oil & Gas', 'Construction and Engineering', 'Maritime and Shipping', 'Government and Defense', 'Manufacturing and Retail', 'Humanitarian and NGO Relief Cargo'].map(industry => <li key={industry} className="border-b border-border pb-4 font-semibold">{industry}</li>)}</ul>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} grid gap-8 py-12 sm:py-16 md:py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <h2 className={heading}>What You Avoid by Working with KST</h2>
            <div>
              <ul className="space-y-5">{['Penalties from misclassification or false declarations', 'Shipment delays from incomplete documents', 'Customs seizure or fines due to non-compliance', 'Wasted resources due to unclear clearance procedures'].map(item => <li key={item} className={`flex items-start gap-3 ${body}`}><X className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden /><span>{item}</span></li>)}</ul>
              <p className={`mt-8 ${body}`}>With <strong>King Shipping Trading</strong>, you avoid the pitfalls and move your goods with peace of mind.</p>
            </div>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <p className={`max-w-4xl ${body}`}>Customs clearance is not just paperwork—it’s a vital element of international logistics that can impact your entire supply chain. By partnering with <strong>King Shipping Trading</strong>, you gain a reliable logistics ally that ensures your cargo clears borders smoothly, legally, and efficiently.</p>
          <Button asChild variant="link" className="mt-7 h-auto px-0"><Link to="/request">Request a service <ArrowRight aria-hidden /></Link></Button>
        </section>
      </main>
      <OilGasEnquiryForm service="Customs Clearance" />
      <SiteFooter />
    </div>
  );
}