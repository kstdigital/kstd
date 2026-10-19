import { createFileRoute } from "@tanstack/react-router";
import { OilGasDetailPage } from "@/components/site/oilgas-detail";
import img from "@/assets/site/marine-logistics-support.jpg.asset.json";

const title = "Marine Logistics Support — King Shipping Trading";
const description = "Marine logistics support from King Shipping Trading: crew transfers, offshore cargo transport, ship chandling, bunkering, vessel agency and emergency support at sea.";
const url = "https://kingshippingtradings.com/marine-logistics-support";

export const Route = createFileRoute("/marine-logistics-support")({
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
      title="Marine Logistics Support"
      image={img.url}
      intro={[
        <>Maritime operations whether in shipping, offshore oil and gas, marine construction, or defense require precise coordination, timely delivery, and specialized logistics to function smoothly. From transporting personnel and equipment to delivering provisions and spare parts at sea, <strong>Marine Logistics Support</strong> is the backbone of successful offshore and coastal operations.</>,
        <>At <strong>King Shipping Trading</strong>, we offer <strong>comprehensive Marine Logistics Support services</strong>, combining deep industry knowledge with operational expertise to ensure your vessels, platforms, and marine projects are fully supported—no matter the location or complexity.</>,
      ]}
      what={{
        lead: <><strong>Marine Logistics Support</strong> refers to the coordination and execution of all logistics activities required to keep maritime and offshore operations running effectively. These include:</>,
        items: ["Crew and personnel transfers", "Offshore and port-to-port cargo transport", "Marine spare parts and consumables supply", "Provisions and food delivery (Ship Chandling)", "Bunkering (fuel, lube oil, fresh water)", "Vessel agency and port operations", "Equipment and emergency support at sea"],
        after: <>These services ensure that <strong>ships, platforms, and marine assets</strong> receive the necessary support to remain operational, efficient, and compliant while at sea or docked.</>,
      }}
      why={{
        heading: "Why You Should Choose King Shipping Trading for Marine Logistics Support",
        lead: <>At <strong>King Shipping Trading (KST)</strong>, we’ve built our marine logistics services around <strong>real-world experience</strong>, <strong>port knowledge</strong>, and a <strong>commitment to performance</strong> in high-demand environments.</>,
        items: [
          ["Port-to-Offshore and Vessel-to-Vessel Services", <>We provide seamless marine support from shore to sea including <strong>barge transfers, supply vessel loading, and direct delivery to offshore rigs, FPSOs, and workboats</strong>.</>],
          ["24/7 Marine Coordination Center", "Our marine team operates around the clock to manage vessel movements, cargo tracking, and last-minute supply requests—even in remote maritime zones."],
          ["Full Crew Transfer & Immigration Support", <>KST coordinates <strong>safe crew changes</strong>, visa processing, meet-and-greet services, and hotel logistics for both international and local crew members.</>],
          ["Provisions & Ship Chandling Services", <>We deliver <strong>fresh food, dry stores, bonded items, safety gear, and medical supplies</strong> directly to vessels at anchorage or at berth.</>],
          ["Bunkering and Fuel Supply", <>We provide <strong>marine gas oil (MGO)</strong>, <strong>diesel</strong>, <strong>lubricants</strong>, and <strong>potable water</strong> to vessels and offshore installations—onshore and offshore.</>],
          ["Emergency Response and Repairs", <>We support vessels in distress or downtime with <strong>spare parts</strong>, <strong>repair technicians</strong>, and <strong>emergency deliveries</strong> by fast crew/supply boats.</>],
          ["Customs and Port Clearance Expertise", <>Our clearance agents facilitate <strong>customs documentation</strong>, <strong>port entry formalities</strong>, and <strong>cargo manifests</strong>—reducing waiting time and unnecessary fines.</>],
          ["Global Network with Local Strength", <>Through our port partnerships in Nigeria and West Africa, and supplier networks abroad, we ensure <strong>fast and efficient marine support regionally and internationally</strong>.</>],
        ],
      }}
      lists={[
        { heading: "Industries We Support", items: [<strong>Offshore Oil &amp; Gas Rigs and FPSOs</strong>, <strong>Commercial and Cargo Shipping</strong>, <strong>Maritime Engineering and Construction</strong>, <strong>Naval and Coast Guard Support</strong>, <strong>Fishing Vessels and Trawlers</strong>, <strong>Dredging and Port Expansion Projects</strong>] },
        { heading: "Our Core Marine Logistics Services Include:", items: ["Offshore supply runs and deck cargo coordination", "Crew change logistics and immigration handling", "Fresh water, fuel, and lubricant delivery", "Ship spares logistics and emergency parts drop-off", "Medical kits and HSE supply delivery", "Customs clearance and vessel agency services", "Marine transport planning and coordination", "Lay-up, docking, and demobilization support"] },
      ]}
      trust={{ heading: "Why Marine Clients Trust King Shipping Trading", items: ["Proven track record supporting offshore energy projects", "In-depth knowledge of Nigeria’s major ports and maritime zones", "Licensed, bonded, and certified for maritime operations", "Integrated with warehousing, customs, and freight solutions", "Professional marine team with hands-on experience", "Transparent billing and 24/7 operational readiness"] }}
      closing={[
        <>In the maritime world, <strong>logistics failures are not an option</strong>. Vessels can’t afford to wait, offshore teams can’t run out of supplies, and delays can cost millions. That’s why businesses trust <strong>King Shipping Trading</strong> to deliver <strong>reliable, timely, and comprehensive Marine Logistics Support</strong> so your crew, cargo, and operations stay on course.</>,
        <>From port to platform, from emergency support to routine supply, we are the <strong>bridge between your marine operations and mission success</strong>.</>,
      ]}
    />
  );
}
