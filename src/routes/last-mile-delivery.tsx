import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Button } from "@/components/ui/button";
import lastMileImage from "@/assets/site/last-mile-delivery.jpg.asset.json";

const title = "Last-Mile Delivery — King Shipping Trading";
const description = "Last-mile delivery from King Shipping Trading, connecting warehouses, ports and distribution centers with customer doorsteps and project sites.";

export const Route = createFileRoute("/last-mile-delivery")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://kingshippingtradings.com/last-mile-delivery" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/last-mile-delivery" }],
  }),
  component: LastMileDeliveryPage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const heading = "break-words font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl";
const body = "text-base leading-relaxed text-muted-foreground";

const WHY_CHOOSE = [
  ["Nationwide & Regional Reach", "Coverage across key cities, ports, and inland locations"],
  ["Timely & Trackable Deliveries", "Real-time tracking with proactive updates"],
  ["Dedicated Fleet & Driver Network", "Professional, trained personnel for safe handling"],
  ["Specialized Handling", "Delivery of heavy equipment, fragile goods, and time-sensitive cargo"],
  ["Custom Scheduling", "Flexible delivery windows to match your operational needs"],
  ["Secure & Reliable Service", "Guaranteed delivery with minimal risk of damage or theft"],
] as const;

function LastMileDeliveryPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img src={lastMileImage.url} alt="Last-Mile Delivery service" className="absolute inset-0 h-full w-full object-cover" width={1920} height={687} fetchPriority="high" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/70 to-foreground/25" />
          <div className={`${shell} relative py-16 sm:py-20 md:py-28`}>
            <Button asChild variant="link" className="h-auto p-0 text-background/70"><Link to="/logistics">Logistics services</Link></Button>
            <h1 className="mt-5 max-w-5xl break-words font-display text-4xl uppercase leading-tight sm:text-5xl md:text-6xl">Last-Mile Delivery</h1>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <p className={`max-w-4xl ${body}`}>In the logistics chain, <strong>last-mile delivery</strong> is the final and most critical step getting goods from a local hub directly to the end customer. It directly impacts customer satisfaction, delivery speed, and the overall brand experience. Whether it’s construction materials, oil &amp; gas equipment, or consumer products, <strong>King Shipping Trading</strong> ensures your goods reach their final destination <strong>quickly, safely, and eff</strong></p>
          <img src={lastMileImage.url} alt="Original Last-Mile Delivery service photograph" className="mt-10 h-auto w-full" width={1920} height={687} loading="lazy" />
          <p className={`mt-10 max-w-4xl ${body}`}>Last-mile delivery refers to the <strong>final leg of the delivery process</strong>, typically from a warehouse, port, or distribution center to the customer’s doorstep or project site. It’s where precision, reliability, and speed matter most.</p>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} grid gap-8 py-12 sm:py-16 md:py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <h2 className={heading}>Why Last-Mile Delivery is Essential</h2>
            <ul className={`list-disc space-y-4 pl-5 ${body}`}>
              {['Enhances Customer Satisfaction', 'Reduces Delays and Disruptions', 'Supports Just-in-Time Supply Chains', 'Improves Logistics Efficiency'].map(item => <li key={item}><strong>{item}</strong></li>)}
            </ul>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <h2 className={`${heading} max-w-4xl`}>Why Work with King Shipping Trading for Last-Mile Delivery</h2>
          <p className={`mt-6 max-w-4xl ${body}`}>At <strong>King Shipping Trading (KST)</strong>, we recognize that the last mile is not just a delivery—it’s a promise. We combine local expertise, flexible delivery options, and real-time coordination to ensure your cargo arrives exactly where it needs to be.</p>
          <ul className="mt-10">
            {WHY_CHOOSE.map(([label, text], index) => (
              <li key={label} className="grid gap-3 border-t border-border py-7 sm:gap-6 md:grid-cols-[auto_1fr_2fr] md:gap-10">
                <span className="font-display text-sm text-primary" aria-hidden>{String(index + 1).padStart(2, "0")}</span>
                <h3 className="break-words font-display text-lg uppercase leading-tight sm:text-xl">{label}</h3>
                <p className={body}>– {text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} grid gap-8 py-12 sm:py-16 md:py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <h2 className={heading}>Industries We Serve</h2>
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">{['Oil & Gas Equipment & Tools', 'Construction Materials & Machinery', 'Marine & Offshore Supplies', 'Industrial & Commercial Deliveries', 'Retail, FMCG & B2B Goods'].map(industry => <li key={industry} className="border-b border-border pb-4 font-semibold">{industry}</li>)}</ul>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <p className={`max-w-4xl ${body}`}>The last mile may be short, but it carries the weight of your entire logistics journey. With <strong>King Shipping Trading</strong>, you get a last-mile partner that delivers <strong>precision, professionalism, and peace of mind.</strong></p>
          <Button asChild variant="link" className="mt-7 h-auto px-0"><Link to="/request">Request a service <ArrowRight aria-hidden /></Link></Button>
        </section>
      </main>
      <OilGasEnquiryForm service="Last-Mile Delivery" />
      <SiteFooter />
    </div>
  );
}