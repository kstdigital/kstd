import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Button } from "@/components/ui/button";
import cargoImage from "@/assets/site/project-cargo-handling.jpg.asset.json";

const title = "Project Cargo Handling — King Shipping Trading";
const description = "Project cargo handling from King Shipping Trading: heavy-lift, out-of-gauge and breakbulk logistics with route planning, permits, specialized equipment and on-site supervision.";

export const Route = createFileRoute("/project-cargo-handling")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://kingshippingtradings.com/project-cargo-handling" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/project-cargo-handling" }],
  }),
  component: ProjectCargoHandlingPage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const heading = "break-words font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl";
const body = "text-base leading-relaxed text-muted-foreground";

const INCLUDES = [
  "Out-of-gauge (OOG) equipment",
  "Heavy machinery",
  "Prefabricated modules",
  "Oilfield rigs or subsea components",
  "Transformers, turbines, or large industrial parts",
  "Construction and infrastructure materials",
  "Military and humanitarian relief supplies",
] as const;

const CHALLENGES = [
  ["Weight and Size Restrictions", "Many project cargo items exceed standard size and weight limits, requiring specialized transport planning and engineering."],
  ["Route Planning and Feasibility Studies", "Oversized cargo often requires route surveys to identify obstacles such as low bridges, narrow roads, or weak infrastructure."],
  ["Handling and Lifting Equipment", "Heavy-duty cranes, hydraulic jacks, forklifts, and custom rigging are essential for safe cargo loading/unloading."],
  ["Permits and Escort Requirements", "Government permits, customs approvals, and sometimes police escorts are required for moving abnormal loads."],
  ["Time-Sensitive Coordination", "Delays at any stage can affect overall project schedules, so timing, staging, and contingency planning are critical."],
] as const;

const WHY_CHOOSE = [
  ["Expertise in Heavy-Lift and OOG Cargo", "Our team has extensive experience in handling oversized, overweight, and non-standard cargo across multiple industries. We understand every technical, logistical, and legal aspect of moving complex loads across international borders."],
  ["Custom Route & Transport Planning", "We conduct detailed feasibility studies and route assessments, mapping out the safest, most efficient paths. From urban centers to remote sites, we navigate infrastructure challenges with strategic planning."],
  ["Specialized Equipment & Partnerships", "KST has access to a fleet of modular trailers, low-bed trucks, barges, heavy-duty cranes, and more. We also work closely with trusted lifting, rigging, and transport specialists worldwide."],
  ["Multimodal Transport Integration", "Whether by sea, road, rail, or air, we coordinate multimodal logistics to minimize costs and optimize delivery timelines, especially for remote or offshore destinations."],
  ["On-Site Supervision & Execution", "We provide on-ground supervision at critical stages like loading, unloading, lifting, and site delivery. Every movement is carefully managed for maximum safety and efficiency."],
  ["End-to-End Compliance & Documentation", "From obtaining special permits to preparing technical drawings, cargo manifests, and customs clearance documents, KST ensures full compliance at every step."],
  ["Project Management & Coordination", "We assign a dedicated project logistics manager to oversee planning, execution, reporting, and risk mitigation ensuring every milestone is met."],
] as const;

const INDUSTRIES = [
  "Oil & Gas (Onshore & Offshore Projects)",
  "Construction & Civil Infrastructure",
  "Energy & Power (Generators, Turbines, Transformers)",
  "Mining & Heavy Industry",
  "Marine & Shipyard Logistics",
  "Government & Defense Projects",
  "Telecom & Industrial Installations",
] as const;

const GAINS = [
  "Seamless execution of high-value, complex cargo movement",
  "Minimized risk, delay, and cost overruns",
  "Technical and engineering support from planning to delivery",
  "Transparent communication and real-time updates",
  "A single point of accountability for end-to-end logistics",
] as const;

const SERVICES = [
  "Heavy-lift shipping from port to inland project site",
  "Offshore rig equipment mobilization and demobilization",
  "Barge transport and crane operations at remote docks",
  "Disassembly and reassembly of large industrial machines",
  "Cross-border oversized cargo transport with escort and permitting",
  "Full-site logistics setup for major construction projects",
] as const;

function ProjectCargoHandlingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img src={cargoImage.url} alt="Project Cargo Handling service" className="absolute inset-0 h-full w-full object-cover" width={1920} height={1080} fetchPriority="high" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/70 to-foreground/25" />
          <div className={`${shell} relative py-16 sm:py-20 md:py-28`}>
            <Button asChild variant="link" className="h-auto p-0 text-background/70"><Link to="/logistics">Logistics services</Link></Button>
            <h1 className="mt-5 max-w-5xl break-words font-display text-4xl uppercase leading-tight sm:text-5xl md:text-6xl">Project Cargo Handling</h1>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <p className={`max-w-4xl ${body}`}>When it comes to transporting oversized, heavy-lift, high-value, or mission-critical cargo, <strong>Project Cargo Handling</strong> requires a level of logistics precision that goes far beyond routine shipping. It involves custom planning, specialized equipment, regulatory approvals, and real time coordination from origin to final destination. At <strong>King Shipping Trading</strong>, we are specialists in managing complex, large-scale, and time-sensitive cargo movements for industries like oil &amp; gas, construction, energy, maritime, and government.</p>
          <p className={`mt-6 max-w-4xl ${body}`}>With a proven track record, global reach, and in-house technical expertise, <strong>King Shipping Trading (KST)</strong> is the trusted partner you need to manage your next project cargo operation safely and successfully.</p>
          <img src={cargoImage.url} alt="Original Project Cargo Handling service photograph" className="mt-10 h-auto w-full" width={1920} height={1080} loading="lazy" />
          <p className={`mt-10 max-w-4xl ${body}`}><strong>Project Cargo</strong>, also known as <strong>heavy-lift cargo</strong> or <strong>breakbulk logistics</strong>, refers to the transportation of large, complex, or high-value pieces of equipment or materials that cannot be transported using standard shipping methods. It often includes:</p>
          <ul className="mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {INCLUDES.map((item) => <li key={item} className="border-b border-border pb-4 font-semibold">{item}</li>)}
          </ul>
          <p className={`mt-10 max-w-4xl ${body}`}>Project cargo operations typically involve multimodal transport (road, sea, rail, and sometimes air), route surveys, permits, escorts, and on-site cargo handling all managed with precision and expertise.</p>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} grid gap-8 py-12 sm:py-16 md:py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <h2 className={heading}>Key Challenges in Project Cargo Handling</h2>
            <ul className="space-y-6">
              {CHALLENGES.map(([label, text]) => <li key={label} className="border-b border-border pb-6"><h3 className="font-display text-lg uppercase leading-tight">{label}</h3><p className={`mt-3 ${body}`}>{text}</p></li>)}
            </ul>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <h2 className={`${heading} max-w-4xl`}>Why You Should Work with King Shipping Trading for Project Cargo</h2>
          <p className={`mt-6 max-w-4xl ${body}`}>At <strong>King Shipping Trading</strong>, we bring unmatched expertise and end-to-end capability to project logistics, making even the most complex cargo movements <strong>seamless, safe, and cost-effective</strong>.</p>
          <ul className="mt-10">
            {WHY_CHOOSE.map(([label, text], index) => (
              <li key={label} className="grid gap-3 border-t border-border py-7 sm:gap-6 md:grid-cols-[auto_1fr_2fr] md:gap-10">
                <span className="font-display text-sm text-primary" aria-hidden>{String(index + 1).padStart(2, "0")}</span>
                <h3 className="break-words font-display text-lg uppercase leading-tight sm:text-xl">{label}</h3>
                <p className={body}>{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} grid gap-8 py-12 sm:py-16 md:py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <h2 className={heading}>Industries We Support with Project Cargo Solutions</h2>
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {INDUSTRIES.map((industry) => <li key={industry} className="border-b border-border pb-4 font-semibold">{industry}</li>)}
            </ul>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <h2 className={`${heading} max-w-4xl`}>What You Gain by Working with King Shipping Trading</h2>
          <ul className="mt-8 space-y-4">
            {GAINS.map((gain) => (
              <li key={gain} className="flex items-start gap-3 border-b border-border pb-4">
                <Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden />
                <span className="font-semibold">{gain}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} grid gap-8 py-12 sm:py-16 md:py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <h2 className={heading}>Project Cargo Services We Provide</h2>
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {SERVICES.map((service) => <li key={service} className="border-b border-border pb-4 font-semibold">{service}</li>)}
            </ul>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <p className={`max-w-4xl ${body}`}>Project cargo handling isn’t just transportation, it’s a specialized field that demands <strong>technical knowledge, precision planning, and operational control</strong>. With <strong>King Shipping Trading</strong>, your most demanding cargo is in expert hands. We combine global logistics capability with local execution strength to deliver your cargo no matter the size, weight, or complexity.</p>
          <Button asChild variant="link" className="mt-7 h-auto px-0"><Link to="/request">Request a service <ArrowRight aria-hidden /></Link></Button>
        </section>
      </main>
      <OilGasEnquiryForm service="Project Cargo Handling" />
      <SiteFooter />
    </div>
  );
}
