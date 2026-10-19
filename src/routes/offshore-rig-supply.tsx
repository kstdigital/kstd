import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Button } from "@/components/ui/button";
import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import rigImage from "@/assets/site/offshore-rig-supply.jpg.asset.json";

const title = "Offshore Rig Supply — King Shipping Trading";
const description = "Offshore rig supply services from King Shipping Trading: drilling tools, fuel and lubricants, provisions, chemicals, PPE and emergency supplies delivered to offshore platforms.";

export const Route = createFileRoute("/offshore-rig-supply")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://kingshippingtradings.com/offshore-rig-supply" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/offshore-rig-supply" }],
  }),
  component: OffshoreRigSupplyPage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const heading = "break-words font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl";
const body = "text-base leading-relaxed text-muted-foreground";

const INCLUDES = [
  "Drilling tools and spare parts",
  "Fuel and lubricants",
  "Food, water, and catering provisions",
  "Chemicals and mud additives",
  "PPE and safety equipment",
  "Technical consumables and repair kits",
  "Marine diesel, potable water, and aviation fuel",
  "Emergency medical supplies",
];

const WHY_CHOOSE = [
  ["Vast Offshore Supply Experience", "KST has worked with numerous offshore operators, EPC contractors, and service companies. We understand rig schedules, marine safety protocols, and the urgency of offshore demands."],
  ["24/7 Delivery Coordination", "Offshore operations don’t sleep—and neither do we. Our marine logistics team operates round-the-clock to arrange supplies, vessel loading, clearance, and dispatch to your rig’s location."],
  ["Multi-Cargo Handling Capabilities", "From dangerous goods (DG) like chemicals and fuel, to reefer containers of food, and bulk cargo like drilling tools—we handle all cargo types with appropriate handling and certifications."],
  ["Reliable Marine Vessel Support", "We work with certified offshore supply vessels (OSVs), fast crew boats, platform supply vessels (PSVs), and barges equipped for safe cargo transfers, even in open sea conditions."],
  ["Port and Customs Clearance Expertise", "With presence and partnerships at major ports (Apapa, Onne, Warri, Lagos, Port Harcourt, etc.), we expedite customs clearance, port logistics, and terminal handling for your offshore shipments."],
  ["Emergency & Last-Minute Response", "Need a last-minute generator part or medivac support supplies? KST offers rapid response services to dispatch urgent materials directly to vessels or helipads for offshore delivery."],
  ["Safety & Compliance Driven", "We strictly follow IMO, ISPS, SOLAS, and MARPOL regulations. Our operations are built around safety, security, and environmental compliance—protecting your people, cargo, and offshore assets.sonnel."],
] as const;

const ROLE = [
  ["Maintains Operational Efficiency", "Supplying spare parts, lubricants, and chemicals keeps rigs functioning at peak performance."],
  ["Supports Emergency Response", "Immediate dispatch of urgent items like first aid kits, engine parts, or oil spill gear is critical in crisis situations"],
] as const;

const SUPPLY = [
  ["Technical Supplies", "Valves, pumps, sensors, filters, compressors"],
  ["Maintenance Kits", "Hand tools, power tools, welding equipment"],
  ["Fuel and Fluids", "MGO (marine gas oil), lubricants, hydraulic fluids"],
  ["Chemicals", "Barite, bentonite, calcium carbonate, cement, mud chemicals"],
  ["Provisions", "Fresh produce, packaged foods, bottled water, hygiene kits"],
  ["PPE and Safety Gear", "Helmets, gloves, fire-retardant coveralls, harnesses"],
  ["Medical and Emergency", "First aid kits, oxygen tanks, stretchers, spill kits"],
] as const;

const INDUSTRIES = [
  "Offshore Drilling Contractors",
  "FPSOs and Production Platforms",
  "Marine Engineering & Construction Firms",
  "Oilfield Equipment Suppliers",
  "Subsea and Diving Service Providers",
  "Government Maritime and Defense Projects",
];

const TRUST = [
  "100% delivery record for time-critical offshore cargo",
  "Deep knowledge of West African offshore logistics",
  "Trusted supplier to Tier 1 oilfield companies",
  "Expert personnel trained in offshore safety standards",
  "Reliable pricing, transparent operations, and no excuses",
];

function OffshoreRigSupplyPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img src={rigImage.url} alt="Offshore Rig Supply service" className="absolute inset-0 h-full w-full object-cover" width={1920} height={687} fetchPriority="high" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/70 to-foreground/25" />
          <div className={`${shell} relative py-16 sm:py-20 md:py-28`}>
            <Button asChild variant="link" className="h-auto p-0 text-background/70"><Link to="/oil-gas">Oil &amp; gas services</Link></Button>
            <h1 className="mt-5 max-w-5xl break-words font-display text-4xl uppercase leading-tight sm:text-5xl md:text-6xl">Offshore Rig Supply</h1>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <p className={`max-w-4xl ${body}`}>Operating offshore oil and gas rigs requires precision logistics, round-the-clock support, and a partner who understands the unique demands of remote marine environments. The <strong>offshore rig supply chain</strong> is not only complex it’s mission-critical. Every piece of equipment, every liter of fuel, and every shipment of provisions must be delivered safely, securely, and on time to avoid costly downtime or operational risks.</p>
          <img src={rigImage.url} alt="Original Offshore Rig Supply service photograph" className="mt-10 h-auto w-full" width={1920} height={687} loading="lazy" />
          <p className={`mt-10 max-w-4xl ${body}`}>At <strong>King Shipping Trading</strong>, we specialize in <strong>Offshore Rig Supply Services</strong>, delivering essential materials, tools, and consumables to offshore platforms with unmatched efficiency, marine coordination, and compliance with international safety standards. Whether it’s a drilling operation in the Gulf of Guinea or a production rig in West African waters, we are the trusted logistics engine behind your offshore success.</p>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} grid gap-8 py-12 sm:py-16 md:py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <div>
              <h2 className={heading}>What is Offshore Rig Supply?</h2>
              <p className={`mt-6 ${body}`}><strong>Offshore Rig Supply</strong> refers to the end-to-end logistics involved in supporting oil and gas platforms located at sea. These platforms depend on regular deliveries of critical supplies for drilling, production, maintenance, and crew welfare. This includes:</p>
            </div>
            <div>
              <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">{INCLUDES.map((item) => <li key={item} className="border-b border-border pb-4 font-semibold">{item}</li>)}</ul>
              <p className={`mt-8 ${body}`}>Offshore supply logistics must be executed with precision timing, safety, and coordination with marine vessels—often in challenging weather or high-security environments.</p>
            </div>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <h2 className={`${heading} max-w-4xl`}>Why You Should Choose King Shipping Trading for Offshore Rig Supply</h2>
          <p className={`mt-6 max-w-4xl ${body}`}>At <strong>King Shipping Trading (KST)</strong>, we go beyond transport we offer <strong>complete offshore support logistics</strong> tailored to the harsh and high-risk conditions of marine energy operations.</p>
          <ul className="mt-10">
            {WHY_CHOOSE.map(([label, text], index) => (
              <li key={label} className="grid gap-3 border-t border-border py-7 sm:gap-6 md:grid-cols-[auto_1fr_2fr] md:gap-10">
                <span className="font-display text-sm text-primary" aria-hidden>{String(index + 1).padStart(2, "0")}</span>
                <h3 className="break-words font-display text-lg uppercase leading-tight sm:text-xl">{label}</h3>
                <p className={body}>{text}</p>
              </li>
            ))}
          </ul>
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {ROLE.map(([label, text]) => <div key={label} className="border-t border-border pt-6"><h3 className="font-display text-lg uppercase leading-tight">{label}</h3><p className={`mt-3 ${body}`}>{text}</p></div>)}
          </div>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} grid gap-8 py-12 sm:py-16 md:py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <h2 className={heading}>What We Supply to Offshore Rigs</h2>
            <ul className="space-y-6">
              {SUPPLY.map(([label, text]) => <li key={label} className="border-b border-border pb-6"><h3 className="font-display text-lg uppercase leading-tight">{label}</h3><p className={`mt-3 ${body}`}>{text}</p></li>)}
            </ul>
          </div>
        </section>

        <section className={`${shell} grid gap-12 py-12 sm:py-16 md:py-20 lg:grid-cols-2 lg:gap-16`}>
          <div>
            <h2 className={heading}>Industries We Serve</h2>
            <ul className="mt-8 space-y-4">{INDUSTRIES.map((item) => <li key={item} className="border-b border-border pb-4 font-semibold">{item}</li>)}</ul>
          </div>
          <div>
            <h2 className={heading}>Why Clients Trust King Shipping Trading</h2>
            <ul className="mt-8 space-y-4">{TRUST.map((item) => <li key={item} className="flex gap-3 border-b border-border pb-4"><span className="text-primary" aria-hidden>✔</span><span>{item}</span></li>)}</ul>
          </div>
        </section>

        <section className="border-t border-border bg-secondary/40">
          <div className={`${shell} py-12 sm:py-16 md:py-20`}>
            <p className={`max-w-4xl ${body}`}>Operating offshore is one of the toughest challenges in logistics and it demands <strong>a logistics partner who understands the stakes</strong>. At <strong>King Shipping Trading</strong>, we deliver more than cargo; we deliver <strong>certainty, trust, and operational continuity</strong> to your offshore rig operations.</p>
            <p className={`mt-5 max-w-4xl ${body}`}>From urgent spare parts to monthly provisions, our offshore supply chain is built to keep your platform productive, safe, and fully supported at all times.</p>
            <Button asChild variant="link" className="mt-7 h-auto px-0"><Link to="/request">Request a service <ArrowRight aria-hidden /></Link></Button>
          </div>
        </section>
        <OilGasEnquiryForm service="Offshore Rig Supply" />
      </main>
      <SiteFooter />
    </div>
  );
}
