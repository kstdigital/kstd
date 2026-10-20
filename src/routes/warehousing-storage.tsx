import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Button } from "@/components/ui/button";
import warehouseImage from "@/assets/site/warehousing-storage.jpg.asset.json";

const description = "Warehousing & Storage from King Shipping Trading: secure storage, bonded warehousing, inventory management, fulfillment and distribution services.";

export const Route = createFileRoute("/warehousing-storage")({
  head: () => ({
    meta: [
      { title: "Warehousing & Storage — King Shipping Trading" },
      { name: "description", content: description },
      { property: "og:title", content: "Warehousing & Storage — King Shipping Trading" },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://kingshippingtradings.com/warehousing-storage" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/warehousing-storage" }],
  }),
  component: WarehousingStoragePage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const heading = "break-words font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl";
const body = "text-base leading-relaxed text-muted-foreground";

const BENEFITS = [
  ["Inventory Control", "Warehousing helps track, organize, and manage stock levels, ensuring availability when needed."],
  ["Improved Customer Service", "Fast access to stored products means quicker fulfillment and delivery to your end clients."],
  ["Cost Efficiency", "Consolidating goods and storing them close to market destinations reduces shipping costs and transit times."],
  ["Security and Protection", "Warehouses offer protection against theft, damage, and weather-related risks."],
  ["Business Continuity", "During supply chain disruptions, a well-managed warehouse keeps your operations running smoothly."],
] as const;

const WHY_CHOOSE = [
  ["Strategically Located Warehouses", "Our network of warehouses is positioned near major ports, airports, and trade hubs—minimizing delays and reducing last-mile costs."],
  ["Secure & Monitored Facilities", "KST facilities are equipped with 24/7 surveillance, fire prevention systems, and access controls to ensure your cargo is safe and secure."],
  ["Customized Storage Solutions", "Whether you need open storage for oversized equipment or temperature-controlled units for perishables, we tailor storage to meet your product requirements."],
  ["Value-Added Services", "We offer more than just storage. KST provides cargo consolidation, order picking and packing, labeling, inventory reporting, and distribution services."],
  ["Bonded Warehousing Expertise", "KST provides bonded warehouse services for importers and exporters who wish to defer duties and taxes while keeping cargo in a secured customs-controlled space."],
  ["Real-Time Inventory Management", "Our advanced warehousing systems offer visibility into your inventory levels, movement, and order status—helping you plan better and reduce waste."],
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

function WarehousingStoragePage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img src={warehouseImage.url} alt="Warehousing and storage facility" className="absolute inset-0 h-full w-full object-cover" width={1920} height={687} fetchPriority="high" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/70 to-foreground/25" />
          <div className={`${shell} relative py-16 sm:py-20 md:py-28`}>
            <Button asChild variant="link" className="h-auto p-0 text-background/70"><Link to="/logistics">Logistics services</Link></Button>
            <h1 className="mt-5 max-w-5xl break-words font-display text-4xl uppercase leading-tight sm:text-5xl md:text-6xl">Warehousing &amp; Storage</h1>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <p className={`max-w-4xl ${body}`}>In the world of logistics and global supply chains, <strong>warehousing and storage</strong> play a foundational role. From safeguarding goods in transit to optimizing inventory flow, reliable storage solutions are critical for businesses to stay competitive, responsive, and efficient. At <strong>King Shipping Trading</strong>, we understand the importance of secure, scalable, and strategically located warehousing, and we deliver tailored solutions that give your cargo the care and control it deserves.</p>
          <img src={warehouseImage.url} alt="Original Warehousing & Storage service photograph" className="mt-10 h-auto w-full" width={1920} height={687} loading="lazy" />
          <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <h2 className={heading}>What is Warehousing &amp; Storage in Logistics?</h2>
            <div className={`space-y-5 ${body}`}>
              <p>Warehousing involves the storage of goods in a dedicated facility before distribution, sale, or further transportation. It serves as a buffer between supply and demand, allowing businesses to manage inventory effectively, meet seasonal demands, and fulfill orders faster.</p>
              <p>Storage in logistics can include:</p>
              <ul className="list-disc space-y-3 pl-5">{['Short-term and Long-term Storage', 'Climate-Controlled or Dry Warehousing', 'Bonded Warehousing for Customs-Held Goods', 'Bulk, Rack, and Palletized Storage', 'Inventory Management and Fulfillment Services'].map(item => <li key={item}><strong>{item}</strong></li>)}</ul>
            </div>
          </div>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} py-12 sm:py-16 md:py-20`}>
            <h2 className={`${heading} max-w-4xl`}>Key Benefits of Warehousing in Logistics</h2>
            <ArticleRows items={BENEFITS} />
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <h2 className={`${heading} max-w-4xl`}>Why You Should Work with King Shipping Trading for Warehousing &amp; Storage</h2>
          <p className={`mt-6 max-w-4xl ${body}`}>At <strong>King Shipping Trading (KST)</strong>, we don’t just store your cargo—we manage it with precision and professionalism. Our warehousing services are designed to support businesses of all sizes with flexible storage, real-time inventory visibility, and secure handling.</p>
          <ArticleRows items={WHY_CHOOSE} />
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} grid gap-8 py-12 sm:py-16 md:py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <h2 className={heading}>Industries We Serve</h2>
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">{['Oil & Gas Equipment', 'Construction Materials', 'Manufacturing Goods', 'Consumer Products & Retail', 'Humanitarian & Government Cargo', 'Maritime and Offshore Supplies'].map(industry => <li key={industry} className="border-b border-border pb-4 font-semibold">{industry}</li>)}</ul>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <p className={`max-w-4xl ${body}`}>Warehousing is not just about storing goods—it’s about <strong>strategic inventory management, cost control, and supply chain efficiency</strong>. With <strong>King Shipping Trading</strong> as your logistics partner, you gain access to a dependable warehousing network that supports your business goals and delivers exceptional service at every stage.</p>
          <Button asChild variant="link" className="mt-7 h-auto px-0"><Link to="/request">Request a service <ArrowRight aria-hidden /></Link></Button>
        </section>
      </main>
      <OilGasEnquiryForm service="Warehousing & Storage" />
      <SiteFooter />
    </div>
  );
}