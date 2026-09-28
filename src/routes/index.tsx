import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { TrackBox } from "@/components/site/track-box";
import heroImage from "@/assets/site/hero-tanker.webp";
import aboutImage from "@/assets/site/m-mooring.jpg";
import aboutImageWide from "@/assets/site/m-shipmgmt.jpg";
import process1 from "@/assets/site/process-1.jpg";
import process2 from "@/assets/site/process-2.jpg";
import process3 from "@/assets/site/process-3.jpg";
import faqImage from "@/assets/site/l-warehouse.jpg";
import maritimeImage from "@/assets/site/m-stevedores-bright.jpg";
import logisticsImage from "@/assets/site/c-road.jpg";
import oilImage from "@/assets/site/svc-oil-gas.jpg";
import constructionImage from "@/assets/site/svc-construction.jpg";
import { ArrowRight, ArrowUpRight, Clock, Mail, MapPin, Phone, Search } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "King Shipping Trading — Maritime, Logistics, Oil & Gas, Construction" },
      {
        name: "description",
        content:
          "Global Reach. Local Expertise. Industry Strength. King Shipping Trading delivers maritime services, logistics, oil & gas and construction support, coordinated from our Lagos head office.",
      },
      { property: "og:title", content: "King Shipping Trading — Global Reach. Local Expertise." },
      {
        property: "og:description",
        content:
          "One network. Global reach. Unified solutions — maritime, logistics, oil & gas and construction services.",
      },
      { property: "og:url", content: "https://kingshippingtradings.com/" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "King Shipping Trading & Marine Services",
          alternateName: "KSTMS",
          url: "https://kingshippingtradings.com/",
          logo: "https://kingshippingtradings.com/brand/king-logo.png",
          foundingDate: "2007",
          email: "info@kingshippingtradings.com",
          telephone: "+234 916 125 1826",
          address: {
            "@type": "PostalAddress",
            streetAddress: "27 Calucrick Road",
            addressLocality: "Apapa, Lagos",
            postalCode: "102272",
            addressCountry: "NG",
          },
          openingHours: "Mo-Sa 07:00-19:00",
          areaServed: ["Nigeria", "Benin", "Togo", "Ghana", "Cameroon", "West Africa"],
        }),
      },
    ],
  }),
  component: Index,
});


