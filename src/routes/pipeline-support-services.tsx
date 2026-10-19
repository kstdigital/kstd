import { createFileRoute } from "@tanstack/react-router";
import { OilGasDetailPage } from "@/components/site/oilgas-detail";
import img from "@/assets/site/pipeline-support-services.jpg.asset.json";

const title = "Pipeline Support Services — King Shipping Trading";
const description = "Pipeline support services from King Shipping Trading: pipeline material supply, heavy cargo transport, construction and maintenance logistics, and cathodic protection supply.";
const url = "https://kingshippingtradings.com/pipeline-support-services";

export const Route = createFileRoute("/pipeline-support-services")({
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
      title="Pipeline Support Services"
      image={img.url}
      intro={[
        <>Pipelines are the backbone of energy infrastructure transporting crude oil, refined products, gas, and chemicals across vast distances with unmatched efficiency. But maintaining a safe, operational, and high-performing pipeline network requires more than just installation. It demands <strong>continuous support, specialized logistics, and technical services</strong> that ensure integrity, efficiency, and regulatory compliance.</>,
        <>At <strong>King Shipping Trading</strong>, we offer <strong>end-to-end Pipeline Support Services</strong> tailored to the unique challenges of oil and gas infrastructure. From material supply and equipment delivery to on-site support and logistics coordination, we provide critical services that keep pipelines flowing and your projects moving.</>,
      ]}
      what={{
        heading: "What Are Pipeline Support Services?",
        lead: <>Pipeline support services encompass all <strong>logistics, procurement, maintenance, and operational support activities</strong> necessary for the successful execution and longevity of pipeline projects. These include:</>,
        items: ["Delivery of pipes, valves, fittings, and accessories", "Transportation and offloading of heavy pipeline materials", "Right-of-way logistics and site preparation support", "Equipment rental and fuel supply for construction teams", "Supply of welding kits, protective gear, and consumables", "Cathodic protection and corrosion control product delivery", "Emergency logistics and replacement part supply", "Crew support, accommodation logistics, and mobile camps"],
        after: <>Whether it’s for <strong>pipeline construction, repairs, maintenance, or shutdown support</strong>, KST provides tailored solutions backed by logistical precision and field experience.</>,
      }}
      why={{
        heading: "Why You Should Choose King Shipping Trading for Pipeline Support",
        lead: <>At <strong>King Shipping Trading (KST)</strong>, we bring a unique blend of <strong>logistics expertise, procurement capability, and field readiness</strong> to pipeline support. We work with pipeline EPCs, contractors, energy firms, and government agencies to deliver results that meet safety, timeline, and budget expectations.</>,
        items: [
          ["Procurement & Supply of Pipeline Materials", <>We supply high-quality <strong>steel pipes, HDPE pipes, flanges, elbows, valves, gaskets, fasteners</strong>, and other pipeline essentials sourced from trusted manufacturers and delivered to your site, anywhere in Nigeria or the region.</>],
          ["Heavy Cargo & Long-Haul Transport", <>Our fleet and logistics partners handle <strong>long-distance transport of large-diameter pipes, coils, and heavy equipment</strong> using low-beds, trailers, and crane trucks—complete with road permits and escorts when required.</>],
          ["Construction & Maintenance Logistics", <>We provide full logistical support for on-site teams: <strong>fuel delivery, water supply, equipment rentals, temporary shelters</strong>, and more. This ensures your field operations are efficient and self-sufficient.</>],
          ["Emergency Support & Replacement Logistics", <>In case of failures or urgent repairs, we respond rapidly with <strong>critical component delivery, spare parts sourcing</strong>, and emergency crew mobilization services.</>],
          ["Corrosion & Cathodic Protection Material Supply", <>We supply <strong>anodes, junction boxes, bonding cables, test stations</strong>, and other CP system components to protect your pipelines from corrosion and maintain integrity over time.</>],
          ["Experienced Project Coordination", <>Our logistics experts understand the sequence and timeline of pipeline projects. We coordinate <strong>delivery scheduling, staging, and unloading</strong> to avoid site congestion or material mishandling.</>],
        ],
      }}
      lists={[
        { heading: "Industries We Serve", items: [<strong>Oil &amp; Gas Pipeline Operators</strong>, <strong>Pipeline Construction Contractors (EPCs)</strong>, <strong>Midstream and Utility Companies</strong>, <strong>Government Infrastructure Projects</strong>, <strong>Energy and Power Transmission Projects</strong>, <strong>Offshore-to-Onshore Pipeline Interfaces</strong>] },
      ]}
      trust={{ heading: "What Makes King Shipping Trading Stand Out?", items: ["Proven field support for major energy and construction firms", "Deep knowledge of Nigeria’s terrain and logistical challenges", "Fast delivery timelines and emergency response capability", "Licensed and certified for handling industrial and oilfield materials", "Seamless integration with warehousing, freight, and customs services", "Transparent, project-specific pricing and documentation"] }}
      closing={[
        <>In pipeline operations, every mile matters and so does every delivery, every part, and every logistical decision. With <strong>King Shipping Trading</strong>, you gain a logistics partner who doesn’t just understand the complexity of pipelines, but knows how to <strong>support them from the ground up</strong>.</>,
        "From procurement to project site, from emergency supply to long-term logistics, our pipeline support services keep your infrastructure strong, your timelines tight, and your team ready.",
      ]}
    />
  );
}
