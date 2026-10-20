import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Button } from "@/components/ui/button";
import consultingImage from "@/assets/site/logistics-consulting.jpg.asset.json";

const title = "Logistics Consulting — King Shipping Trading";
const description = "Logistics consulting from King Shipping Trading: supply chain strategy, freight cost reduction, customs and trade compliance, warehouse planning and technology integration.";

export const Route = createFileRoute("/logistics-consulting")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://kingshippingtradings.com/logistics-consulting" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/logistics-consulting" }],
  }),
  component: LogisticsConsultingPage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const heading = "break-words font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl";
const body = "text-base leading-relaxed text-muted-foreground";

const INCLUDES = [
  "Supply chain and logistics strategy development",
  "Route and mode optimization",
  "Freight cost analysis and reduction",
  "Customs and compliance advisory",
  "Warehouse and inventory planning",
  "Process automation and technology integration",
  "Risk assessment and contingency planning",
] as const;

const WHY_IT_MATTERS = [
  ["Reduces Costs", "Identifies inefficiencies, minimizes unnecessary spending, and streamlines supply chain operations."],
  ["Improves Performance", "Enhances delivery speed, inventory accuracy, and overall customer satisfaction."],
  ["Ensures Compliance", "Keeps your operations aligned with local and international laws, customs, and trade regulations."],
  ["Future-Proofs Operations", "Prepares your logistics systems to adapt to future growth, crises, or market shifts."],
] as const;

const WHY_CHOOSE = [
  ["Decades of Field Experience", "We bring real-world knowledge from executing logistics projects across oil & gas, construction, marine, manufacturing, and international trade sectors. Our team understands what works—and what doesn’t—on the ground."],
  ["End-to-End Supply Chain Analysis", "We assess every point in your logistics chain—from procurement and warehousing to distribution and last-mile delivery—offering holistic strategies that deliver measurable improvements."],
  ["Customs, Trade & Regulatory Expertise", "KST provides deep insights into import/export compliance, trade agreements, HS code classification, and customs optimization—critical for businesses moving cargo across borders."],
  ["Technology Integration Support", "From inventory systems and real-time tracking tools to ERP and automation solutions, we help businesses adopt the right logistics technologies to increase visibility and operational control."],
  ["Tailored Optimization Plans", "We don’t believe in one-size-fits-all. KST delivers tailored blueprints that align with your industry demands, budget, and long-term goals—whether you’re scaling up or restructuring."],
  ["Training & Change Management", "We guide your team through the implementation of new systems and processes with hands-on training, documentation, and support to ensure smooth transitions and lasting improvements."],
] as const;

const CLIENTS = [
  "Companies expanding regionally or internationally",
  "Importers/exporters needing compliance and cost reduction",
  "Construction and energy firms with large-scale project logistics",
  "Retailers and FMCG companies requiring route and inventory optimization",
  "Maritime and offshore firms seeking port-to-site delivery improvements",
  "Government agencies and NGOs handling relief and infrastructure cargo",
] as const;

const CORE_SERVICES = [
  "Supply Chain Strategy Design",
  "Freight Route & Carrier Optimization",
  "Warehouse & Inventory Management Consulting",
  "Project Cargo Planning & Execution Advisory",
  "Cross-Border Logistics Mapping & Risk Mitigation",
  "Customs, Tax, and Trade Compliance Advisory",
  "Technology Implementation Planning (TMS, WMS, ERP)",
  "Emergency & Crisis Logistics Planning",
] as const;

const GAINS = [
  "Practical, real-world solutions — not just theories",
  "Integrated consulting + execution (we can implement what we advise)",
  "Industry-specific logistics insights",
  "Access to global logistics networks",
  "Proven track record in reducing costs and improving delivery KPIs",
  "Personalized approach with dedicated consulting support",
] as const;

function LogisticsConsultingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img src={consultingImage.url} alt="Logistics Consulting service" className="absolute inset-0 h-full w-full object-cover" width={1920} height={1080} fetchPriority="high" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/70 to-foreground/25" />
          <div className={`${shell} relative py-16 sm:py-20 md:py-28`}>
            <Button asChild variant="link" className="h-auto p-0 text-background/70"><Link to="/logistics">Logistics services</Link></Button>
            <h1 className="mt-5 max-w-5xl break-words font-display text-4xl uppercase leading-tight sm:text-5xl md:text-6xl">Logistics Consulting</h1>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <p className={`max-w-4xl ${body}`}>In today’s competitive global economy, logistics is more than just transportation—it’s a strategic tool that can drive efficiency, reduce costs, and accelerate growth. However, managing a complex supply chain requires deep industry knowledge, practical experience, and the ability to adapt quickly to changing environments. That’s where <strong>Logistics Consulting</strong> comes in. At <strong>King Shipping Trading</strong>, we offer expert logistics consulting services designed to help your business streamline operations, overcome challenges, and make smarter decisions across the entire logistics lifecycle.</p>
          <img src={consultingImage.url} alt="Original Logistics Consulting service photograph" className="mt-10 h-auto w-full" width={1920} height={1080} loading="lazy" />
          <p className={`mt-10 max-w-4xl ${body}`}><strong>Logistics consulting</strong> is the process of analyzing, evaluating, and improving a company’s supply chain and transportation systems. The goal is to enhance performance, reduce waste, and improve delivery outcomes. It includes:</p>
          <ul className="mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {INCLUDES.map((item) => <li key={item} className="border-b border-border pb-4 font-semibold">{item}</li>)}
          </ul>
          <p className={`mt-10 max-w-4xl ${body}`}>Whether you’re launching a new operation, expanding into new markets, or solving specific logistics bottlenecks, consulting services provide a roadmap for smarter and faster logistics.</p>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} grid gap-8 py-12 sm:py-16 md:py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <h2 className={heading}>Why Logistics Consulting Matters</h2>
            <ul className="space-y-6">
              {WHY_IT_MATTERS.map(([label, text]) => <li key={label} className="border-b border-border pb-6"><h3 className="font-display text-lg uppercase leading-tight">{label}</h3><p className={`mt-3 ${body}`}>{text}</p></li>)}
            </ul>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <h2 className={`${heading} max-w-4xl`}>Why You Should Work with King Shipping Trading for Logistics Consulting</h2>
          <p className={`mt-6 max-w-4xl ${body}`}>At <strong>King Shipping Trading (KST)</strong>, we don’t offer generic advice—we <strong>design custom solutions</strong> based on your unique goals, industry, and operational needs. Here’s what sets us apart:</p>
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
            <h2 className={heading}>Types of Clients We Serve</h2>
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {CLIENTS.map((client) => <li key={client} className="border-b border-border pb-4 font-semibold">{client}</li>)}
            </ul>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <div className="grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <h2 className={heading}>Our Core Logistics Consulting Services Include:</h2>
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {CORE_SERVICES.map((service) => <li key={service} className="border-b border-border pb-4 font-semibold">{service}</li>)}
            </ul>
          </div>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} py-12 sm:py-16 md:py-20`}>
            <h2 className={`${heading} max-w-4xl`}>Why Clients Choose King Shipping Trading</h2>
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
          <p className={`max-w-4xl ${body}`}>Logistics challenges require smart solutions—and smart solutions begin with expert advice. Whether you’re moving goods across cities or continents, <strong>King Shipping Trading’s logistics consulting services</strong> will help you build a <strong>stronger, faster, and more cost-effective supply chain</strong>. We analyze your needs, design custom strategies, and support you through every stage of implementation.</p>
          <Button asChild variant="link" className="mt-7 h-auto px-0"><Link to="/request">Request a service <ArrowRight aria-hidden /></Link></Button>
        </section>
      </main>
      <OilGasEnquiryForm service="Logistics Consulting" />
      <SiteFooter />
    </div>
  );
}
