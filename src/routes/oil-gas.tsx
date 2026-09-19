import { createFileRoute } from "@tanstack/react-router";
import { ServicePageLayout } from "@/components/site/service-page";
import oil from "@/assets/site/oil.jpg.asset.json";
import bunker from "@/assets/site/m-bunker.jpg.asset.json";
import underwater from "@/assets/site/m-underwater.jpg.asset.json";
import stevedores from "@/assets/site/m-stevedores.jpg.asset.json";

export const Route = createFileRoute("/oil-gas")({
  head: () => ({
    meta: [
      { title: "Oil & Gas Services — King Shipping Trading" },
      {
        name: "description",
        content:
          "Bunker and fresh water supply, marine waste removal, underwater services and offshore logistics support for energy operations at berth or at sea — from King Shipping Trading, Lagos.",
      },
      { property: "og:title", content: "Oil & Gas — Energy Logistics Support at Berth or at Sea" },
      {
        property: "og:description",
        content:
          "Bunker and fresh water supply, marine waste removal and offshore logistics support for energy operations at berth or at sea.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/oil-gas" }],
  }),
  component: OilGasPage,
});

const FEATURED = [
  {
    title: "Bunker / Fresh Water Supply",
    blurb: "Timely delivery of marine fuel and potable water to vessels at berth or offshore.",
    image: bunker.url,
    alt: "Bunker supply operation alongside a vessel",
  },
  {
    title: "Sludge-Slop Removal",
    blurb: "Safe and compliant disposal of marine waste, sludge, and oily water.",
    image: stevedores.url,
    alt: "Marine waste handling at a port terminal",
  },
  {
    title: "Under Water Services",
    blurb: "Expert underwater inspection, repair, and maintenance by certified divers.",
    image: underwater.url,
    alt: "Certified diver carrying out an underwater inspection",
  },
] as const;

const SERVICES = [
  [
    "Offshore Logistics Support",
    "Offshore logistics support for energy operations at berth or at sea.",
  ],
  [
    "Armed Men Onboard",
    "Provision of certified armed security personnel to ensure vessel protection in high-risk zones.",
  ],
  ["Security Boat Services", "Escort and patrol services for vessel protection and maritime safety."],
] as const;

function OilGasPage() {
  return (
    <ServicePageLayout
      eyebrow="Offshore energy · Marine support"
      title="Energy logistics support at berth or at sea"
      lede="Bunker and fresh water supply, marine waste removal and offshore logistics support — keeping vessels and installations running safely and on schedule."
      heroImage={oil.url}
      heroAlt="Offshore energy operations supported by King Shipping Trading"
      facts={[
        ["Head office", "Lagos, Nigeria"],
        ["Availability", "24/7 support"],
        ["Service points", "Berth & offshore"],
        ["Compliance", "International standards"],
      ]}
      statement="Marine support built for energy operations."
      statementBody={[
        "King Shipping Trading is a globally integrated maritime, logistics, oil & gas, and construction service provider, headquartered in Lagos, Nigeria.",
        "For energy operations we deliver bunker and fresh water supply, marine waste removal and offshore logistics support — keeping vessels and installations running safely, on schedule, at berth or at sea, with strict adherence to international standards.",
      ]}
      statementImage={bunker.url}
      statementAlt="Fuel and fresh water supplied to a vessel at berth"
      capabilitiesLabel="Oil & gas services"
      featured={FEATURED}
      services={SERVICES}
      ctaHeading="Request a quote for your next energy operation"
      related={[
        { to: "/maritime", label: "Maritime Services" },
        { to: "/logistics", label: "Logistics" },
        { to: "/construction", label: "Construction" },
      ]}
    />
  );
}
