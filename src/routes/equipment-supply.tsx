import { createFileRoute } from "@tanstack/react-router";
import { OilGasDetailPage } from "@/components/site/oilgas-detail";
import img from "@/assets/site/equipment-supply.jpg.asset.json";

const title = "Equipment Supply — King Shipping Trading";
const description = "Equipment supply from King Shipping Trading: sourcing, inspection and delivery of certified oilfield, marine, construction and industrial equipment.";
const url = "https://kingshippingtradings.com/equipment-supply";

export const Route = createFileRoute("/equipment-supply")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: url }],
  }),
  component: Page,
});

function Page() {
  return (
    <OilGasDetailPage
      title="Equipment Supply"
      image={img.url}
      intro={[
        <>Whether you’re operating in oil &amp; gas, marine, construction, energy, or logistics, your success depends on access to the right equipment <strong>at the right time, in the right condition, and at the right price</strong>. From offshore rigs to inland construction sites, delays in equipment procurement can stall projects, increase costs, and create safety risks.</>,
        <>At <strong>King Shipping Trading</strong>, we specialize in <strong>Equipment Supply Services</strong> that are reliable, responsive, and built around your operational needs. We source, procure, and deliver certified industrial, mechanical, marine, and energy equipment for a wide range of clients across Africa and beyond.</>,
      ]}
      what={{
        lead: <><strong>Equipment supply</strong> involves the procurement, handling, inspection, packaging, and delivery of specialized or general-purpose machinery, tools, and components needed for operational, maintenance, or project execution. These can be:</>,
        items: ["Offshore drilling and rig tools", "Construction machinery and spare parts", "Marine engines and onboard systems", "Generators, compressors, and pumps", "Lifting and hoisting equipment", "Safety and firefighting systems", "Electricals, valves, fittings, and instrumentation", "Workshop tools, hand tools, and industrial consumables"],
        after: <>Our role is to <strong>bridge the gap between suppliers and your operational site</strong>, ensuring timely delivery and quality assurance.</>,
      }}
      why={{
        heading: "Why You Should Choose King Shipping Trading for Equipment Supply",
        lead: <>At <strong>King Shipping Trading (KST)</strong>, we are not just vendors we are <strong>procurement partners</strong> who understand the demands of high-stakes, time-sensitive industries.</>,
        items: [
          ["Sourcing from Global OEMs and Trusted Brands", <>We procure directly from <strong>certified manufacturers</strong>, original equipment manufacturers (OEMs), and authorized distributors. This ensures <strong>authenticity, warranties</strong>, and compliance with international standards.</>],
          ["Fast and Flexible Procurement Process", <>We move quickly to <strong>source, inspect, and deliver</strong> critical equipment, even for urgent or custom orders. Our supply team is trained to handle complex RFQs and technical specifications</>],
          ["Offshore, Onshore & Industrial Equipment Expertise", <>From FPSOs and drilling platforms to construction yards and port terminals, we understand what each environment requires and <strong>match the right equipment to your industry</strong>.</>],
          ["Integrated Delivery and Logistics Support", <>We handle <strong>packaging, customs clearance, and last-mile delivery</strong> across Nigeria and regional Africa reducing your burden and ensuring timely arrival at your facility or project site.</>],
          ["Quality Inspection & Documentation", <>Every item is <strong>checked for defects, compatibility, and certifications</strong> before dispatch. We also provide manuals, datasheets, calibration certificates, and warranty support where applicable.</>],
          ["Local and International Coverage", <>We maintain relationships with suppliers across <strong>Europe, Asia, the Middle East, and the U.S.</strong>, and also support <strong>local sourcing</strong> to reduce lead times when needed.</>],
        ],
      }}
      lists={[]}
      trust={{ heading: "Why Clients Choose King Shipping Trading", items: ["One-stop sourcing and procurement solution", "Deep understanding of project-based and operational needs", "Fast turnaround for quotes, dispatch, and delivery", "Technical advisory and specification matching", "Global reach with regional logistics capability", "Transparent pricing and supply chain integrity"] }}
      closing={[
        <>Your operations are only as strong as the equipment that powers them. That’s why having the right supply partner makes all the difference. At <strong>King Shipping Trading</strong>, we combine <strong>technical knowledge, global sourcing reach, and logistical precision</strong> to keep your projects running on time and your teams equipped for success.</>,
        "Whether you’re building a refinery, supplying a rig, or maintaining a fleet we’ve got the tools and equipment to keep your operations moving.",
      ]}
    />
  );
}
