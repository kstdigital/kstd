import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Phone } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Button } from "@/components/ui/button";
import multimodal from "@/assets/site/logistics-multimodal-transport.jpg.asset.json";
import customs from "@/assets/site/logistics-customs-clearance.jpg.asset.json";
import warehousing from "@/assets/site/logistics-warehousing-storage.jpg.asset.json";
import freight from "@/assets/site/logistics-freight-forwarding.jpg.asset.json";
import lastMile from "@/assets/site/logistics-last-mile-delivery.jpg.asset.json";
import consolidation from "@/assets/site/logistics-cargo-consolidation.jpg.asset.json";
import projectCargo from "@/assets/site/logistics-project-cargo-handling.jpg.asset.json";
import distribution from "@/assets/site/logistics-distribution-services.jpg.asset.json";
import containers from "@/assets/site/logistics-container-handling-drayage.jpg.asset.json";
import crossBorder from "@/assets/site/logistics-cross-border-logistics.jpg.asset.json";
import consulting from "@/assets/site/logistics-logistics-consulting.jpg.asset.json";
import bonded from "@/assets/site/m-bonded.jpg";

const description = "End-to-end logistics services from King Shipping Trading: freight forwarding, customs clearance, warehousing, multimodal transport and last-mile delivery.";

export const Route = createFileRoute("/logistics")({
  head: () => ({
    meta: [
      { title: "Logistics Services — King Shipping Trading" },
      { name: "description", content: description },
      { property: "og:title", content: "Logistics Services — King Shipping Trading" },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://kingshippingtradings.com/logistics" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/logistics" }],
  }),
  component: LogisticsPage,
});

const SERVICES = [
  { title: "Multimodal Transport", blurb: "Integrated transport combining sea, land, and rail for efficient cargo delivery.", image: multimodal.url, slug: "multimodal-transport" },
  { title: "Customs Clearance", blurb: "Fast and compliant clearance of goods through port and border authorities.", image: customs.url, slug: "customs-clearance" },
  { title: "Warehousing & Storage", blurb: "Secure storage solutions with inventory control and real-time access.", image: warehousing.url, slug: "warehousing-storage" },
  { title: "Freight Forwarding", blurb: "Coordinating international and domestic cargo movement by sea, air, or land.", image: freight.url, slug: "freight-forwarding" },
  { title: "Last-Mile Delivery", blurb: "Reliable final stage delivery of goods directly to their destination.", image: lastMile.url, slug: "last-mile-delivery" },
  { title: "Cargo Consolidation", blurb: "Combining smaller shipments for cost-effective and efficient transport.", image: consolidation.url, slug: "cargo-consolidation" },
  { title: "Project Cargo Handling", blurb: "Specialized logistics for oversized, heavy, or time-critical shipments.", image: projectCargo.url, slug: "project-cargo-handling" },
  { title: "Distribution Services", blurb: "Timely and accurate distribution of goods to retailers or end users.", image: distribution.url, slug: "distribution-services" },
  { title: "Container Handling & Drayage", blurb: "Transport and management of containers between ports and inland facilities.", image: containers.url, slug: "container-handling-drayage" },
  { title: "Cross-Border Logistics", blurb: "Hassle free coordination of cargo movement between international borders", image: crossBorder.url, slug: "cross-border-logistic" },
  { title: "Logistics Consulting", blurb: "Expert planning and strategy to streamline your supply chain operations", image: consulting.url, slug: "logistics-consulting" },
] as const;

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const eyebrow = "text-xs font-semibold uppercase tracking-[0.2em] text-primary";

function LogisticsPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img src={freight.url} alt="Freight forwarding and cargo transport" className="absolute inset-0 h-full w-full object-cover" width={1920} height={1080} fetchPriority="high" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/80 to-foreground/40" />
          <div className={`${shell} relative py-12 sm:py-16 md:py-20`}>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-background/70">Smart, Fast, and Flexible Logistics Solutions</p>
            <h1 className="mt-5 max-w-4xl font-display text-4xl uppercase leading-tight sm:text-5xl md:text-6xl">Logistics Services</h1>
            <h2 className="mt-6 max-w-3xl font-display text-xl uppercase leading-tight sm:text-2xl md:text-3xl">Smart, Scalable Logistics for a Connected World</h2>
            <p className="mt-6 max-w-3xl text-base leading-relaxed text-background/85 md:text-lg">At King Shipping Trading, we deliver end-to-end logistics services tailored to meet the demands of modern global trade. Whether you’re moving goods across borders, managing complex supply chains, or distributing products locally, our expert team ensures efficiency, reliability, and transparency at every stage. From freight forwarding and customs clearance to warehousing, multimodal transport, and last mile delivery.</p>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className={eyebrow}>Logistics services</h2>
            <span className="font-display text-xs uppercase text-muted-foreground">11 services</span>
          </div>
          <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
            {SERVICES.map((service, index) => (
              <article key={service.slug} className="group flex min-w-0 flex-col border-b border-border pb-6">
                  {service.slug === "multimodal-transport" ? <Link to="/multimodal-transport" aria-label={service.title} className="block overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <img src={service.image} alt={service.title} className="aspect-[16/10] w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.03]" width={640} height={400} loading="lazy" />
                  </Link> : service.slug === "customs-clearance" ? <Link to="/customs-clearance" aria-label={service.title} className="block overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <img src={service.image} alt={service.title} className="aspect-[16/10] w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.03]" width={640} height={400} loading="lazy" />
                  </Link> : service.slug === "warehousing-storage" ? <Link to="/warehousing-storage" aria-label={service.title} className="block overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <img src={service.image} alt={service.title} className="aspect-[16/10] w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.03]" width={640} height={400} loading="lazy" />
                  </Link> : service.slug === "freight-forwarding" ? <Link to="/freight-forwarding" aria-label={service.title} className="block overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <img src={service.image} alt={service.title} className="aspect-[16/10] w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.03]" width={640} height={400} loading="lazy" />
                  </Link> : service.slug === "last-mile-delivery" ? <Link to="/last-mile-delivery" aria-label={service.title} className="block overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <img src={service.image} alt={service.title} className="aspect-[16/10] w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.03]" width={640} height={400} loading="lazy" />
                  </Link> : service.slug === "cargo-consolidation" ? <Link to="/cargo-consolidation" aria-label={service.title} className="block overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <img src={service.image} alt={service.title} className="aspect-[16/10] w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.03]" width={640} height={400} loading="lazy" />
                  </Link> : service.slug === "project-cargo-handling" ? <Link to="/project-cargo-handling" aria-label={service.title} className="block overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <img src={service.image} alt={service.title} className="aspect-[16/10] w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.03]" width={640} height={400} loading="lazy" />
                  </Link> : service.slug === "distribution-services" ? <Link to="/distribution-services" aria-label={service.title} className="block overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <img src={service.image} alt={service.title} className="aspect-[16/10] w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.03]" width={640} height={400} loading="lazy" />
                  </Link> : service.slug === "container-handling-drayage" ? <Link to="/container-handling-drayage" aria-label={service.title} className="block overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <img src={service.image} alt={service.title} className="aspect-[16/10] w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.03]" width={640} height={400} loading="lazy" />
                  </Link> : service.slug === "cross-border-logistic" ? <Link to="/cross-border-logistic" aria-label={service.title} className="block overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <img src={service.image} alt={service.title} className="aspect-[16/10] w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.03]" width={640} height={400} loading="lazy" />
                  </Link> : service.slug === "logistics-consulting" ? <Link to="/logistics-consulting" aria-label={service.title} className="block overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <img src={service.image} alt={service.title} className="aspect-[16/10] w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.03]" width={640} height={400} loading="lazy" />
                  </Link> : <a href={`https://kingshippingtradings.com/ks/${service.slug}/`} aria-label={service.title} className="block overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <img src={service.image} alt={service.title} className="aspect-[16/10] w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.03]" width={640} height={400} loading="lazy" />
                  </a>}
                <p className="mt-5 font-display text-xs text-primary">{String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-3 break-words font-display text-xl uppercase leading-tight">{service.title}</h3>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">{service.blurb}</p>
                <Button asChild variant="link" className="mt-auto h-auto w-fit justify-start px-0 pt-5 text-xs font-semibold uppercase tracking-[0.12em]">
                   {service.slug === "multimodal-transport" ? <Link to="/multimodal-transport" aria-label={`Learn more about ${service.title}`}>Learn more <ArrowRight aria-hidden /></Link> : service.slug === "customs-clearance" ? <Link to="/customs-clearance" aria-label={`Learn more about ${service.title}`}>Learn more <ArrowRight aria-hidden /></Link> : service.slug === "warehousing-storage" ? <Link to="/warehousing-storage" aria-label={`Learn more about ${service.title}`}>Learn more <ArrowRight aria-hidden /></Link> : service.slug === "freight-forwarding" ? <Link to="/freight-forwarding" aria-label={`Learn more about ${service.title}`}>Learn more <ArrowRight aria-hidden /></Link> : service.slug === "last-mile-delivery" ? <Link to="/last-mile-delivery" aria-label={`Learn more about ${service.title}`}>Learn more <ArrowRight aria-hidden /></Link> : service.slug === "cargo-consolidation" ? <Link to="/cargo-consolidation" aria-label={`Learn more about ${service.title}`}>Learn more <ArrowRight aria-hidden /></Link> : service.slug === "project-cargo-handling" ? <Link to="/project-cargo-handling" aria-label={`Learn more about ${service.title}`}>Learn more <ArrowRight aria-hidden /></Link> : service.slug === "distribution-services" ? <Link to="/distribution-services" aria-label={`Learn more about ${service.title}`}>Learn more <ArrowRight aria-hidden /></Link> : service.slug === "container-handling-drayage" ? <Link to="/container-handling-drayage" aria-label={`Learn more about ${service.title}`}>Learn more <ArrowRight aria-hidden /></Link> : service.slug === "cross-border-logistic" ? <Link to="/cross-border-logistic" aria-label={`Learn more about ${service.title}`}>Learn more <ArrowRight aria-hidden /></Link> : service.slug === "logistics-consulting" ? <Link to="/logistics-consulting" aria-label={`Learn more about ${service.title}`}>Learn more <ArrowRight aria-hidden /></Link> : <a href={`https://kingshippingtradings.com/ks/${service.slug}/`} aria-label={`Learn more about ${service.title}`}>Learn more <ArrowRight aria-hidden /></a>}
                </Button>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} grid gap-8 py-12 md:grid-cols-2 md:items-center md:py-16`}>
            <img src={bonded} alt="Bonded terminal storage area" width={800} height={500} loading="lazy" className="aspect-[16/10] w-full object-cover" />
            <div>
              <h2 className="font-display text-2xl uppercase sm:text-3xl">Bonded Terminal</h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">Secure bonded storage and handling solutions for vessels and cargo in transit.</p>
              <Button asChild variant="link" className="mt-4 h-auto px-0 text-xs font-semibold uppercase tracking-[0.12em]"><Link to="/bonded-terminal">View service <ArrowRight aria-hidden /></Link></Button>
            </div>
          </div>
        </section>

        <section className={`${shell} py-12 md:py-16`}>
          <h2 className={eyebrow}>Other divisions</h2>
          <div className="mt-6 grid gap-px bg-border sm:grid-cols-3">
            {([{ to: "/maritime", label: "Maritime Services" }, { to: "/oil-gas", label: "Oil & Gas" }, { to: "/construction", label: "Construction" }] as const).map((item) => (
              <Button key={item.to} asChild variant="ghost" className="h-auto justify-between whitespace-normal bg-background px-6 py-7 text-left font-display text-lg uppercase"><Link to={item.to}>{item.label}<ArrowRight className="text-primary" aria-hidden /></Link></Button>
            ))}
          </div>
        </section>

        <section className="bg-primary text-primary-foreground">
          <div className={`${shell} grid gap-8 py-12 md:grid-cols-2 md:items-center md:py-16`}>
            <img src={distribution.url} alt="Distribution services" className="aspect-[16/10] w-full object-cover" loading="lazy" width={800} height={500} />
            <div>
              <h2 className="font-display text-3xl uppercase sm:text-4xl">Request A Quote</h2>
              <div className="mt-7 flex flex-wrap gap-4">
                <Button asChild variant="secondary" className="h-auto whitespace-normal px-5 py-4 text-xs font-semibold uppercase tracking-[0.12em]"><Link to="/request">Get A Quote <ArrowRight aria-hidden /></Link></Button>
                <Button asChild variant="ghost" className="h-auto whitespace-normal border border-primary-foreground/60 px-5 py-4 text-xs font-semibold"><a href="tel:+2349161251826"><Phone aria-hidden /> +234 916 125 1826</a></Button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
