import { createFileRoute } from "@tanstack/react-router";
import { OilGasDetailPage } from "@/components/site/oilgas-detail";
import img from "@/assets/site/emergency-response-support.jpg.asset.json";

const title = "Emergency Response Support — King Shipping Trading";
const description = "Emergency response support from King Shipping Trading: fire and spill containment, gas leak isolation, medevac coordination and rescue support for oil and gas operations.";
const url = "https://kingshippingtradings.com/emergency-response-support";

export const Route = createFileRoute("/emergency-response-support")({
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
      title="Emergency Response Support"
      image={img.url}
      intro={[
        "Emergencies in the oil and gas sector are high-stakes events. Whether it’s a blowout, oil spill, fire outbreak, gas leak, equipment failure, or medical evacuation, how quickly and effectively you respond can mean the difference between contained damage and catastrophic loss. This is where a professional and fully-equipped Emergency Response Support Service becomes essential.",
        "At King Shipping Trading, we offer dedicated Emergency Response Support tailored to the oil and gas industry. With rapid mobilization, expert coordination, and certified safety teams, we help our clients contain, control, and recover from emergencies with minimal disruption and maximum protection for people, assets, and the environment.",
      ]}
      what={{
        lead: <><strong>Emergency Response Support</strong> refers to a coordinated set of services, equipment, and personnel that respond to critical, time-sensitive incidents in the oil and gas industry. This includes:</>,
        items: ["Fire and explosion containment", "Oil spill response and environmental cleanup", "Gas leak isolation and area evacuation", "Medical emergency response and medevac coordination", "Hazardous material handling", "Equipment failure or breakdown assistance", "Rescue operations (confined space, offshore, height)", "Shutdown support during critical situations"],
        after: <>Emergency response is not just about reacting—it’s about <strong>being ready before the incident occurs</strong>.</>,
      }}
      why={{
        heading: "Why You Should Choose King Shipping Trading for Emergency Response Support",
        lead: "At King Shipping Trading (KST), we understand the urgency of emergency situations. Our field-proven protocols, trained responders, and fast-access logistics are designed to support clients before, during, and after a crisis.",
        items: [
          ["24/7 Emergency Activation Line", "Our support team is on standby around the clock, ready to dispatch response units, deliver supplies, and coordinate action within minutes of an alert."],
          ["Multi-Scenario Emergency Coverage", <>We support a wide range of emergencies <strong>fire, oil spill, gas leak, structural collapse, mechanical failure, and medical evacuation</strong>—across both onshore and offshore locations.</>],
          ["Skilled and Certified Response Teams", <>Our personnel are trained in <strong>HSE, fire control, confined space rescue, spill containment, first aid, and offshore emergency protocols</strong>. We deploy <strong>teams with real-world field experience</strong>.</>],
          ["Access to Specialized Equipment and Supplies", <>We maintain and supply critical response gear, including:<span className="mt-3 block">Firefighting kits and extinguishers<br />Spill kits and containment booms<br />Gas detectors and isolators<br />Breathing apparatus and rescue tools<br />Emergency lighting, stretchers, and trauma kits</span></>],
          ["Post-Incident Recovery & Debriefing", <>After the emergency, we support with <strong>site clean-up, HSE reporting, equipment replacement, root cause investigation</strong>, and <strong>compliance documentation</strong>.</>],
          ["Logistics Support for Fast Response", <>With access to <strong>crew boats, helicopters, mobile response units, and emergency transport</strong>, we ensure timely deployment to even the most remote oilfield locations.</>],
          ["Integration with Client Emergency Plans", <>KST can align directly with your <strong>Emergency Response Plan (ERP)</strong> and <strong>Incident Command System (ICS)</strong> for seamless, role-specific deployment during drills or real emergencies.</>],
        ],
      }}
      lists={[
        { heading: "Types of Emergencies We Support", items: ["Oil and chemical spills (onshore/offshore)", "Rig or terminal fire incidents", "Platform or tank collapse", "Gas leaks and H₂S releases", "Medical emergencies and evacuation", "Maritime vessel emergencies", "Electrical or mechanical equipment failure", "Flooding, weather-related shutdowns, or civil unrest"] },
      ]}
      trust={{ heading: "Why Clients Rely on King Shipping Trading", items: ["Immediate availability and mobilization", "Oilfield-grade equipment and personnel", "HSSE-compliant and internationally aligned response protocols", "Seamless integration with site security, HSE, and logistics teams", "Transparent reporting and post-incident support", "Local reach with regional experience"] }}
      closing={[
        <>In the oil and gas industry, <strong>being prepared for emergencies isn’t optional it’s a necessity.</strong> When a crisis hits, response time and expertise make all the difference. With <strong>King Shipping Trading</strong>, you’re not just getting a vendor you’re gaining a <strong>response-ready partner</strong> with the tools, training, and resolve to safeguard your personnel, assets, and reputation.</>,
        "Whether it’s a fire, a spill, a breakdown, or a medical evacuation, trust KST to act fast, act right, and stand by you every step of the way.",
      ]}
    />
  );
}
