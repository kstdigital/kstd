import { createFileRoute } from "@tanstack/react-router";
import { OilGasDetailPage } from "@/components/site/oilgas-detail";
import img from "@/assets/site/terminal-operations-management.jpg.asset.json";

const title = "Terminal Operations Management — King Shipping Trading";
const description = "Terminal operations management from King Shipping Trading: vessel berthing, product loading and offloading, tank farm inventory, custody transfer and HSSE compliance.";
const url = "https://kingshippingtradings.com/terminal-operations-management";

export const Route = createFileRoute("/terminal-operations-management")({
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
      title="Terminal Operations Management"
      image={img.url}
      intro={[
        <>Oil and gas terminals are high-value, high-risk environments—serving as critical hubs for the <strong>storage, handling, transfer, and distribution</strong> of petroleum products, chemicals, LNG, and crude oil. Whether at a jetty, depot, or tank farm, <strong>terminal operations must be seamless, safe, and compliant</strong> with international standards.</>,
        <>At <strong>King Shipping Trading</strong>, we provide professional <strong>Terminal Operations Management Services</strong> that ensure your facility runs efficiently, safely, and in full compliance with regulatory frameworks. From bulk liquid handling to cargo documentation and HSSE oversight, we manage terminal logistics with precision and accountability.</>,
      ]}
      what={{
        heading: "What Is Terminal Operations Management in Oil & Gas?",
        lead: <><strong>Terminal operations management</strong> involves the day-to-day oversight and execution of all processes within a petroleum or gas terminal. These may include:</>,
        items: ["Vessel berthing and unberthing coordination", "Product loading and offloading (ship-to-shore / shore-to-ship)", "Pipeline interface and custody transfer", "Tank farm inventory management", "Quality assurance and sampling", "HSSE (Health, Safety, Security & Environment) compliance", "Metering and documentation of deliveries", "Equipment and pump station management", "Emergency response and incident control"],
        after: <>Efficient terminal operations are vital for <strong>minimizing product loss, avoiding delays, preventing hazards</strong>, and ensuring operational transparency.</>,
      }}
      why={{
        heading: "Why You Should Work with King Shipping Trading for Terminal Operations Management",
        lead: <>At <strong>King Shipping Trading (KST)</strong>, we bring a unique combination of <strong>field experience, logistics coordination, and oil &amp; gas expertise</strong> to manage terminal operations with the discipline your assets deserve.</>,
        items: [
          ["Full-Spectrum Terminal Operations Services", <>We manage all key aspects of terminal operations— <strong>from vessel interface to product metering</strong>, stock reconciliation, and pipeline control. Our team ensures every movement is recorded and risk-managed.</>],
          ["Certified and Trained Operational Team", <>Our personnel are trained in <strong>ISGOTT protocols</strong>, <strong>tank farm safety</strong>, <strong>fire control</strong>, <strong>emergency response</strong>, and <strong>safe chemical/product handling</strong>. We deploy professionals who understand both procedures and practical fieldwork.</>],
          ["Marine Coordination & Jetty Management", "We coordinate berthing schedules, draft surveys, tugboat arrangements, mooring support, and compliance inspections ensuring timely and secure product reception and dispatch."],
          ["Inventory & Custody Transfer Management", <>We ensure precise <strong>stock control</strong>, <strong>volume reconciliation</strong>, and <strong>custody transfer accuracy</strong> with real-time tracking and meter calibration. This reduces product losses and disputes with stakeholders.</>],
          ["Compliance & Documentation Oversight", <>KST ensures all terminal activities comply with <strong>DPR/NMDPRA</strong>, <strong>NPA</strong>, and <strong>port health</strong> standards. We manage permits, documentation, pre-arrival clearance, and discharge certificates.</>],
          ["Health, Safety & Environmental Assurance (HSSE)", <>Our operations are built on a <strong>zero-incident</strong> culture. We implement strict HSSE measures for personnel safety, equipment handling, and environmental protection—backed by emergency response planning.</>],
          ["Custom Reporting and Transparency", <>We provide <strong>daily reports, delivery logs, product quality certificates</strong>, and marine traffic updates—giving our clients full operational visibility.</>],
        ],
      }}
      lists={[
        { heading: "Terminal Types We Support", items: [<strong>Crude Oil Terminals</strong>, <strong>Petroleum Tank Farms (AGO, PMS, DPK, ATK)</strong>, <strong>LPG and LNG Terminals</strong>, <strong>Chemical and Specialty Fluid Terminals</strong>, <strong>Marine Loading Jetties &amp; SPM Buoys</strong>, <strong>Pipeline Interface Terminals</strong>] },
      ]}
      trust={{ heading: "Why Clients Choose King Shipping Trading", items: ["24/7 operational capability", "Local regulatory expertise combined with global best practices", "Technical staff with years of field and control room experience", "Transparent, documented processes", "Integrated logistics, manpower, and fuel supply capabilities", "HSSE-compliant and audit-ready systems"] }}
      closing={[
        <>In terminal operations, <strong>precision, safety, and reliability</strong> are non-negotiable. Delays, leaks, or compliance failures can lead to <strong>financial losses, reputational damage, and environmental disasters</strong>. That’s why major operators turn to <strong>King Shipping Trading</strong> for professional <strong>Terminal Operations Management</strong> to safeguard their assets, streamline product flow, and meet the highest standards of control.</>,
      ]}
    />
  );
}
