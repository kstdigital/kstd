import { createFileRoute } from "@tanstack/react-router";
import { OilGasDetailPage } from "@/components/site/oilgas-detail";
import img from "@/assets/site/crew-change-transportation.jpg.asset.json";

const title = "Crew Change & Transportation — King Shipping Trading";
const description = "Crew change and transportation from King Shipping Trading: airport meet-and-greet, immigration clearance, crew boat and helicopter transfers, accommodation and welfare logistics.";
const url = "https://kingshippingtradings.com/crew-change-transportation";

export const Route = createFileRoute("/crew-change-transportation")({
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
      title="Crew Change & Transportation"
      image={img.url}
      intro={[
        <>In the oil and gas industry, people are just as important as pipelines and platforms. Efficient, safe, and well-coordinated <strong>crew change and personnel transportation</strong> is essential to maintaining operations, complying with HSE standards, and avoiding downtime on rigs, vessels, and project sites.</>,
        <>Whether it’s rotating offshore teams, mobilizing skilled labor, or coordinating international arrivals, <strong>King Shipping Trading</strong> provides dependable <strong>Crew Change &amp; Transportation Services</strong> tailored for the demanding needs of oil and gas operations. From airport pickup to vessel drop-off, we manage the complete journey on time, on budget, and in compliance with global standards.</>,
      ]}
      what={{
        lead: <><strong>Crew change services</strong> refer to the planning, coordination, and execution of moving personnel to and from offshore or onshore oil and gas facilities. This includes:</>,
        items: ["Airport meet-and-greet and visa assistance", "Immigration and port health clearance", "Land, air, or sea transportation to worksites", "Helicopter or crew boat transfers to offshore rigs", "Accommodation and welfare logistics", "Luggage handling and safety briefing coordination", "Emergency evacuations and last-minute crew replacements", "COVID and medical screening where required"],
        after: <>In the oil and gas sector, where personnel often work in <strong>shifts of 2–6 weeks</strong>, timely and secure crew change operations are mission critical.</>,
      }}
      why={{
        heading: "Why You Should Choose King Shipping Trading for Crew Change & Transportation",
        lead: <>At <strong>King Shipping Trading (KST)</strong>, we combine <strong>logistics precision with personnel care</strong> to ensure seamless and stress-free crew transitions whether local or international, onshore or offshore.</>,
        items: [
          ["End-to-End Crew Change Management", <>We handle the <strong>entire crew rotation process</strong> from international arrivals and hotel bookings to offshore transfers and documentation so you can focus on operations.</>],
          ["Land, Sea & Air Transport Logistics", <>We arrange safe and reliable <strong>buses, 4WD vehicles, crew boats, fast vessels, and helicopters</strong> to get your team to their destination on time and in comfort.</>],
          ["Visa, Immigration & Port Clearance Support", <>Our team works with <strong>NIS, NPA, Port Health, Immigration, Customs, and Airport Authorities</strong> to fast-track crew clearances and avoid unnecessary delays or penalties.</>],
          ["24/7 Coordination & Real-Time Updates", <>We maintain <strong>round-the-clock communication</strong> with HR teams, vessel masters, airport handlers, and logistics coordinators for full visibility and control of crew movement.</>],
          ["Safe Accommodation & Crew Welfare", <>KST arranges <strong>secure hotels, food, water, and welfare services</strong> for crew members in transit or awaiting departure, ensuring their comfort and safety.</>],
          ["Emergency & Rapid Response Ready", "Unexpected changes? We quickly mobilize replacements or evacuate crew in case of illness, weather disruption, or project variation."],
          ["Health, Safety & Medical Screening Compliance", <>We ensure all movements comply with <strong>HSE protocols</strong>, including <strong>COVID-19 tests</strong>, <strong>yellow fever cards</strong>, and <strong>medical fitness checks</strong> where required.</>],
        ],
      }}
      lists={[
        { heading: "Industries & Facilities We Serve", items: ["Offshore oil rigs and production platforms", "FPSOs and marine vessels", "Onshore terminals and refineries", "Engineering and construction sites", "Subsea and diving operations", "Maritime training schools and academies"] },
      ]}
      trust={{ heading: "Why Clients Rely on King Shipping Trading", items: ["Seamless coordination across airports, ports, and remote sites", "Full compliance with immigration and maritime labor laws", "Experienced in offshore and high-security zone logistics", "Dedicated crew logistics team and HSE-trained field personnel", "Trusted by energy, marine, and oilfield service companies", "Transparent processes, competitive pricing, and total confidentiality"] }}
      closing={[
        <>Your crew is your most valuable asset—and their movement should never be a source of disruption. With <strong>King Shipping Trading</strong>, you get a partner who understands that crew change isn’t just transportation—it’s a <strong>critical operation</strong>. From onboarding to offshore, we ensure every step is smooth, secure, and professionally managed.</>,
      ]}
    />
  );
}
