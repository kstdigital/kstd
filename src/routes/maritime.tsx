import { createFileRoute } from "@tanstack/react-router";
import { ServicePageLayout } from "@/components/site/service-page";
import chandelling from "@/assets/site/m-chandelling.jpg";
import stevedores from "@/assets/site/m-stevedores-bright.jpg";
import husbandry from "@/assets/site/m-husbandry.jpg";
import underwater from "@/assets/site/m-underwater.jpg";
import shipmgmt from "@/assets/site/m-shipmgmt.jpg";
import bunker from "@/assets/site/m-bunker.jpg";
import bonded from "@/assets/site/m-bonded.jpg";
import sludge from "@/assets/site/m-sludge.jpg";
import armed from "@/assets/site/m-armed.jpg";
import mooring from "@/assets/site/m-mooring.jpg";
import charts from "@/assets/site/m-charts.jpg";
import securityBoat from "@/assets/site/m-securityboat.jpg";
import spares from "@/assets/site/m-spares.jpg";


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
      { property: "og:url", content: "https://kingshippingtradings.com/maritime" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/maritime" }],
  }),
  component: MaritimePage,
});

const FEATURED = [
  {
    title: "Ship Chandelling",
    blurb: "Supplying vessels with quality provisions, equipment, and technical stores at all ports.",
    image: chandelling,
    alt: "Ship stores and provisions prepared for delivery to a vessel",
    to: "/ship-chandelling",
  },
  {
    title: "Port Stevedores",
    blurb: "Professional loading and unloading of cargo with speed, safety, and precision.",
    image: stevedores,
    alt: "Containers being worked alongside a berthed vessel",
    to: "/port-stevedores",
  },
  {
    title: "Ship Agency / Husbandry Services",
    blurb:
      "Full vessel support during port calls, including coordination with authorities and crew services.",
    image: husbandry,
    alt: "Port agency team attending a vessel during a port call",
    to: "/ship-agency-husbandry",
  },
  {
    title: "Under Water Services",
    blurb: "Expert underwater inspection, repair, and maintenance by certified divers.",
    image: underwater,
    alt: "Certified diver carrying out an underwater hull inspection",
    to: "/underwater-services",
  },
] as const;

const SERVICES = [
  [
    "Sludge-Slop Removal",
    "Safe and compliant disposal of marine waste, sludge, and oily water.",
    sludge,
    "/sludge-slop-removal",
  ] as const,
  [
    "Bunker-Fresh Water Supply",
    "Timely delivery of marine fuel and potable water to vessels at berth or offshore.",
    bunker,
    "/bunker-fresh-water-supply",
  ] as const,
  [
    "Ship Managment",
    "Comprehensive technical and crew management for efficient vessel operations.",
    shipmgmt,
    "/ship-management",
  ] as const,
  [
    "Armed Men Onboard",
    "Provision of certified armed security personnel to ensure vessel protection in high-risk zones.",
    armed,
    "/armed-men-onboard",
  ],
  [
    "Mooring Ropes",
    "Reliable supply of high-strength mooring ropes and deck equipment.",
    mooring,
    "/mooring-ropes-supply",
  ] as const,
  [
    "Admiralty Charts Publication",
    "Accurate nautical charts and official publications to support safe navigation.",
    charts,
    "/admiralty-charts-publication",
  ],
  [
    "Security Boat Services",
    "Escort and patrol services for vessel protection and maritime safety.",
    securityBoat,
    "/security-boat-services",
  ],
  [
    "Ship Spare Parts Supply & Repairs",
    "Sourcing and installation of quality spare parts with skilled repair support.",
    spares,
    "/ship-spare-parts-supply-repairs",
  ],
  [
    "Bonded Terminal",
    "Secure bonded storage and handling solutions for vessels and cargo in transit.",
    bonded,
  ],
] as const;


function MaritimePage() {
  return (
    <ServicePageLayout
      eyebrow="Trusted experts in global vessel operations"
      title="Comprehensive maritime solutions"
      lede="A full suite of maritime services designed to support seamless vessel operations across international waters — in port and offshore, 24/7."
      heroImage={stevedores}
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
      statementImage={shipmgmt}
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
