import { createFileRoute } from "@tanstack/react-router";
import { OilGasDetailPage } from "@/components/site/oilgas-detail";
import img from "@/assets/site/safety-equipment-supply.jpg.asset.json";

const title = "Safety Equipment Supply — King Shipping Trading";
const description = "Safety equipment supply from King Shipping Trading: certified PPE, fire safety systems, gas detection and emergency rescue gear for onshore and offshore oil and gas operations.";
const url = "https://kingshippingtradings.com/safety-equipment-supply";

export const Route = createFileRoute("/safety-equipment-supply")({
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
      title="Safety Equipment Supply"
      image={img.url}
      intro={[
        <>In the oil and gas industry, safety is not just a guideline, it’s a <strong>critical operational requirement</strong>. From upstream exploration to downstream refining, hazardous conditions, high-pressure systems, and flammable materials make personal and environmental safety a top priority. The difference between a routine job and a major incident often comes down to the <strong>quality and availability of safety equipment</strong>.</>,
        <>At <strong>King Shipping Trading</strong>, we deliver <strong>certified Safety Equipment Supply services</strong> that help protect lives, prevent incidents, and ensure full compliance with national and international safety regulations. Whether you’re outfitting a new rig, restocking your HSE inventory, or preparing for a shutdown, we are your trusted partner for <strong>PPE, fire safety systems, gas detection, and more.</strong></>,
      ]}
      what={{
        lead: <><strong>Safety Equipment Supply</strong> refers to the sourcing, procurement, and delivery of <strong>personal protective equipment (PPE), fire prevention tools, gas detection systems, emergency response kits, and environmental safety gear</strong> used in oilfield operations.<br /><br />These items are required for:</>,
        items: ["Worker protection", "Fire and explosion prevention", "Hazardous gas and chemical detection", "Spill control and environmental safety", "Emergency evacuation and rescue", "Compliance with HSE, OSHA, ISO, and local oilfield safety laws"],
      }}
      why={{
        heading: "Why You Should Choose King Shipping Trading for Safety Equipment Supply",
        lead: <>At <strong>King Shipping Trading (KST)</strong>, we provide <strong>reliable, certified, and timely supply of safety equipment</strong> backed by technical support and industry knowledge. We know what your team needs—and we deliver it with precision.</>,
        items: [
          ["Certified Products from Trusted Manufacturers", <>All our safety items come with <strong>certification and compliance documentation</strong> (CE, ANSI, ISO, ATEX, etc.), ensuring your operations meet both internal policies and legal requirements.</>],
          ["Complete PPE and HSE Inventory", <>We supply <strong>head-to-toe protection gear</strong>, fire safety equipment, environmental protection kits, and more—ready for daily use, shutdowns, turnarounds, or offshore deployment.</>],
          ["Customized Kits for Industry-Specific Needs", <>Whether it’s a rig crew, maintenance team, or confined space workers, we build <strong>custom safety kits</strong> that match your operation’s unique risks and job roles.</>],
          ["Emergency Delivery & Stock Replenishment", <>Need urgent restocking before a rig mobilization or shutdown? We offer <strong>rapid delivery and emergency logistics</strong> to ensure your teams are never unprotected.</>],
          ["Technical Advisory and Compatibility Support", "Not sure what meets your specs? Our team helps you choose the right equipment for your environment, roles, and risk profile."],
          ["Offshore-Ready and Flame-Retardant Options", <>We provide <strong>marine-grade, fire-retardant, and oil-resistant</strong> safety gear built for offshore and extreme oilfield environments.</>],
        ],
      }}
      groups={{
        heading: "Products We Supply",
        items: [
          { heading: "Personal Protective Equipment (PPE):", items: ["Hard hats, face shields, goggles", "Flame-retardant coveralls (FR), gloves, boots", "Respirators and self-contained breathing apparatus (SCBA)", "Safety harnesses, lifelines, and fall arrest systems", "Hearing protection and impact-resistant clothing"] },
          { heading: "Fire Safety & Prevention:", items: ["Fire extinguishers (ABC, CO₂, foam, dry chemical)", "Fire blankets, fire hoses, and hose reels", "Fire & gas detection panels and alarms", "Emergency response kits and spill containment units"] },
          { heading: "Gas Detection & Environmental Monitoring:", items: ["Portable and fixed gas detectors (H₂S, CH₄, CO, O₂)", "Leak detectors and flammable vapor alarms", "Calibration kits and sensor replacements"] },
          { heading: "Emergency & Rescue Gear:", items: ["Stretchers, trauma bags, first aid kits", "Lifebuoys, survival suits, immersion suits", "Emergency escape breathing devices (EEBD)", "Eye wash stations and emergency showers"] },
        ],
      }}
      lists={[
        { heading: "Industries & Facilities We Support", items: ["Onshore and offshore oil & gas platforms", "FPSOs and marine vessels", "Refineries and petrochemical plants", "Pipeline and tank farm operations", "Industrial construction and shutdowns", "Subsea and diving service providers"] },
      ]}
      trust={{ heading: "Why Clients Trust King Shipping Trading", items: ["Direct supply chain with verified global OEMs", "Tailored delivery schedules for offshore and remote sites", "Field-tested safety products with long service life", "HSE compliance guaranteed", "Transparent pricing and full certification", "Local stockholding and fast response time"] }}
      closing={[
        <>In high-risk oil and gas environments, <strong>safety isn’t optional, it’s essential</strong>. Every minute without the right equipment is a risk you can’t afford. At <strong>King Shipping Trading</strong>, we make sure your teams are equipped to work safely, efficiently, and in full compliance with all industry standards.</>,
        "Let us handle your safety gear, so you can focus on operations with confidence.",
      ]}
    />
  );
}
