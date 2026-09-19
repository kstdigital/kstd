import { createFileRoute } from "@tanstack/react-router";
import { ServicePageLayout } from "@/components/site/service-page";
import chandelling from "@/assets/site/m-chandelling.jpg.asset.json";
import stevedores from "@/assets/site/m-stevedores-bright.jpg.asset.json";
import husbandry from "@/assets/site/m-husbandry.jpg.asset.json";
import underwater from "@/assets/site/m-underwater.jpg.asset.json";
import shipmgmt from "@/assets/site/m-shipmgmt.jpg.asset.json";
import bunker from "@/assets/site/m-bunker.jpg.asset.json";
import bonded from "@/assets/site/m-bonded.jpg.asset.json";
import sludge from "@/assets/site/m-sludge.jpg.asset.json";
import armed from "@/assets/site/m-armed.jpg.asset.json";
import mooring from "@/assets/site/m-mooring.jpg.asset.json";
import charts from "@/assets/site/m-charts.jpg.asset.json";
import securityBoat from "@/assets/site/m-securityboat.jpg.asset.json";
import spares from "@/assets/site/m-spares.jpg.asset.json";


export const Route = createFileRoute("/maritime")({
  head: () => ({
    meta: [
      { title: "Maritime Services — King Shipping Trading" },
      {
        name: "description",
        content:
          "Ship chandelling, port stevedores, ship agency and husbandry, underwater services, bunkering, ship management, security and bonded terminal support from King Shipping Trading.",
      },
      { property: "og:title", content: "Comprehensive Maritime Solutions for Global Vessel Operations" },
      {
        property: "og:description",
        content:
          "A full suite of maritime services supporting seamless vessel operations across international waters, in port and offshore, 24/7.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/maritime" }],
  }),
  component: MaritimePage,
});

const FEATURED = [
  {
    title: "Ship Chandelling",
    blurb: "Supplying vessels with quality provisions, equipment, and technical stores at all ports.",
    image: chandelling.url,
    alt: "Ship stores and provisions prepared for delivery to a vessel",
  },
  {
    title: "Port Stevedores",
    blurb: "Professional loading and unloading of cargo with speed, safety, and precision.",
    image: stevedores.url,
    alt: "Containers being worked alongside a berthed vessel",
  },
  {
    title: "Ship Agency / Husbandry Services",
    blurb:
      "Full vessel support during port calls, including coordination with authorities and crew services.",
    image: husbandry.url,
    alt: "Port agency team attending a vessel during a port call",
  },
  {
    title: "Under Water Services",
    blurb: "Expert underwater inspection, repair, and maintenance by certified divers.",
    image: underwater.url,
    alt: "Certified diver carrying out an underwater hull inspection",
  },
] as const;

const SERVICES = [
  [
    "Sludge-Slop Removal",
    "Safe and compliant disposal of marine waste, sludge, and oily water.",
    sludge.url,
  ],
  [
    "Bunker-Fresh Water Supply",
    "Timely delivery of marine fuel and potable water to vessels at berth or offshore.",
    bunker.url,
  ],
  [
    "Ship Managment",
    "Comprehensive technical and crew management for efficient vessel operations.",
    shipmgmt.url,
  ],
  [
    "Armed Men Onboard",
    "Provision of certified armed security personnel to ensure vessel protection in high-risk zones.",
    armed.url,
  ],
  [
    "Mooring Ropes",
    "Reliable supply of high-strength mooring ropes and deck equipment.",
    mooring.url,
  ],
  [
    "Admiralty Charts Publication",
    "Accurate nautical charts and official publications to support safe navigation.",
    charts.url,
  ],
  [
    "Security Boat Services",
    "Escort and patrol services for vessel protection and maritime safety.",
    securityBoat.url,
  ],
  [
    "Ship Spare Parts Supply & Repairs",
    "Sourcing and installation of quality spare parts with skilled repair support.",
    spares.url,
  ],
  [
    "Bonded Terminal",
    "Secure bonded storage and handling solutions for vessels and cargo in transit.",
    bonded.url,
  ],
] as const;


function MaritimePage() {
  return (
    <ServicePageLayout
      eyebrow="Trusted experts in global vessel operations"
      title="Comprehensive maritime solutions"
      lede="A full suite of maritime services designed to support seamless vessel operations across international waters — in port and offshore, 24/7."
      heroImage={stevedores.url}
      heroAlt="Containers stacked at a port terminal with a vessel alongside"
      facts={[
        ["Head office", "Lagos, Nigeria"],
        ["Availability", "24/7 support"],
        ["Maritime services", "13 capabilities"],
        ["Coverage", "International ports"],
      ]}
      statement="Your trusted partner at sea, in port and offshore."
      statementBody={[
        "At King Shipping Trading, we deliver a full suite of maritime services designed to support seamless vessel operations across international waters. With decades of industry expertise and a global network, we provide reliable and efficient support from ship chandelling and port agency to underwater repairs, security, and ship management.",
        "Whether your vessel is in port or offshore, our skilled teams are ready to serve 24/7 with precision, professionalism, and strict adherence to international standards. We are your trusted partner at sea — ensuring smooth voyages, safe operations, and complete maritime support every step of the way.",
      ]}
      statementImage={shipmgmt.url}
      statementAlt="Vessel operations managed by the King Shipping Trading team"
      capabilitiesLabel="Maritime services"
      featured={FEATURED}
      services={SERVICES}
      ctaHeading="Request a quote for your next port call"
      related={[
        { to: "/logistics", label: "Logistics" },
        { to: "/oil-gas", label: "Oil & Gas" },
        { to: "/construction", label: "Construction" },
      ]}
    />
  );
}
