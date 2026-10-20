import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Button } from "@/components/ui/button";
import transportImage from "@/assets/site/multimodal-transport.jpg.asset.json";

const description = "Multimodal transport from King Shipping Trading: coordinated movement of cargo by land, sea, air and rail under a single contract.";

export const Route = createFileRoute("/multimodal-transport")({
  head: () => ({
    meta: [
      { title: "Multimodal Transport — King Shipping Trading" },
      { name: "description", content: description },
      { property: "og:title", content: "Multimodal Transport — King Shipping Trading" },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://kingshippingtradings.com/multimodal-transport" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/multimodal-transport" }],
  }),
  component: MultimodalTransportPage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const heading = "break-words font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl";
const body = "text-base leading-relaxed text-muted-foreground";

const BENEFITS = [
  ["Efficiency in Movement", "With coordinated scheduling and fewer delays, multimodal transport ensures faster and more efficient delivery of goods across borders."],
  ["Cost Optimization", "By combining the strengths of each transport mode, businesses can minimize logistics costs while maximizing delivery performance."],
  ["Single Point of Contact", "Clients benefit from simplified communication and operations since the entire journey is managed by one operator under one contract."],
  ["Improved Security and Tracking", "Multimodal transport reduces cargo handling, lowering the risk of damage or loss, while offering better tracking systems throughout the journey."],
  ["Environmental Benefits", "By integrating rail or sea transport for long hauls, multimodal solutions reduce the carbon footprint compared to road-only logistics."],
] as const;

const WHY_CHOOSE = [
  ["Global Reach, Local Expertise", "With an extensive network of partners, agents, and infrastructure across continents, King Shipping Trading ensures that your cargo reaches even the most remote destinations seamlessly."],
  ["Comprehensive Logistics Services", "From inland trucking and rail freight to ocean shipping and air cargo, KST offers a full suite of logistics services under one umbrella—ensuring full visibility and control."],
  ["Custom-Tailored Multimodal Solutions", "No two shipments are alike. KST designs personalized multimodal strategies based on cargo type, destination, urgency, and cost considerations—providing unmatched flexibility."],
  ["Advanced Technology Integration", "KST leverages cutting-edge logistics software and real-time tracking tools, ensuring transparency, efficient route planning, and timely updates."],
  ["End-to-End Accountability", "With one point of responsibility, KST takes full charge of your cargo journey, reducing administrative burdens and offering peace of mind."],
  ["Commitment to Excellence and Compliance", "King Shipping Trading adheres to global standards in cargo handling, safety, customs, and environmental compliance—guaranteeing high-quality service delivery every step of the way."],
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

function MultimodalTransportPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img src={transportImage.url} alt="Multimodal transport by sea, air and land" className="absolute inset-0 h-full w-full object-cover" width={1920} height={687} fetchPriority="high" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/70 to-foreground/25" />
          <div className={`${shell} relative py-16 sm:py-20 md:py-28`}>
            <Button asChild variant="link" className="h-auto p-0 text-background/70"><Link to="/logistics">Logistics services</Link></Button>
            <h1 className="mt-5 max-w-5xl break-words font-display text-4xl uppercase leading-tight sm:text-5xl md:text-6xl">Multimodal Transport</h1>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <p className={`max-w-4xl ${body}`}>In today’s rapidly evolving global marketplace, the demand for efficient, cost-effective, and reliable logistics solutions has never been higher. Multimodal transport has emerged as a game-changing approach in logistics, offering seamless movement of goods across different transport modes—land, sea, air, and rail—under a single contract. At the forefront of delivering such integrated logistics solutions is <strong>King Shipping Trading</strong>, a trusted name in global shipping, logistics, and maritime services.</p>
          <img src={transportImage.url} alt="Original Multimodal Transport service photograph" className="mt-10 h-auto w-full" width={1920} height={687} loading="lazy" />
          <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <h2 className={heading}>What is Multimodal Transport?</h2>
            <div className={`space-y-5 ${body}`}>
              <p>Multimodal transport refers to the coordinated use of two or more different modes of transportation to move cargo from its origin to its final destination. Unlike intermodal transport (which involves multiple contracts with different carriers), multimodal transport is governed by a <strong>single contract and one logistics operator</strong>, providing end-to-end responsibility and efficiency.</p>
              <p>This method reduces transit times, optimizes costs, and minimizes risks associated with cargo handling at various transit points. It is ideal for international trade where goods need to pass through multiple countries and infrastructures.</p>
            </div>
          </div>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} py-12 sm:py-16 md:py-20`}>
            <h2 className={`${heading} max-w-4xl`}>Key Benefits of Multimodal Transport in Logistics:</h2>
            <ArticleRows items={BENEFITS} />
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <h2 className={`${heading} max-w-4xl`}>Why Choose King Shipping Trading for Multimodal Logistics?</h2>
          <p className={`mt-6 max-w-4xl ${body}`}>King Shipping Trading (KST) has built a solid reputation for delivering robust, integrated transport solutions tailored to the unique needs of clients across various industries. Here’s why KST stands out:</p>
          <ArticleRows items={WHY_CHOOSE} />
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} grid gap-8 py-12 sm:py-16 md:py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <h2 className={heading}>Industries We Serve:</h2>
            <div>
              <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {["Oil & Gas", "Construction and Infrastructure", "Manufacturing", "FMCG", "Maritime and Offshore", "Government and NGOs"].map((industry) => <li key={industry} className="border-b border-border pb-4 font-semibold">{industry}</li>)}
              </ul>
              <p className={`mt-8 ${body}`}>Whether you are shipping heavy equipment, oil tools, building materials, or consumer goods, KST has the expertise to handle it efficiently.</p>
            </div>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <p className={`max-w-4xl ${body}`}>Multimodal transport is not just a logistics trend—it’s the future of global supply chains. In an increasingly interconnected world, having a capable partner like <strong>King Shipping Trading</strong> ensures that your goods move across borders and infrastructures with precision, speed, and reliability.</p>
        </section>

        <section className="bg-primary text-primary-foreground">
          <div className={`${shell} flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center md:py-16`}>
            <h2 className={`${heading} max-w-3xl`}>Ready to streamline your global logistics?</h2>
            <Button asChild variant="secondary" className="h-auto shrink-0 px-5 py-4"><Link to="/contact">Contact us today <ArrowRight aria-hidden /></Link></Button>
          </div>
        </section>
      </main>
      <OilGasEnquiryForm service="Multimodal Transport" />
      <SiteFooter />
    </div>
  );
}