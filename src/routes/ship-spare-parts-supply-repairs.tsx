import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Phone } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Button } from "@/components/ui/button";
import sparePartsImage from "@/assets/site/ship-spare-parts-supply-repairs.jpg.asset.json";

export const Route = createFileRoute("/ship-spare-parts-supply-repairs")({
  head: () => ({
    meta: [
      { title: "Ship Spare Parts Supply & Repairs — King Shipping Trading" },
      { name: "description", content: "Technical ship supply, engine components, deck equipment, crane spare parts, emergency repairs and overhauls from King Shipping Trading." },
      { property: "og:title", content: "Ship Spare Parts Supply & Repairs — King Shipping Trading" },
      { property: "og:description", content: "Cabin, deck and engine stores, ship spare parts supply, emergency repairs, overhauls and technical services." },
      { property: "og:url", content: "https://kingshippingtradings.com/ship-spare-parts-supply-repairs" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(sparePartsImage.url.startsWith("https://") ? [
        { property: "og:image", content: sparePartsImage.url },
        { name: "twitter:image", content: sparePartsImage.url },
      ] : []),
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/ship-spare-parts-supply-repairs" }],
  }),
  component: ShipSparePartsPage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const INTRO = "King Shipping Trading exclusively represents first-class shipyards in every geographical area where ships may be trading.";
const TECHNICAL = "We have a network of reliable local suppliers for all kinds of technical ship supply. King shipping Trading is a leading supplier of engine components, ship spare parts and deck equipment.";
const CATALOG = [
  {
    "title": "All kinds of cabin, deck and engine stores:",
    "items": [
      {
        "text": "Bearings",
        "strong": false
      },
      {
        "text": "Brushes and Mats",
        "strong": false
      },
      {
        "text": "Cleaning material and chemicals",
        "strong": false
      },
      {
        "text": "Cloth and linen products",
        "strong": false
      },
      {
        "text": "Clothing",
        "strong": false
      },
      {
        "text": "Cutting tools",
        "strong": false
      },
      {
        "text": "Electrical equipment",
        "strong": false
      },
      {
        "text": "Hand tools",
        "strong": false
      },
      {
        "text": "Hardware",
        "strong": false
      },
      {
        "text": "Hose and couplings",
        "strong": false
      },
      {
        "text": "Lavatory equipment",
        "strong": false
      },
      {
        "text": "Machinery equipment",
        "strong": false
      },
      {
        "text": "Marine paint",
        "strong": false
      },
      {
        "text": "Measuring tools",
        "strong": false
      },
      {
        "text": "Medicine",
        "strong": false
      },
      {
        "text": "Metal sheets, bars etc.",
        "strong": false
      },
      {
        "text": "Nautical equipment",
        "strong": false
      },
      {
        "text": "Packing and jointing",
        "strong": false
      },
      {
        "text": "Painting equipment",
        "strong": false
      },
      {
        "text": "Petroleum products",
        "strong": false
      },
      {
        "text": "Pipe and tube fittings",
        "strong": false
      },
      {
        "text": "Pipes and tubes",
        "strong": false
      },
      {
        "text": "Pneumatic and electrical tools",
        "strong": false
      },
      {
        "text": "Rigging equipment and general deck equipment",
        "strong": false
      },
      {
        "text": "Ropes and hawsers",
        "strong": false
      },
      {
        "text": "Safety equipment",
        "strong": false
      },
      {
        "text": "Safety protective gear",
        "strong": false
      },
      {
        "text": "Screws and nuts",
        "strong": false
      },
      {
        "text": "Stationary",
        "strong": false
      },
      {
        "text": "Tableware and galley utensils",
        "strong": false
      },
      {
        "text": "Valves and cocks",
        "strong": false
      },
      {
        "text": "Welding equipment",
        "strong": false
      },
      {
        "text": "Welfare items",
        "strong": false
      },
      {
        "text": "YOKOHAMA Pneumatic Fender",
        "strong": false
      },
      {
        "text": "YOKOHAMA Seaflex ship-to-ship (STS) Hoses",
        "strong": false
      }
    ]
  },
  {
    "title": "We have following items in stock at Istanbul Transit Zone:",
    "items": [
      {
        "text": "Anchor",
        "strong": true
      },
      {
        "text": "GB545-96 Admiralty Anchor",
        "strong": false
      },
      {
        "text": "Danforth Anchor",
        "strong": false
      },
      {
        "text": "HHP(HY-14) Stockless Anchor",
        "strong": false
      },
      {
        "text": "Hall Anchor",
        "strong": false
      },
      {
        "text": "Union Anchor",
        "strong": false
      },
      {
        "text": "Spek Anchor",
        "strong": false
      },
      {
        "text": "Baldt Stockless Anchor",
        "strong": false
      },
      {
        "text": "Single Fluke Anchor",
        "strong": false
      },
      {
        "text": "Pool Anchor (Type N)",
        "strong": false
      },
      {
        "text": "Welding Pool Anchor",
        "strong": false
      },
      {
        "text": "Anchor Chain",
        "strong": true
      },
      {
        "text": "Stud Link Chain Cables",
        "strong": false
      },
      {
        "text": "Common Link",
        "strong": false
      },
      {
        "text": "Enlarged Link",
        "strong": false
      },
      {
        "text": "End Link",
        "strong": false
      },
      {
        "text": "Forerunner with Swivel",
        "strong": false
      },
      {
        "text": "Kenter Joining Shackle",
        "strong": false
      },
      {
        "text": "Anchor Shackle D Type",
        "strong": false
      },
      {
        "text": "Swivel Shackle",
        "strong": false
      },
      {
        "text": "Hull And Tank Anode",
        "strong": true
      },
      {
        "text": "Mooring Rope",
        "strong": false
      },
      {
        "text": "3-4 strands",
        "strong": false
      },
      {
        "text": "8 strands",
        "strong": false
      },
      {
        "text": "12 strands",
        "strong": false
      },
      {
        "text": "24 stands",
        "strong": false
      },
      {
        "text": "Double Braided",
        "strong": false
      },
      {
        "text": "UHMWPE Ropes",
        "strong": false
      },
      {
        "text": "Wire Rope",
        "strong": false
      },
      {
        "text": "YOKOHAMA Pneumatic Fender",
        "strong": false
      }
    ]
  },
  {
    "title": "We are the most competitive supplier for crane spare parts of the following manufactures:",
    "items": [
      {
        "text": "MacGregor – Cargotec – Hägglunds",
        "strong": false
      },
      {
        "text": "Liebherr",
        "strong": false
      },
      {
        "text": "TTS -NMF/Krupp/Orenstein & Koppel",
        "strong": false
      },
      {
        "text": "BLM – Brisonneau & Lotz",
        "strong": false
      },
      {
        "text": "KGW Luzhou",
        "strong": false
      },
      {
        "text": "Towimor",
        "strong": false
      },
      {
        "text": "Tsuji",
        "strong": false
      },
      {
        "text": "IHI",
        "strong": false
      },
      {
        "text": "Mitsubishi",
        "strong": false
      },
      {
        "text": "Fukushima",
        "strong": false
      }
    ]
  },
  {
    "title": "A wide variety of spare parts:",
    "items": [
      {
        "text": "Actuator Units",
        "strong": false
      },
      {
        "text": "Bellows and compensators",
        "strong": false
      },
      {
        "text": "Bilge and ballast water monitoring",
        "strong": false
      },
      {
        "text": "Burner and boiler",
        "strong": false
      },
      {
        "text": "Compressors",
        "strong": false
      },
      {
        "text": "Control units",
        "strong": false
      },
      {
        "text": "Electrical units",
        "strong": false
      },
      {
        "text": "Engines and spares",
        "strong": false
      },
      {
        "text": "Filters",
        "strong": false
      },
      {
        "text": "Fire safety equipment",
        "strong": false
      },
      {
        "text": "Flow meter",
        "strong": false
      },
      {
        "text": "Galley equipment and accessories",
        "strong": false
      },
      {
        "text": "Governors",
        "strong": false
      },
      {
        "text": "Heat exchangers",
        "strong": false
      },
      {
        "text": "High pressure cleaning machines",
        "strong": false
      },
      {
        "text": "Hydraulics",
        "strong": false
      },
      {
        "text": "Instrumentation",
        "strong": false
      },
      {
        "text": "Laundry equipment",
        "strong": false
      },
      {
        "text": "Lightning and armatures",
        "strong": false
      },
      {
        "text": "Mechanical seals",
        "strong": false
      },
      {
        "text": "Motors",
        "strong": false
      },
      {
        "text": "Navigation instruments",
        "strong": false
      },
      {
        "text": "Nozzles",
        "strong": false
      },
      {
        "text": "Oily water separators (OWS)",
        "strong": false
      },
      {
        "text": "Pipes and tube fittings",
        "strong": false
      },
      {
        "text": "Pumps",
        "strong": false
      },
      {
        "text": "Refrigeration compressors",
        "strong": false
      },
      {
        "text": "Sanitary equipment and accessories",
        "strong": false
      },
      {
        "text": "Separators",
        "strong": false
      },
      {
        "text": "Solenoid valves",
        "strong": false
      },
      {
        "text": "Steel",
        "strong": false
      },
      {
        "text": "Tacho generators",
        "strong": false
      },
      {
        "text": "Valves",
        "strong": false
      },
      {
        "text": "Waste management",
        "strong": false
      },
      {
        "text": "Waste water treatment and dosing",
        "strong": false
      },
      {
        "text": "Winches",
        "strong": false
      },
      {
        "text": "Working air compressor",
        "strong": false
      }
    ]
  }
];
const RUBBER = "We can supply all kinds of rubber products and watertight packing including hatch cover rubber packing.";
const REPAIR = "Repairs often require pre-planning and scheduling to guarantee the work is done and the component operates properly, however there are times when an emergency repair is required and needs to be undertaken immediately. King Shipping Trading offers emergency repairs to complement its standard repair services, and is capable of operating on vessels quickly at competitive prices. With spare parts stock and trained technicians, our company is at your service 7×24.";

function ShipSparePartsPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img src={sparePartsImage.url} alt="Ship spare parts supply and repairs" className="absolute inset-0 h-full w-full object-cover opacity-60" width={1920} height={687} />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/76 to-foreground/28" />
          <div className={`${shell} relative pb-14 pt-16 sm:pb-18 sm:pt-20 md:pb-24 md:pt-28 lg:pt-32`}>
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-background/65">Maritime services</p>
            <h1 className="mt-5 max-w-5xl break-words font-display text-[2rem] uppercase leading-none sm:mt-7 sm:text-5xl md:text-[4.2rem] lg:text-[4.8rem]">Ship Spare Parts Supply &amp; Repairs</h1>
          </div>
        </section>

        <section className={`${shell} py-14 md:py-20`}>
          <p className="max-w-3xl text-[0.98rem] leading-relaxed text-muted-foreground md:text-[1.05rem]">{INTRO}</p>
          <div className="mt-10 grid gap-5 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
            <h2 className="font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl">Technical Ship Supply</h2>
            <p className="text-[0.98rem] leading-relaxed text-muted-foreground md:text-[1.05rem]">{TECHNICAL}</p>
          </div>
          <img src={sparePartsImage.url} alt="Original Ship Spare Parts Supply & Repairs photograph" className="mt-12 h-auto w-full" width={1920} height={687} loading="lazy" />
        </section>

        {CATALOG.map((section, index) => (
          <section key={section.title} className={index % 2 === 0 ? "border-y border-border bg-secondary/40" : "border-b border-border"}>
            <div className={`${shell} py-14 md:py-20`}>
              <h2 className="max-w-5xl break-words font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl">{section.title}</h2>
              <ul className="mt-10 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
                {section.items.map((item) => (
                  <li key={item.text} className="min-w-0 break-words border-t border-border py-3 text-[0.95rem] leading-relaxed text-muted-foreground">
                    {item.strong ? <strong className="text-foreground">{item.text}</strong> : item.text}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}

        <section className={`${shell} py-14 md:py-20`}>
          <p className="max-w-4xl text-[0.98rem] leading-relaxed"><strong>{RUBBER}</strong></p>
          <h2 className="mt-12 max-w-4xl break-words font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl">Emergency Repair – Overhauls and Technical Services</h2>
          <p className="mt-6 max-w-4xl text-[0.98rem] leading-relaxed text-muted-foreground md:text-[1.05rem]">{REPAIR}</p>
          <p className="mt-6 text-[0.98rem] leading-relaxed text-muted-foreground"><Link to="/contact" className="font-semibold text-primary underline underline-offset-4">Contact us</Link> today for all your inquiries.</p>
        </section>

        <section className="border-t border-border">
          <div className={`${shell} flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center md:py-20`}>
            <h2 className="font-display text-2xl uppercase leading-tight sm:text-3xl">Contact us today</h2>
            <div className="flex flex-wrap gap-3">
              <Button asChild className="h-auto px-5 py-3.5 text-[0.72rem] font-semibold uppercase tracking-[0.16em]">
                <Link to="/request">Request a service <ArrowRight aria-hidden /></Link>
              </Button>
              <Button asChild variant="outline" className="h-auto px-5 py-3.5 text-[0.72rem] font-semibold uppercase tracking-[0.16em]">
                <a href="tel:+2349161251826"><Phone aria-hidden /> +234 916 125 1826</a>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <OilGasEnquiryForm service="Ship Spare Parts Supply & Repairs" />
      <SiteFooter />
    </div>
  );
}
