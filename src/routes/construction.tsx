import { createFileRoute } from "@tanstack/react-router";
import { ServicePageLayout } from "@/components/site/service-page";
import road from "@/assets/site/c-road.jpg.asset.json";
import warehouse from "@/assets/site/l-warehouse.jpg.asset.json";
import freight from "@/assets/site/l-freight.jpg.asset.json";
import about4 from "@/assets/site/about4.jpg.asset.json";

export const Route = createFileRoute("/construction")({
  head: () => ({
    meta: [
      { title: "Construction — King Shipping Trading" },
      {
        name: "description",
        content:
          "Road and bridge construction, culverts, school and hospital projects, residential housing and real estate development — delivered with precision, safety and efficiency.",
      },
      { property: "og:title", content: "Construction — Infrastructure and Building Development" },
      {
        property: "og:description",
        content:
          "Roads, bridges, culverts, schools, hospitals, housing and real estate development delivered with precision, safety and efficiency.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/construction" }],
  }),
  component: ConstructionPage,
});

const FEATURED = [
  {
    title: "Road Construction",
    blurb: "Durable and expertly engineered roadways for urban and rural infrastructure.",
    image: road.url,
    alt: "Newly constructed road under heavy transport use",
  },
  {
    title: "Culvert Installation",
    blurb: "Professional culvert construction for effective water drainage and flood control.",
    image: warehouse.url,
    alt: "Construction materials and drainage works on site",
  },
  {
    title: "School Maintenance & Renovation",
    blurb: "Restoring and upgrading educational facilities to create safer learning environments.",
    image: freight.url,
    alt: "Renovation and facility upgrade works in progress",
  },
] as const;

const SERVICES = [
  ["Bridge Construction", "Safe, long lasting bridges designed to connect communities and boost mobility."],
  [
    "Hospital Construction & Rehabilitation",
    "Building and renovating healthcare centers with functionality and care in mind.",
  ],
  [
    "Residential Housing Projects",
    "Quality-driven housing development for individuals, communities, and government contracts.",
  ],
  [
    "Real Estate Development",
    "End to end project execution — from land development to property construction and sales.",
  ],
  [
    "Public Infrastructure Maintenance",
    "Ongoing repair and maintenance of roads, buildings, and public utilities.",
  ],
  ["Facility Upgrades & Expansion", "Expanding and modernizing existing structures to meet evolving needs."],
] as const;

function ConstructionPage() {
  return (
    <ServicePageLayout
      eyebrow="Infrastructure & building development"
      title="Building infrastructure that lasts"
      lede="Road and bridge construction, culverts, schools, hospitals, housing and real estate development — delivered with precision, safety and efficiency."
      heroImage={about4.url}
      heroAlt="Heavy transport and infrastructure work on a construction project"
      facts={[
        ["Head office", "Lagos, Nigeria"],
        ["Project types", "Public & private"],
        ["Construction services", "9 capabilities"],
        ["Delivery", "Precision, safety, efficiency"],
      ]}
      statement="Precision, safety and efficiency on every project."
      statementBody={[
        "Our construction division delivers road and bridge construction, culvert installation, school and hospital projects, residential housing and real estate development for communities, private clients and government contracts.",
        "From land development to property construction, and from new build to ongoing maintenance of roads, buildings and public utilities, every project is executed with precision, safety and efficiency.",
      ]}
      statementImage={road.url}
      statementAlt="Completed road infrastructure project"
      capabilitiesLabel="Construction services"
      featured={FEATURED}
      services={SERVICES}
      ctaHeading="Request a quote for your next project"
      related={[
        { to: "/maritime", label: "Maritime Services" },
        { to: "/logistics", label: "Logistics" },
        { to: "/oil-gas", label: "Oil & Gas" },
      ]}
    />
  );
}
