import { createFileRoute } from "@tanstack/react-router";
import { OilGasDetailPage } from "@/components/site/oilgas-detail";
import img from "@/assets/site/fuel-lubricant-delivery.jpg.asset.json";

const title = "Fuel & Lubricant Delivery — King Shipping Trading";
const description = "Fuel and lubricant delivery from King Shipping Trading: diesel, marine gas oil, hydraulic oils, engine lubricants and greases supplied onshore and offshore.";
const url = "https://kingshippingtradings.com/fuel-lubricant-delivery";

export const Route = createFileRoute("/fuel-lubricant-delivery")({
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
      title="Fuel & Lubricant Delivery"
      image={img.url}
      intro={[
        <>Whether on land or offshore, in a construction yard or aboard a vessel, <strong>fuel and lubricants are the lifeblood of operations</strong>. From powering heavy equipment and vehicles to maintaining machinery performance and reducing wear and tear, timely and high-quality delivery of fuels and lubricants is essential for productivity and safety.</>,
        <>At <strong>King Shipping Trading</strong>, we specialize in the <strong>delivery and supply of fuels, oils, and lubricants</strong> for industrial, maritime, and offshore clients. Our comprehensive service ensures that you receive the right products, in the right quantity, at the right time safely and efficiently.</>,
      ]}
      what={{
        heading: "What is Fuel & Lubricant Delivery?",
        lead: "Fuel and lubricant delivery involves the bulk transport, storage, and on-site/offshore distribution of:",
        items: ["Diesel (AGO, MGO, DPK)", "Marine Gas Oil (MGO)", "Petrol (PMS)", "Hydraulic Oils", "Compressor and Engine Lubricants", "Transmission Fluids and Greases", "Biodegradable and Specialized Lubricants"],
        after: "These products are essential for powering engines, running generators, lubricating machinery, and maintaining overall system performance especially in high demand sectors like oil & gas, construction, manufacturing, and marine transport.",
      }}
      why={{
        heading: "Why You Should Work with King Shipping Trading for Fuel & Lubricant Delivery",
        lead: <>At <strong>King Shipping Trading (KST)</strong>, we go beyond just delivering fuel we deliver <strong>energy assurance, equipment protection, and operational reliability</strong>. Here’s why our clients depend on us:</>,
        items: [
          ["High-Quality, Industry-Approved Products", <>We supply only premium-grade fuels and lubricants from certified manufacturers that meet <strong>OEM specifications</strong>, <strong>API standards</strong>, and <strong>international safety regulations</strong>.</>],
          ["Onshore and Offshore Delivery Capabilities", <>KST handles <strong>both land-based and offshore fuel deliveries</strong>. Whether you’re on a rig, vessel, or remote project site, our logistics network ensures smooth and safe supply.</>],
          ["24/7 Bulk Supply & Distribution", <>We operate around the clock to deliver fuel and lubricants <strong>on demand</strong>, including emergency refills, top-ups, and continuous supply contracts.</>],
          ["Mobile Tankers and Bowser Units", <>We use <strong>dedicated tankers, bowsers, and ISO tanks</strong> to transport and dispense fuel efficiently at construction sites, depots, factories, or marine terminals.</>],
          ["Drum and Packaged Lubricant Delivery", <>Need smaller quantities? We deliver <strong>lubricants in drums, pails, or cans</strong>—clearly labeled, safely packaged, and ready to use.</>],
          ["Environmental and Safety Compliance", <>Our delivery process follows strict <strong>HSE protocols</strong>, with trained personnel handling hazardous materials, spill prevention, and safe transfer operations.</>],
          ["Usage Advisory and Technical Support", <>Not sure what oil fits your engine or compressor? Our <strong>lubrication experts</strong> recommend the right products and schedules to <strong>maximize performance and minimize wear</strong>.</>],
        ],
      }}
      lists={[
        { heading: "Industries We Serve", items: [<><strong>Oil &amp; Gas</strong> (rigs, FPSOs, refineries)</>, <><strong>Construction &amp; Civil Engineering</strong> (sites, cranes, trucks, generators)</>, <><strong>Maritime and Shipping</strong> (bunkering, engine oil, marine gas oil)</>, <strong>Manufacturing &amp; Industrial Plants</strong>, <><strong>Telecom &amp; Power</strong> (diesel generators and backup systems)</>, <strong>Agriculture &amp; Mining</strong>] },
        { heading: "Common Fuel & Lubricant Products We Supply", items: [<><strong>Diesel (AGO)</strong> for generators, trucks, and equipment</>, <><strong>Marine Gas Oil (MGO)</strong> for vessels and offshore use</>, <><strong>Compressor Oil</strong> for pneumatic systems</>, <><strong>Hydraulic Oil</strong> for cranes, lifts, and heavy machinery</>, <><strong>Engine Oil (SAE grades)</strong> for vehicles, machines, vessels</>, <><strong>Industrial Grease</strong> for bearings, joints, and rotating parts</>, <><strong>Food-grade and Biodegradable Lubricants</strong> for specific industries</>] },
      ]}
      trust={{ heading: "Why Businesses Trust King Shipping Trading", items: ["Consistent fuel availability and timely deliveries", "Full compliance with international maritime and land transport regulations", "Transparent pricing with flexible volume options", "Safe delivery procedures with zero spill record", "Product documentation and technical support", "Real-time delivery tracking and fuel usage logs"] }}
      closing={[
        <>Reliable fuel and lubricant supply is not just about logistics it’s about <strong>keeping your operations alive, your machinery healthy, and your teams moving forward</strong>. At <strong>King Shipping Trading</strong>, we combine fuel quality, logistical efficiency, and technical expertise to deliver complete energy support across industries.</>,
        "Whether you’re running an offshore rig, a bustling port, or a busy construction site, we’ll keep your engines running safely, efficiently, and on time.",
      ]}
    />
  );
}
