import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Button } from "@/components/ui/button";
import distributionImage from "@/assets/site/distribution-services.jpg.asset.json";

const title = "Distribution Services — King Shipping Trading";
const description = "Distribution services from King Shipping Trading: nationwide and regional delivery, order fulfillment, route optimization, real-time tracking and reverse logistics.";

export const Route = createFileRoute("/distribution-services")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://kingshippingtradings.com/distribution-services" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/distribution-services" }],
  }),
  component: DistributionServicesPage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const heading = "break-words font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl";
const body = "text-base leading-relaxed text-muted-foreground";

const INCLUDES = [
  "Inventory dispatch",
  "Order fulfillment",
  "Route planning and delivery",
  "Reverse logistics (returns)",
  "Documentation and POD (Proof of Delivery) management",
] as const;

const WHY_IT_MATTERS = [
  ["Faster Order Fulfillment", "Timely deliveries keep your customers satisfied and operations running."],
  ["Reduced Costs", "Efficient routing and consolidation reduce fuel, manpower, and transport expenses."],
  ["Real-Time Control", "Technology-enabled distribution improves tracking, delivery confirmation, and supply chain visibility."],
  ["Scalable Growth", "Businesses can expand regionally or globally with a strong distribution network in place."],
] as const;

const WHY_CHOOSE = [
  ["Nationwide & Regional Delivery Network", "With a strong presence across Nigeria and access to regional routes across Africa, KST can distribute your products to even the most remote destinations."],
  ["Integrated with Warehousing & Freight Services", "Our distribution is fully integrated with our warehousing, freight forwarding, and customs clearance operations—delivering seamless logistics from start to finish."],
  ["Real-Time Tracking & Digital POD", "All deliveries are tracked in real-time, with digital Proof of Delivery and notifications—so you always know when your cargo arrives."],
  ["Route Optimization & Load Consolidation", "We plan and consolidate deliveries based on location and volume—cutting down time and fuel costs while improving delivery performance."],
  ["Fleet Management & Professional Drivers", "Our modern fleet includes vans, trucks, flatbeds, and low loaders, operated by experienced, uniformed drivers who handle cargo with care and professionalism."],
  ["Customized Delivery Schedules", "We provide same-day, next-day, and scheduled deliveries, depending on the urgency and service type—whether it’s just-in-time for construction or routine retail replenishment."],
  ["Reverse Logistics & Returns Management", "Need to handle product returns or damaged goods? KST manages reverse logistics efficiently, keeping your supply chain in motion."],
] as const;

const INDUSTRIES = [
  "Construction & Engineering (building materials, tools, equipment)",
  "Oil & Gas (field supply, tools, spares)",
  "Retail & FMCG (product distribution to stores and resellers)",
  "Manufacturing (raw material and finished goods dispatch)",
  "E-commerce (last-mile B2C deliveries and order fulfillment)",
  "Maritime & Offshore (dockside delivery of ship spares and provisions)",
] as const;

const GAINS = [
  "Reliable, on-time delivery network",
  "Integrated logistics services from a single provider",
  "Transparent communication & tracking",
  "Lower transport and handling costs",
  "Flexible distribution across sectors",
  "Scalable for seasonal or project-based needs",
] as const;

function DistributionServicesPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img src={distributionImage.url} alt="Distribution Services" className="absolute inset-0 h-full w-full object-cover" width={1920} height={1080} fetchPriority="high" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/70 to-foreground/25" />
          <div className={`${shell} relative py-16 sm:py-20 md:py-28`}>
            <Button asChild variant="link" className="h-auto p-0 text-background/70"><Link to="/logistics">Logistics services</Link></Button>
            <h1 className="mt-5 max-w-5xl break-words font-display text-4xl uppercase leading-tight sm:text-5xl md:text-6xl">Distribution Services</h1>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <p className={`max-w-4xl ${body}`}>In a competitive and fast-moving global economy, <strong>distribution services</strong> are the final link between your product and your customer. Whether you’re delivering to retail outlets, construction sites, factories, or end-users, efficient distribution ensures your goods arrive <strong>on time, in full, and in perfect condition</strong>. At <strong>King Shipping Trading</strong>, we provide tailored, tech-driven distribution solutions that help businesses manage demand, reduce delivery costs, and improve supply chain visibility.</p>
          <img src={distributionImage.url} alt="Original Distribution Services photograph" className="mt-10 h-auto w-full" width={1920} height={1080} loading="lazy" />
          <p className={`mt-10 max-w-4xl ${body}`}>Distribution services involve the <strong>strategic movement, handling, and delivery</strong> of goods from a central storage facility (like a warehouse or port) to various end points—be it customers, retail stores, industrial sites, or regional distribution hubs. It includes:</p>
          <ul className="mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {INCLUDES.map((item) => <li key={item} className="border-b border-border pb-4 font-semibold">{item}</li>)}
          </ul>
          <p className={`mt-10 max-w-4xl ${body}`}>Effective distribution bridges the gap between storage and consumption, ensuring goods flow smoothly from origin to destination.</p>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} grid gap-8 py-12 sm:py-16 md:py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <h2 className={heading}>Why Distribution Services Matter</h2>
            <ul className="space-y-6">
              {WHY_IT_MATTERS.map(([label, text]) => <li key={label} className="border-b border-border pb-6"><h3 className="font-display text-lg uppercase leading-tight">{label}</h3><p className={`mt-3 ${body}`}>{text}</p></li>)}
            </ul>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <h2 className={`${heading} max-w-4xl`}>Why You Should Work with King Shipping Trading for Distribution</h2>
          <p className={`mt-6 max-w-4xl ${body}`}>At <strong>King Shipping Trading (KST)</strong>, our distribution solutions are not one-size-fits-all. We <strong>customize every delivery plan</strong> based on the nature of your goods, business model, location, and urgency. Here’s what makes us the go-to choice:</p>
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
            <h2 className={heading}>Industries We Support</h2>
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {INDUSTRIES.map((industry) => <li key={industry} className="border-b border-border pb-4 font-semibold">{industry}</li>)}
            </ul>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <h2 className={`${heading} max-w-4xl`}>Why Businesses Choose KST for Distribution</h2>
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
          <p className={`max-w-4xl ${body}`}>In logistics, distribution is the <strong>engine that drives customer satisfaction and operational success</strong>. With <strong>King Shipping Trading</strong>, your business gets a dependable partner capable of managing daily delivery demands, large-scale dispatches, and complex multi-drop logistics with the highest level of service and control.</p>
          <Button asChild variant="link" className="mt-7 h-auto px-0"><Link to="/request">Request a service <ArrowRight aria-hidden /></Link></Button>
        </section>
      </main>
      <OilGasEnquiryForm service="Distribution Services" />
      <SiteFooter />
    </div>
  );
}
