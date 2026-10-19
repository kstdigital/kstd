import { createFileRoute } from "@tanstack/react-router";
import { OilGasDetailPage } from "@/components/site/oilgas-detail";
import img from "@/assets/site/waste-management-services.jpg.asset.json";

const title = "Waste Management Services — King Shipping Trading";
const description = "Oil and gas waste management from King Shipping Trading: collection, transport, treatment and compliant disposal of hazardous and non-hazardous oilfield waste.";
const url = "https://kingshippingtradings.com/waste-management-services";

export const Route = createFileRoute("/waste-management-services")({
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
      title="Waste Management Services"
      image={img.url}
      intro={[
        "The oil and gas industry generates a wide range of waste — from drilling fluids and contaminated soil to chemical residues and general operational waste. If not handled properly, these by-products can pose serious threats to the environment, workforce safety, regulatory compliance, and corporate reputation.",
        "At King Shipping Trading, we provide end-to-end Waste Management Services designed specifically for the oil and gas sector. We help operators safely collect, transport, treat, and dispose of hazardous and non-hazardous waste in compliance with national and international environmental standards. Our goal is simple: protect your operations, the environment, and the communities you work in.",
      ]}
      what={{
        heading: "What Is Waste Management in Oil & Gas?",
        lead: <><strong>Waste management services</strong> in oil and gas include the identification, segregation, collection, treatment, recycling, and final disposal of waste generated during exploration, drilling, production, refining, maintenance, and decommissioning.<br /><br />Types of waste include:</>,
        items: ["Drilling cuttings and mud", "Oil-contaminated soil and sludge", "Produced water and effluents", "Spent chemicals and catalysts", "Tank bottom sludge", "PPE, rags, and operational consumables", "Domestic and general solid waste from camps", "Medical and biohazardous waste"],
        after: <>These materials require <strong>careful classification and handling</strong> due to their potential toxicity, flammability, and environmental impact.</>,
      }}
      why={{
        heading: "Why You Should Choose King Shipping Trading for Waste Management",
        lead: <>At <strong>King Shipping Trading (KST)</strong>, we don’t just dispose of waste we offer <strong>strategic environmental solutions</strong> that are safe, traceable, cost-effective, and regulatory-compliant. From offshore rigs to inland terminals, we help you manage waste responsibly, professionally, and sustainably.</>,
        items: [
          ["Licensed for Hazardous and Non-Hazardous Waste Handling", <>We are fully authorized to collect, transport, and dispose of <strong>hazardous (HAZWASTE)</strong> and <strong>non-hazardous waste</strong>, in compliance with all regulatory requirements.</>],
          ["Site Waste Audits & Classification", <>We conduct thorough waste assessments to <strong>classify, quantify, and segregate</strong> waste streams, ensuring proper containment and disposal per environmental laws.</>],
          ["Onshore & Offshore Waste Collection", <>Whether from <strong>drilling platforms, FPSOs, tank farms, or base camps</strong>, we deploy trained teams and certified equipment to safely remove all forms of operational waste.</>],
          ["Treatment, Recovery, and Recycling", <>We promote sustainability by offering <strong>oil recovery</strong>, <strong>wastewater treatment</strong>, <strong>chemical neutralization</strong>, and <strong>recycling of materials</strong> where feasible.</>],
          ["Safe Transportation & Disposal at Approved Facilities", <>We use <strong>sealed, certified transport units</strong> and partner with <strong>licensed disposal and treatment centers</strong>, ensuring zero leakages and full chain-of-custody documentation.</>],
          ["Compliance Documentation & Audit Readiness", <>We provide all necessary <strong>waste manifests, tracking sheets, disposal certificates</strong>, and compliance logs for environmental audits and regulatory inspections.</>],
          ["Emergency Spill Waste Management", <>In case of spills or accidental discharges, we respond rapidly with <strong>containment booms, absorbents, and cleanup teams</strong>—and handle all post-spill waste in accordance with best practices.</>],
        ],
      }}
      lists={[
        { heading: "Types of Waste We Handle", items: ["Oil-based and water-based drilling mud", "Tank and pipeline sludge", "Hydrocarbon-contaminated soil", "Expired chemicals and lubricants", "PPE, filters, absorbents, and oily rags", "Sanitary and kitchen waste from field camps", "Sharps and medical waste (for HSE/clinic facilities)", "Wastewater and sewage"] },
      ]}
      trust={{ heading: "Why Clients Choose King Shipping Trading", items: ["Full lifecycle waste management from collection to disposal", "Environmentally responsible and audit ready solutions", "Deep understanding of oilfield logistics and terrain challenges", "Trained, certified, and equipped waste handling teams", "Transparent reporting and cost control", "Integration with your existing HSE and ESG systems"] }}
      closing={[
        <>Waste is an unavoidable part of oil and gas operations but <strong>how you manage it defines your company’s environmental footprint and risk exposure</strong>. With <strong>King Shipping Trading</strong>, you get a waste management partner who brings <strong>experience, compliance, and care</strong> to every job. We don’t just remove waste we <strong>protect your operations, your people, and the planet.</strong></>,
      ]}
    />
  );
}