const eyebrow = "text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary";
const shell = "mx-auto max-w-[1400px] px-4 md:px-6 lg:px-10";

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <Hero />
        <TrustPoints />
        <About />
        <Stats />
        <Services />
        <Tracking />
        <Process />
        <Industries />
        <Testimonials />
        <Faq />
        <Contact />
      </main>
      <SiteFooter />
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-foreground text-background">
      <img
        src={heroImage}
        alt="Tanker vessel underway at sea beneath a dramatic sky"
        className="absolute inset-0 h-full w-full object-cover opacity-80"
        width={1600}
        height={900}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-foreground/85 via-foreground/60 to-foreground/20" />
      <div className={`${shell} relative pb-16 pt-20 md:pb-24 md:pt-28 lg:pb-28 lg:pt-32`}>
        <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-primary-foreground/70">
          King Shipping Trading · Since 2007
        </p>
        <h1 className="mt-7 font-display text-[2.6rem] uppercase leading-[0.96] sm:text-6xl md:text-[4.6rem] lg:text-[5.2rem]">
          Global reach. <span className="sm:whitespace-nowrap">Local expertise.</span>{" "}
          <span className="text-primary-foreground/60 sm:whitespace-nowrap">Industry strength.</span>
        </h1>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <a
            href="#contact"
            className="inline-flex items-center gap-3 bg-primary px-7 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Get in touch <ArrowRight className="h-4 w-4" aria-hidden />
          </a>
          <a
            href="#track"
            className="inline-flex items-center gap-3 border border-background/35 px-7 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] transition-colors hover:border-background lg:hidden"
          >
            <Search className="h-4 w-4" aria-hidden /> Real time tracking
          </a>
        </div>
      </div>
      <div className="relative border-t border-background/15">
        <div className={shell}>
          <div className="grid gap-px bg-background/15 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Maritime Services", "Global vessel and port operations support."],
            ["Logistics", "Seamless freight and cargo solutions."],
            ["Oil & Gas", "Offshore and energy logistics support."],
            ["Construction", "Infrastructure and building development."],
          ].map(([title, blurb]) => (
            <div key={title} className="bg-foreground/95 px-6 py-8">
              <h2 className="font-display text-base uppercase leading-tight">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-background/60">{blurb}</p>
            </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function TrustPoints() {
  const points = [
    "Commitment to global standards and best practices",
    "Flexible service models designed for regional and global clients",
    "Comprehensive, end to end project handling",
  ];
  return (
    <section className="border-b border-border bg-secondary">
      <div className={shell}>
        <div className="grid gap-px bg-border md:grid-cols-3">
        {points.map((point, i) => (
          <div key={point} className="flex items-start gap-5 bg-secondary px-6 py-10">
            <span className="font-display text-sm text-primary">0{i + 1}</span>
            <p className="text-base font-semibold leading-snug text-foreground">{point}</p>
          </div>
        ))}
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className={`${shell} scroll-mt-24 py-16 md:py-24 lg:py-32`}>
      <div className="grid gap-12 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-20">
        <div className="grid grid-cols-2 gap-4">
          <img
            src={aboutImage}
            alt="Mooring line secured on the deck of a King Shipping Trading vessel"
            className="aspect-[3/4] w-full object-cover"
            loading="lazy"
            width={640}
            height={800}
          />
          <img
            src={aboutImageWide}
            alt="Officers navigating from the bridge of a vessel under King Shipping Trading ship management"
            className="mt-10 aspect-[3/4] w-full object-cover"
            loading="lazy"
            width={640}
            height={800}
          />
        </div>
        <div>
          <p className={eyebrow}>Who we are</p>
          <h2 className="mt-5 font-display text-[2rem] uppercase leading-[1.02] sm:text-4xl md:text-5xl">
            One network. Global reach. Unified solutions
          </h2>
          <p className="mt-7 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
            We are global service company. Established by a team of experienced professionals, our
            aim is to provide vast range of services within the industry around the world. Our
            operations are coordinated by the NIGERIA Head Office in Lagos, with the support of our
            operation offices located in Cotonou, Togo, Benin Republic, Ghana, Singapore, India,
            Brazil and Bangladesh, Cameroon.
          </p>
          <ul className="mt-9 space-y-4 border-t border-border pt-8">
            {[
              "Commitment to global standards and best practices",
              "Flexible service models designed for regional and global clients",
            ].map((item) => (
              <li key={item} className="flex items-start gap-4 text-base font-medium">
                <span className="mt-2 h-1.5 w-6 shrink-0 bg-primary" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
          <Link
            to="/about"
            className="mt-10 inline-flex items-center gap-3 border-b border-foreground pb-2 text-[0.72rem] font-semibold uppercase tracking-[0.16em] transition-colors hover:border-primary hover:text-primary"
          >
            Read more <ArrowUpRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Stats() {
  return (
    <section className="bg-foreground text-background">
      <div className={shell}>
        <div className="grid gap-px bg-background/15 sm:grid-cols-3">
        {[
          ["500+", "Clients Worldwide"],
          ["20+", "Countries covered"],
          ["11400k", "Delivered packages"],
        ].map(([value, label]) => (
          <div key={label} className="bg-foreground px-6 py-14 text-center md:py-20">
            <p className="font-display text-5xl leading-none md:text-6xl">{value}</p>
            <p className="mt-4 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-background/55">
              {label}
            </p>
          </div>
        ))}
        </div>
      </div>
    </section>
  );
}

const SERVICES = [
  {
    title: "Maritime Services",
    blurb:
      "Ship chandelling, port agency, stevedoring, underwater services and ship management — full support for vessels in port and offshore, 24/7.",
    image: maritimeImage,
    to: "/maritime" as const,
  },
  {
    title: "Construction",
    blurb:
      "Road and bridge construction, culverts, schools, hospitals, housing and real estate development — delivered with precision, safety and efficiency.",
    image: constructionImage,
    to: "/construction" as const,
  },
  {
    title: "Logistics",
    blurb:
      "Freight forwarding and cargo handling by sea, land and air — end-to-end movement of your goods from origin to final delivery.",
    image: logisticsImage,
    to: "/logistics" as const,
  },
  {
    title: "Oil & Gas",
    blurb:
      "Bunker and fresh water supply, marine waste removal and offshore logistics support for energy operations at berth or at sea.",
    image: oilImage,
    to: "/oil-gas" as const,
  },
];

function Services() {
  return (
    <section id="services" className={`${shell} scroll-mt-24 py-16 md:py-24 lg:py-32`}>
      <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p className={eyebrow}>What we do</p>
          <h2 className="mt-5 max-w-2xl font-display text-[2rem] uppercase leading-[1.02] sm:text-4xl md:text-5xl">
            Your trusted partner in maritime, logistics, oil &amp; gas, and construction
          </h2>
        </div>
        <Link
          to="/request"
          className="inline-flex shrink-0 items-center gap-3 border border-foreground/25 px-6 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] transition-colors hover:border-primary hover:text-primary"
        >
          Request a quote <ArrowUpRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
      <div className="mt-12 grid auto-rows-fr gap-px bg-border sm:grid-cols-2">
        {SERVICES.map((service) => (
          <Link
            key={service.title}
            to={service.to}
            className="group grid gap-0 bg-card sm:grid-cols-[1fr_1.1fr] sm:items-stretch"
          >
            <div className="aspect-[4/3] overflow-hidden sm:aspect-auto sm:h-full">
              <img
                src={service.image}
                alt={service.title}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                loading="lazy"
                width={640}
                height={480}
              />
            </div>
            <div className="flex flex-col justify-between gap-8 p-6 md:p-9">
              <div>
                <h3 className="font-display text-xl uppercase leading-tight">{service.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{service.blurb}</p>
              </div>
              <span className="inline-flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-primary">
                Info link <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}


function Tracking() {
  return (
    <section id="track" className="scroll-mt-24 border-y border-border bg-secondary">
      <div className={`${shell} grid gap-12 py-16 md:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20`}>
        <div>
          <p className={eyebrow}>Real time tracking</p>
          <h2 className="mt-5 font-display text-[2rem] uppercase leading-[1.02] sm:text-4xl">
            Track your shipment
          </h2>
          <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground">
            Enter the reference on your booking confirmation to see live status, route and ETA.
          </p>
          <a
            href="tel:+2349161251826"
            className="mt-8 inline-flex items-center gap-3 text-sm font-semibold text-foreground hover:text-primary"
          >
            <Phone className="h-4 w-4 text-primary" aria-hidden /> Or give us a call · +234 916 125 1826
          </a>
        </div>
        <TrackBox />
      </div>
    </section>
  );
}


const STEPS = [
  { n: "Step 1", title: "Receive Package", image: process1 },
  { n: "Step 2", title: "Transport Packages", image: process2 },
  { n: "Step 3", title: "Deliver Packages", image: process3 },
];

function Process() {
  return (
    <section className={`${shell} py-16 md:py-24 lg:py-32`}>
      <p className={eyebrow}>Our logistics process</p>
      <h2 className="mt-5 max-w-2xl font-display text-[2rem] uppercase leading-[1.02] sm:text-4xl md:text-5xl">
        We prioritize smart, effective logistics solutions
      </h2>
      <ol className="mt-12 grid gap-px bg-border md:grid-cols-3">
        {STEPS.map((step) => (
          <li key={step.n} className="bg-card p-6 md:p-9">
            <div className="aspect-[4/3] overflow-hidden bg-secondary">
              <img
                src={step.image}
                alt={step.title}
                className="h-full w-full object-cover"
                loading="lazy"
                width={480}
                height={360}
              />
            </div>
            <p className="mt-7 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-primary">
              {step.n}
            </p>
            <h3 className="mt-3 font-display text-xl uppercase leading-tight">{step.title}</h3>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Industries() {
  const items = ["Global Logistics", "Maritime Services", "Oil & Gas", "Real time tracking"];
  return (
    <section className="border-y border-border bg-primary text-primary-foreground">
      <div className={shell}>
        <div className="grid gap-px bg-primary-foreground/20 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <div key={item} className="bg-primary px-6 py-10">
              <h2 className="font-display text-lg uppercase leading-tight">{item}</h2>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const TESTIMONIALS = [
  {
    name: "Ndukwo",
    quote:
      "King Shipping has been an outstanding partner for our logistics needs. Their team's attention to detail, proactive communication, and commitment to on-time delivery have been impressive. They truly understand the importance of reliable shipping and go above and beyond to ensure seamless execution. We appreciate their exceptional service and look forward to continuing our partnership.",
  },
  {
    name: "Philip",
    quote:
      "We've had the pleasure of working with King Shipping as a vendor, and their professionalism and expertise have been impressive. Their team is responsive, reliable, and dedicated to providing top-notch service. From logistics to communication, King Shipping has consistently exceeded our expectations. We highly recommend them as a trusted and valued vendor partner.",
  },
];

function Testimonials() {
  return (
    <section className={`${shell} py-16 md:py-24 lg:py-32`}>
      <div className="max-w-3xl">
        <p className={eyebrow}>Client’s testimonials</p>
        <h2 className="mt-5 font-display text-[2rem] uppercase leading-[1.02] sm:text-4xl md:text-5xl">
          What our clients are saying
        </h2>
        <p className="mt-7 text-base leading-relaxed text-muted-foreground md:text-lg">
          At King Shipping Trading, our clients are at the heart of everything we do. From maritime
          operations to oil &amp; gas logistics, we’re proud to deliver exceptional service that earns
          long-term trust. Read what our valued partners and clients have to say about their
          experience working with us across the globe.
        </p>
      </div>
      <div className="mt-12 grid gap-px bg-border lg:grid-cols-2">
        {TESTIMONIALS.map((t) => (
          <figure key={t.name} className="bg-secondary p-8 md:p-12">
            <blockquote className="text-base leading-relaxed text-foreground md:text-lg">
              “{t.quote}”
            </blockquote>
            <figcaption className="mt-8 border-t border-border pt-6 text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              {t.name}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

const FAQS = [
  {
    q: "How experienced is King Shipping Trading in the maritime industry?",
    a: "We have been operating since 2007, with over a decade of experience delivering high-quality maritime solutions across West Africa. Our team consists of seasoned professionals with deep industry knowledge.",
  },
  {
    q: "In which regions do you operate?",
    a: "Our operations span across 11 West African countries, including Nigeria, Ghana, Togo, Benin, and Ivory Coast, with headquarters in Lagos, Nigeria.",
  },
  {
    q: "Do you provide end to end project handling?",
    a: "Yes, we offer comprehensive, end to end solutions, from project planning and procurement to logistics, maritime coordination, and final execution, especially for large-scale industrial and infrastructure projects.",
  },
  {
    q: "What safety and compliance standards do you follow?",
    a: "We adhere strictly to international maritime and safety regulations, including ISM (International Safety Management) Code standards, and follow best practices in all sectors to ensure operational safety and legal compliance.",
  },
];

function Faq() {
  return (
    <section className="border-t border-border bg-secondary">
      <div className={`${shell} grid gap-12 py-16 md:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20`}>
        <div>
          <p className={eyebrow}>Frequently asked questions</p>
          <h2 className="mt-5 font-display text-[1.9rem] uppercase leading-[1.04] sm:text-4xl">
            Your trusted partner in maritime, logistics, oil &amp; gas, and construction
          </h2>
          <dl className="mt-10 border-t border-border">
            {FAQS.map((item) => (
              <div key={item.q} className="border-b border-border">
                <details className="group">
                  <summary className="flex cursor-pointer items-start justify-between gap-6 py-6 text-base font-semibold text-foreground marker:content-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                    <dt>{item.q}</dt>
                    <span
                      className="mt-1 shrink-0 font-display text-primary transition-transform group-open:rotate-45"
                      aria-hidden
                    >
                      +
                    </span>
                  </summary>
                  <dd className="pb-7 pr-10 text-sm leading-relaxed text-muted-foreground md:text-base">
                    {item.a}
                  </dd>
                </details>
              </div>
            ))}
          </dl>
        </div>
        <img
          src={faqImage}
          alt="Warehouse storage aisles holding palletised cargo"
          className="h-full w-full object-cover"
          loading="lazy"
          width={800}
          height={900}
        />
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="scroll-mt-24 bg-foreground text-background">
      <div className={`${shell} grid gap-12 py-16 md:py-24 lg:grid-cols-2 lg:gap-20`}>
        <div>
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary-foreground/60">
            Contact info
          </p>
          <h2 className="mt-5 max-w-xl font-display text-[2rem] uppercase leading-[1.02] sm:text-4xl md:text-5xl">
            Head office, Lagos
          </h2>
          <ul className="mt-10 space-y-6 text-base">
            <li className="flex items-start gap-4">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-primary" aria-hidden />
              27 Calucrick Road, Apapa 102272, Lagos
            </li>
            <li className="flex items-start gap-4">
              <Phone className="mt-1 h-5 w-5 shrink-0 text-primary" aria-hidden />
              <a href="tel:+2349161251826" className="hover:text-primary">+234 916 125 1826</a>
            </li>
            <li className="flex items-start gap-4">
              <Mail className="mt-1 h-5 w-5 shrink-0 text-primary" aria-hidden />
              <a href="mailto:ops@kingshippingtradings.com" className="hover:text-primary">
                ops@kingshippingtradings.com
              </a>
            </li>
            <li className="flex items-start gap-4">
              <Clock className="mt-1 h-5 w-5 shrink-0 text-primary" aria-hidden />
              Monday – Saturday, 7:00am – 7:00pm
            </li>
          </ul>
        </div>
        <div className="bg-primary p-8 text-primary-foreground md:p-12">
          <h3 className="font-display text-2xl uppercase leading-tight sm:text-3xl">Request a quote</h3>
          <p className="mt-5 max-w-md text-base leading-relaxed text-primary-foreground/85">
            Select a service — maritime services, logistics, oil &amp; gas, construction or others —
            and tell us what you need. Our team responds with a tailored quote.
          </p>
          <Link
            to="/request"
            className="mt-9 inline-flex items-center gap-3 bg-primary-foreground px-7 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-primary"
          >
            Get a quote <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <p className="mt-8 text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-primary-foreground/65">
            Or give us a call
          </p>
          <a href="tel:+2349161251826" className="mt-2 block font-display text-2xl">
            +234 916 125 1826
          </a>
        </div>
      </div>
    </section>
  );
}
