import { createFileRoute } from "@tanstack/react-router";
import { ServicePageLayout } from "@/components/site/service-page";
import freight from "@/assets/site/l-freight.jpg.asset.json";
import warehouse from "@/assets/site/l-warehouse.jpg.asset.json";
import bonded from "@/assets/site/m-bonded.jpg.asset.json";

export const Route = createFileRoute("/logistics")({
  head: () => ({
    meta: [
      { title: "Logistics — King Shipping Trading" },
      {
        name: "description",
        content:
          "Freight forwarding and cargo handling by sea, land and air — end-to-end movement of your goods from origin to final delivery, with bonded storage and real-time tracking.",
      },
      { property: "og:title", content: "Logistics — Seamless Freight and Cargo Solutions" },
      {
        property: "og:description",
        content:
          "Freight forwarding and cargo handling by sea, land and air, moving your goods from origin to final delivery.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/logistics" }],
  }),
  component: LogisticsPage,
});

const FEATURED = [
  {
    title: "Freight Forwarding",
    blurb:
      "Freight forwarding by sea, land and air — one coordinated network moving your goods from origin to final delivery.",
    image: freight.url,
    alt: "Freight being moved through a terminal",
  },
  {
    title: "Cargo Handling",
    blurb: "Professional cargo handling by sea, land and air, managed end to end.",
    image: warehouse.url,
    alt: "Cargo handled inside a warehouse facility",
  },
  {
    title: "Bonded Terminal",
    blurb: "Secure bonded storage and handling solutions for vessels and cargo in transit.",
    image: bonded.url,
    alt: "Bonded terminal storage area",
  },
] as const;

const SERVICES = [
  [
    "End-to-End Movement",
    "From origin to final delivery, your goods move through one coordinated logistics network.",
  ],
  [
    "Global Reach",
    "With a strategic presence across Africa, Asia, Europe, and South America, we serve clients worldwide.",
  ],
  ["Real-Time Tracking", "Follow your shipment at every stage with our real-time tracking system."],
] as const;

function LogisticsPage() {
  return (
    <ServicePageLayout
      eyebrow="Seamless freight and cargo solutions"
      title="Your goods, moved end to end"
      lede="Freight forwarding and cargo handling by sea, land and air — one coordinated network from origin to final delivery."
      heroImage={freight.url}
      heroAlt="Freight containers being moved through a terminal"
      facts={[
        ["Head office", "Lagos, Nigeria"],
        ["Modes", "Sea · Land · Air"],
        ["Coverage", "Africa, Asia, Europe, South America"],
        ["Visibility", "Real-time tracking"],
      ]}
      statement="One coordinated network, from origin to final delivery."
      statementBody={[
        "We provide freight forwarding and cargo handling by sea, land and air — moving your goods through a single coordinated logistics network from origin to final delivery, with secure bonded storage where it is needed.",
        "With a strategic presence across Africa, Asia, Europe, and South America, we serve clients worldwide, and our real-time tracking system lets you follow your shipment at every stage.",
      ]}
      statementImage={warehouse.url}
      statementAlt="Cargo stored and handled inside a warehouse facility"
      capabilitiesLabel="Logistics services"
      featured={FEATURED}
      services={SERVICES}
      ctaHeading="Request a quote for your next shipment"
      related={[
        { to: "/maritime", label: "Maritime Services" },
        { to: "/oil-gas", label: "Oil & Gas" },
        { to: "/construction", label: "Construction" },
      ]}
    />
  );
}
