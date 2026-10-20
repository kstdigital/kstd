import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Phone } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import portStevedoresImage from "@/assets/site/port-stevedores.jpg";

export const Route = createFileRoute("/port-stevedores")({
  head: () => ({
    meta: [
      { title: "Port Stevedores Service — King Shipping Trading" },
      {
        name: "description",
        content:
          "Port and terminal services, stevedoring, bonded terminal, bulk cargo, container handling, warehousing and project cargo support across West Africa.",
      },
      { property: "og:title", content: "Port Stevedores Service — King Shipping Trading" },
      {
        property: "og:description",
        content:
          "Professional loading, discharge, cargo handling, terminal and warehousing services across the King Shipping Trading network.",
      },
      { property: "og:url", content: "https://kingshippingtradings.com/port-stevedores" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/port-stevedores" }],
  }),
  component: PortStevedoresPage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const eyebrow = "text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary";

const SERVICE_AREAS = [
  "CUSTOM BONDED",
  "TERMINAL",
  "BULK CARGO",
  "CARRIERWARE HOUSING",
  "CONTAINER CARRIER",
] as const;

const WAREHOUSING_BENEFITS = [
  {
    title: "Safety and Preservation",
    body: "Manufacturers, importers, wholesalers, exporters, traders and stockiest use warehouses to store their goods (raw materials and finished items) before distribution and sale. Besides, serving the storage purpose, warehousing facilitates preservation facility against water, fire, theft and climatic changes. Due to technological advancements, safety measures and computerization, warehouses minimize spoilage, errors, accidents, omissions, breakage, deterioration in quality etc. So we cargos bring in their containers to the port where we have warehouses they entrust their goods to our care, this generates more money to us.",
  },
  {
    title: "Trouble Free Handling",
    body: "Today warehouses are usually large plain buildings in industrial or institutional areas of cities and towns equipped with loading docks to load and unload trucks, from railways, seaports or airports. They also have automatic forklifts and cranes for moving goods from one place to another within the warehouse area. Some warehouses are completely automated with no workers working inside resulting in minimum wastage and easy handling during loading and unloading goods.",
  },
  {
    title: "Ensuring Continuous Supply",
    body: "Certain commodities like agricultural products are produced during a certain period of year but consumed or required throughout the year. Warehouses ensure adequate supply of such seasonal products throughout the year without any break.",
  },
  {
    title: "Lifeline for Small Traders",
    body: "Due to rising costs of land and financial limitations, small traders cannot afford to have their private warehouses. Public or government warehouses facilitate them to store goods at affordable rates. In absence of warehouses, it will be difficult for small traders to survive in cut-throat competition because ‘stock out’ situation if persists for long, can disrupt the image and goodwill of the traders especially the small traders who have no/limited marketing budget to spend.",
  },
  {
    title: "Assisting in Continuous Production",
    body: "Warehouses facilitate the manufacturers to produce goods throughout the year without much attention of raw material shortage. The manufacturers who usually produce in bulk require raw materials in large quantity. Warehouses assist them to provide agricultural (seasonal) and industrial goods all over the year.",
  },
  {
    title: "Location Advantage",
    body: "Most of the warehouses are located at a convenient place near railways, highways, seaports and airports that facilitate smooth movements of goods. Further, convenient location reduces the distribution cost to great extent.",
  },
  {
    title: "Employment Generation",
    body: "Warehouses are usually large plain buildings in industrial areas of cities and towns covering huge storage area. Warehouses located in or near industrial areas are so big that can store goods of large number of businessmen at a time. Further, besides storage, warehouses perform several functions like procurement, sorting, dividing, marketing, preparing for shipment, handling, inventory control, display, order processing, financing, transportation, grading and branding and so on resulting in employment generation in various sections and at various levels. It is the source of bread and butter for several laborers, workers, employees and officers.",
  },
  {
    title: "Financing",
    body: "When businessmen store goods in the warehouses upon certain formalities, they get ‘deposit receipt’, which acts as a proof about the deposit of the goods. Warehouses also issue a document in the name of owner against storage of goods, which is known as warehouse-keeper’s warrant. This document can be transferred by simple endorsement and delivery. Businessmen on account of these documents (warrants) may get financial aids/loans from banks, private tenders on financial companies. In some cases, warehouses also provide finance to the businessmen on keeping goods as collateral security.",
  },
  {
    title: "Risk Reduction",
    body: "Warehouse owners/authorities make certain that the goods stored in their warehouses are well protected, preserved and monitored. In order to keep proper information about good details, to save goods from theft and pilferage, warehouses employ employees and security staff. For perishable items, they provide cold storage facility, to protect warehouse from fire, fire-fighting equipment are used. On requirement, goods stored may be insured against unforeseen mishaps like loss due to fire, theft and natural disasters.",
  },
  {
    title: "Assisting in Selling",
    body: "Most of the warehouses, as per requirements from depositors’ side, provide assistance towards inspection of goods, sorting, branding, packaging, financing and labeling that is essential towards sale of goods. In certain cases, transport arrangements may be availed to depositors for their bulk deposits.",
  },
] as const;

function PortStevedoresPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img
            src={portStevedoresImage}
            alt="Port terminal crane loading cargo beside a vessel"
            className="absolute inset-0 h-full w-full object-cover opacity-55"
            width={1920}
            height={687}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/75 to-foreground/30" />
          <div className={`${shell} relative pb-14 pt-16 sm:pb-18 sm:pt-20 md:pb-24 md:pt-28 lg:pt-32`}>
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-background/65">
              Maritime services
            </p>
            <h1 className="mt-5 max-w-4xl break-words font-display text-[2.2rem] uppercase leading-none sm:mt-7 sm:text-5xl md:text-[4.4rem] lg:text-[5rem]">
              Port Stevedores Service
            </h1>
            <p className="mt-6 max-w-3xl text-[0.98rem] leading-relaxed text-background/82 sm:mt-8 md:text-lg">
              King shipping trading and maritime services is one of the leading port and terminal provider in Africa which offers a whole range of activities related to shipping and stevedoring services through a network of many shipping agencies located around West Africa.
            </p>
          </div>
          <div className="relative border-t border-background/15 bg-foreground">
            <div className={shell}>
              <dl className="grid grid-cols-2 gap-px bg-background/15 lg:grid-cols-4">
                {[
                  ["Network", "West Africa"],
                  ["Availability", "24/7 service"],
                  ["Standards", "ISO 9001 & 14001"],
                  ["Operations", "Port & terminal"],
                ].map(([label, value]) => (
                  <div key={label} className="min-w-0 bg-foreground/95 px-4 py-5 sm:px-6 sm:py-7">
                    <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-background/55 sm:text-[0.68rem] sm:tracking-[0.2em]">{label}</dt>
                    <dd className="mt-2 break-words font-display text-base uppercase leading-tight sm:text-xl">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-24`}>
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <p className={eyebrow}>Port and terminal operations</p>
              <h2 className="mt-5 break-words font-display text-[1.7rem] uppercase leading-[1.08] sm:text-4xl md:text-[2.9rem]">Shipping and stevedoring across West Africa</h2>
            </div>
            <div className="space-y-5 text-[0.98rem] leading-relaxed text-muted-foreground lg:col-span-5">
              <p>Our shipping operations are coordinated by the NIGERIA Head Office with the support of our operation offices located in Togo, Ghana and Cotonou. Our local teams are available 24/7 and aim to offer you a reliable and efficient service in accordance with our ISO 9001 certified QHSE integrated management system and in compliance with our code of Business Conduct &amp; Ethics.</p>
              <p>Together with our local shipping teams, we are committed to delivering best quality service and endeavoring to meet our customers’ expectations.</p>
            </div>
          </div>
          <div className="mt-10 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-5">
            {SERVICE_AREAS.map((item, index) => (
              <div key={item} className="min-w-0 bg-secondary/40 p-5 sm:p-6">
                <span className="font-display text-xs uppercase tracking-[0.2em] text-primary">{String(index + 1).padStart(2, "0")}</span>
                <p className="mt-3 break-words font-display text-lg uppercase leading-tight">{item}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-border bg-secondary/40">
          <div className={`${shell} grid gap-10 py-12 sm:py-16 md:py-24 lg:grid-cols-12 lg:gap-16`}>
            <div className="lg:col-span-5">
              <p className={eyebrow}>Cargo and warehousing</p>
              <h2 className="mt-5 break-words font-display text-[1.7rem] uppercase leading-[1.08] sm:text-4xl">Bonded terminals and bulk cargo</h2>
              <img src={portStevedoresImage} alt="Cargo operations at a port terminal" className="mt-8 aspect-[4/3] w-full object-cover" loading="lazy" width={800} height={540} />
            </div>
            <div className="space-y-5 text-[0.98rem] leading-relaxed text-muted-foreground lg:col-span-7">
              <p>A bonded terminal is a warehouse or a storage area approved by the customs authority for a temporary storage of imported goods. The goods are kept in the terminal until the customs duty is paid or the goods are cleared by the authority. Bulk cargo is commodity cargo that is transported unpackaged in large quantities. Items such as flour, wheat, oil, grain, or coal are all examples of bulk cargo. Bulk cargo is classified as free flowing, a liquid, or a dry item. This type of cargo is typically dropped or poured as a liquid or solid into a merchant ship, railway car, or tanker truck. Below is a picture of a bulk carrier cargo.</p>
              <p>Think about vendors and suppliers. After all these we are convinced that those locations are good for business. For instance neighboring countries like Mali, Niger , Burkina Faso that have no ports in their countries comes to these locations we have secured and still securing to trade. So imagine we have warehouses there it will be a big jackpot to the company and of course our dear investors. Warehousing is the process of storing physical inventory for sale or distribution. Warehouses are used by all shipping industries that need to temporarily store products in bulk before either shipping them to other locations or individually to end consumers.</p>
              <p>Warehousing has many benefits to offer to traders/businessmen, whether it is wholesale or retail, it provides a number of benefits listed as under:</p>
            </div>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-24`}>
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <p className={eyebrow}>Warehousing benefits</p>
              <h2 className="mt-5 break-words font-display text-[1.7rem] uppercase leading-[1.08] sm:text-4xl">Storage, handling and continuity</h2>
            </div>
            <ol className="grid gap-px bg-border sm:grid-cols-2 lg:col-span-8">
              {WAREHOUSING_BENEFITS.map((item, index) => (
                <li key={item.title} className="min-w-0 bg-background p-5 sm:p-7">
                  <span className="font-display text-xs uppercase tracking-[0.2em] text-primary">{String(index + 1).padStart(2, "0")}</span>
                  <h3 className="mt-4 break-words font-display text-lg uppercase leading-tight">{item.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} py-12 sm:py-16 md:py-24`}>
            <p className={eyebrow}>Stevedores services</p>
            <p className="mt-6 max-w-5xl font-display text-xl uppercase leading-relaxed sm:text-2xl md:text-3xl">
              KING SHIPPING TRADING offers stevedores services to shipping lines specializing in the transport of containerized cargo (dry, liquid or reefer cargo), project cargo, liquid (tankers), breakbulk and bulk cargo, connecting Africa with the world. Our personnel is highly qualified and trained to ensure clients an efficient and unique experience.
            </p>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-24`}>
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className={eyebrow}>Cargo management</p>
              <h2 className="mt-5 break-words font-display text-[1.7rem] uppercase leading-[1.08] sm:text-4xl">From customs to final destination</h2>
            </div>
            <div className="space-y-5 text-[0.98rem] leading-relaxed text-muted-foreground lg:col-span-7">
              <p>We have a department of Business Intelligence equipped with an statistical information system that contains data about cargo movements, on both import and export. King shipping trading and maritime services have great mission and vision and with you as our investor we will achieve a lot together. We promise to give you our best.</p>
              <p>Our Customs department offers an all around management of cargo in all ports, airports, freezones and logistics center in the. We offer specialized service in the operations of loads with over-dimension and / or overweight (project cargo). The company has highly trained professional team to ensure the handling of this cargo as well as supervision throughout the operations, which includes customs management, land transportation, loading and unloading from origin to destination. In addition, we offer container loading and unloading services, general and project cargo, bulk, liquid and dry cargo, heavy and oversized cargo.</p>
              <p>Our in-depth knowledge of the short sea market, projects, offshore, dry cargo and tanker shipping industry enables us to deliver a complete brokerage service.</p>
              <p>Our experienced team of specialists support incoming ships with a round-the-clock service, 365 days a year. Our team’s knowledge of all aspects of marine operations gives you the opportunity to do what you’re good at. Using our expertise of the market we provide a best-in-industry, tailor-made service all of our clients.</p>
              <p>We negotiate with ship’s owners to acquire the most suitable vessel, competitive rate and most importantly meeting the specific requirements of each individual job.</p>
            </div>
          </div>
        </section>

        <section className="border-t border-border bg-foreground text-background">
          <div className={`${shell} grid gap-10 py-12 sm:py-16 lg:grid-cols-12 lg:gap-16 lg:py-20`}>
            <div className="lg:col-span-8">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary">Ships agency and stevedoring</p>
              <p className="mt-6 max-w-3xl text-[0.98rem] leading-relaxed text-background/72">We have a large track-record providing these services to all ports covered by our network, which makes us the ideal partner for Ships Agency and Stevedoring. The stevedore services provided by King Shipping Trading professional teams include conventional loading, grab discharge, handling of ro/ro vessels and containers by stationary and mobile harbour cranes. Our Supercargoes is to ensure that the stevedores provide safe and effective unloading and loading operations.</p>
              <p className="mt-5 max-w-3xl text-[0.98rem] leading-relaxed text-background/72">Our company works based on Quality, Occupational Health and Safety Commerce standards in the handling of cargo. As well as being certified by international environmental regulations, such as ISO 9001 and ISO 14001.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
              <Link to="/request" className="inline-flex min-h-12 items-center justify-center gap-3 bg-primary px-6 py-4 text-center text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-primary-foreground transition-colors hover:bg-primary/90">
                Request stevedoring <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <a href="tel:+2349161251826" className="inline-flex min-h-12 items-center justify-center gap-3 border border-background/40 px-6 py-4 text-center text-[0.72rem] font-semibold uppercase tracking-[0.12em] transition-colors hover:bg-background hover:text-foreground">
                <Phone className="h-4 w-4" aria-hidden /> +234 916 125 1826
              </a>
            </div>
          </div>
        </section>
      </main>
      <OilGasEnquiryForm service="Port Stevedores" />
      <SiteFooter />
    </div>
  );
}