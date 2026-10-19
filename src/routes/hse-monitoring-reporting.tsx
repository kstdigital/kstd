import { createFileRoute } from "@tanstack/react-router";
import { OilGasDetailPage } from "@/components/site/oilgas-detail";
import img from "@/assets/site/hse-monitoring-reporting.jpg.asset.json";

const title = "HSE Monitoring & Reporting — King Shipping Trading";
const description = "HSE monitoring and reporting from King Shipping Trading: safety inspections, environmental monitoring, incident tracking, risk assessment and audit-ready HSE reports.";
const url = "https://kingshippingtradings.com/hse-monitoring-reporting";

export const Route = createFileRoute("/hse-monitoring-reporting")({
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
      title="HSE Monitoring & Reporting"
      image={img.url}
      intro={[
        <>In the high-risk world of oil and gas, Health, Safety, and Environmental (HSE) compliance isn’t optional it’s the foundation of operational success, regulatory approval, and corporate reputation. Whether you’re drilling offshore, operating a refinery, or transporting hazardous materials, your ability to <strong>monitor, manage, and report HSE performance</strong> can make or break your license to operate.</>,
        <>At <strong>King Shipping Trading</strong>, we provide professional <strong>HSE Monitoring &amp; Reporting Services</strong> to help oil and gas companies uphold the highest safety and environmental standards. We ensure that your operations are not only compliant but are also built on a culture of accountability, transparency, and continuous improvement.</>,
      ]}
      what={{
        lead: <><strong>HSE Monitoring &amp; Reporting</strong> refers to the structured process of collecting, analyzing, and documenting data related to health, safety, and environmental conditions during oilfield operations. It includes:</>,
        items: ["Safety inspections and audits", "Environmental impact monitoring", "Incident and near-miss tracking", "Risk assessments and hazard identification", "Compliance tracking and legal register maintenance", "Emission and waste monitoring", "Safety training and toolbox meeting records", "Monthly, quarterly, and annual HSE performance reports"],
        after: <>This information is critical for <strong>regulatory compliance</strong>, <strong>internal governance</strong>, and <strong>decision-making</strong> that protects personnel and the environment.</>,
      }}
      why={{
        heading: "Why You Should Choose King Shipping Trading for HSE Monitoring & Reporting",
        lead: <>At <strong>King Shipping Trading (KST)</strong>, we go beyond checklists. Our HSE professionals work closely with your operations team to <strong>embed safety and sustainability into every task</strong>, while providing the documentation and insights you need to make informed decisions.</>,
        items: [
          ["Field-Based and Remote HSE Monitoring", <>We deploy <strong>onsite HSE officers</strong>, inspection tools, and remote sensors to capture accurate data across drilling rigs, refineries, terminals, and construction sites.</>],
          ["Regulatory Compliance Tracking", <>Our team ensures that your operation adheres to all relevant <strong>local and international HSE laws</strong>, and that you’re always prepared for audits and inspections.</>],
          ["Daily, Weekly, and Monthly HSE Reports", <>We generate custom <strong>incident logs, performance dashboards, environmental metrics</strong>, and <strong>corrective action plans</strong> all formatted for internal review and external submission.</>],
          ["Real-Time Risk Assessment & Hazard Identification", "Through routine inspections, job hazard analyses (JHA), and toolbox meetings, we help reduce workplace incidents and operational risks before they happen."],
          ["Incident Investigation and Root Cause Analysis", <>In the event of an incident or near-miss, we provide detailed <strong>investigation, root cause identification, and recommendation reporting</strong>, ensuring lessons are learned and not repeated.</>],
          ["Digital and Manual Data Collection", <>We use both <strong>electronic systems and physical logs</strong> to adapt to your operational environment—offshore or onshore, connected or remote.</>],
          ["Environmental Monitoring and Sustainability Reporting", <>KST tracks <strong>air, water, noise, and waste emissions</strong>, ensuring your environmental footprint is minimized and within legal thresholds.</>],
        ],
      }}
      lists={[
        { heading: "What We Monitor & Report", items: ["Total Recordable Incident Rate (TRIR)", "Lost Time Injury Frequency (LTIF)", "First aid and medical treatment incidents", "Fire and spill reports", "Near-miss and unsafe act reports", "Waste generation, recycling, and disposal metrics", "Emission levels and discharge tracking", "PPE compliance and training attendance", "Emergency drills and response evaluations", "HSE performance KPIs vs targets"] },
        { heading: "Industries and Operations We Support", items: ["Offshore and onshore drilling operations", "FPSOs and marine terminals", "Pipeline and tank farm projects", "Refineries and gas processing plants", "Construction and shutdowns", "Logistics and transportation services", "Waste and chemical management firms"] },
      ]}
      trust={{ heading: "Why Clients Trust King Shipping Trading", items: ["Certified HSE professionals with oilfield experience", "Comprehensive knowledge of local & global safety standards", "Seamless integration with your operations team", "Proactive reporting that prevents surprises", "Audit-ready documentation for regulators and partners", "Affordable, reliable, and scalable across project sizes"] }}
      closing={[
        <>In today’s oil and gas industry, compliance isn’t just about ticking boxes it’s about <strong>building a resilient, responsible, and high-performance culture.</strong> With <strong>King Shipping Trading</strong>, you’re partnering with a company that understands the risks, regulations, and realities of oilfield safety and environmental responsibility.</>,
        "Let us help you not only meet your HSE obligations but exceed them.",
      ]}
    />
  );
}
