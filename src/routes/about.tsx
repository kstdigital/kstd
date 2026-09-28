import { createFileRoute, Link } from "@tanstack/react-router";
import { Anchor, ArrowRight, Building2, Flame, MapPin, Phone, Truck } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import heroPort from "@/assets/site/about4.jpg";
import statementImage from "@/assets/site/about.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About King Shipping Trading — Global Maritime & Industrial Partner" },
      {
        name: "description",
        content:
          "Learn about King Shipping Trading, an African-born global provider of maritime, logistics, oil & gas and construction services headquartered in Lagos, Nigeria.",
      },
      {
        property: "og:title",
        content: "About King Shipping Trading — One Network. Global Reach.",
      },
      {
        property: "og:description",
        content:
          "Our mission, vision, global network and commitment to safe, innovative maritime and industrial solutions.",
      },
      { property: "og:url", content: "https://kingshippingtradings.com/about" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/about" }],
  }),
  component: AboutPage,
});

const shell = "mx-auto max-w-[1400px] px-4 md:px-6 lg:px-10";
const eyebrow = "text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary";

const FACTS = [
  ["Head office", "Lagos, Nigeria"],
  ["Clients worldwide", "32K+"],
  ["Countries covered", "154+"],
  ["Delivered packages", "8,845"],
] as const;

const INDUSTRIES = [
  { icon: Anchor, label: "Maritime operations" },
  { icon: Truck, label: "Freight logistics" },
  { icon: Flame, label: "Oil & gas" },
  { icon: Building2, label: "Construction" },
] as const;

const OFFICES = [
  "Lagos, Nigeria — Head Office",
  "Cotonou",
  "Ghana",
  "Togo",
  "Cameroon",
  "Singapore",
  "India",
  "Brazil",
  "Bangladesh",
  "Greece",
] as const;

const RELATED = [
  { to: "/maritime", label: "Maritime services" },
  { to: "/logistics", label: "Logistics" },
  { to: "/oil-gas", label: "Oil & gas" },
  { to: "/construction", label: "Construction" },
] as const;

const HISTORY = [
  [
    "Since 2007",
    "Over a decade at sea",
    "More than ten years delivering high-quality maritime solutions across West Africa, with a team of seasoned professionals and deep industry knowledge.",
  ],
  [
    "West Africa",
    "11 countries served",
    "Operations span 11 West African countries, including Nigeria, Ghana, Togo, Benin and Ivory Coast, with headquarters in Lagos, Nigeria.",
  ],
  [
    "End to end",
    "Full project handling",
    "From project planning and procurement to logistics, maritime coordination and final execution for large-scale industrial and infrastructure projects.",
  ],
  [
    "Compliance",
    "ISM Code standards",
    "We adhere strictly to international maritime and safety regulations, including ISM Code standards, and follow best practices across every sector.",
  ],
] as const;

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
] as const;

function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-foreground text-background">
          <img
            src={heroPort}
            alt="A container vessel operating in a busy international port"
            className="absolute inset-0 h-full w-full object-cover opacity-45"
            width={1600}
            height={760}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-foreground/92 via-foreground/70 to-foreground/30" />
          <div className={`${shell} relative pb-14 pt-20 md:pb-20 md:pt-28 lg:pt-32`}>
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-background/60">
              About King Shipping Trading
            </p>
            <h1 className="mt-7 max-w-4xl font-display text-[2.5rem] uppercase leading-[0.96] sm:text-6xl md:text-[4.4rem] lg:text-[5rem]">
              Committed to quality, safety &amp; global impact
            </h1>
            <p className="mt-8 max-w-2xl text-base leading-relaxed text-background/75 md:text-lg">
              Dedicated to delivering reliable, innovative, and comprehensive solutions to clients
              worldwide across maritime operations, logistics, oil &amp; gas, and construction.
            </p>
          </div>
          <div className="relative border-t border-background/15 bg-foreground">
            <div className={shell}>
              <dl className="grid gap-px bg-background/15 sm:grid-cols-2 lg:grid-cols-4">
                {FACTS.map(([label, value]) => (
                  <div key={label} className="bg-foreground/95 px-6 py-7">
                    <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-background/50">
                      {label}
                    </dt>
                    <dd className="mt-2 font-display text-xl uppercase leading-tight">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* Who we are */}
        <section className={`${shell} py-16 md:py-24 lg:py-28`}>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <p className={eyebrow}>Who we are</p>
              <h2 className="mt-6 font-display text-[1.75rem] uppercase leading-[1.08] sm:text-4xl md:text-[2.9rem]">
                One network. Global reach. Unified solutions.
              </h2>
              <div className="mt-8 max-w-2xl space-y-5 text-[0.98rem] leading-relaxed text-muted-foreground md:text-base">
                <p>
                  <strong className="font-semibold text-foreground">King Shipping Trading</strong> is
                  a globally integrated maritime, logistics, oil &amp; gas, and construction service
                  provider, headquartered in Lagos, Nigeria. Founded by a consortium of seasoned
                  maritime professionals, our company has rapidly evolved into a trusted global
                  partner for end-to-end maritime and industrial solutions.
                </p>
                <p>
                  With a strategic presence across Africa, Asia, Europe, and South America, our
                  operations are built upon deep industry expertise, agile global connectivity, and a
                  commitment to operational excellence. We deliver innovative, safe, and
                  cost-effective solutions tailored to the dynamic needs of shipping, offshore
                  energy, logistics, infrastructure development, and marine support clients.
                </p>
                <p>
                  Our comprehensive services portfolio, commitment to sustainability, and
                  customer-first ethos position us not only as service providers, but as strategic
                  partners to governments, multinational corporations, and private enterprises
                  worldwide.
                </p>
              </div>
            </div>
            <div className="lg:col-span-5">
              <img
                src={statementImage}
                alt="Port operations supporting vessels alongside the quay"
                className="aspect-[4/5] w-full object-cover"
                loading="lazy"
                width={720}
                height={900}
              />
            </div>
          </div>
        </section>

        {/* Our history */}
        <section className="border-t border-border bg-foreground text-background">
          <div className={`${shell} py-16 md:py-24`}>
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary">
                  Our history
                </p>
                <h2 className="mt-6 font-display text-[1.75rem] uppercase leading-[1.08] sm:text-4xl">
                  Operating since 2007
                </h2>
                <p className="mt-8 max-w-xl text-[0.98rem] leading-relaxed text-background/70">
                  Founded by a consortium of seasoned maritime professionals, King Shipping Trading
                  has over a decade of experience delivering high-quality maritime solutions across
                  West Africa, and has grown into a trusted global partner for end-to-end maritime
                  and industrial solutions.
                </p>
              </div>
              <div className="lg:col-span-7">
                <ol className="grid gap-px bg-background/15 sm:grid-cols-2">
                  {HISTORY.map(([label, value, body]) => (
                    <li key={label} className="bg-foreground/95 p-6 md:p-8">
                      <span className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-background/50">
                        {label}
                      </span>
                      <h3 className="mt-3 font-display text-xl uppercase leading-tight">{value}</h3>
                      <p className="mt-3 text-sm leading-relaxed text-background/65">{body}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* Mission & vision */}
        <section className="border-t border-border bg-secondary/40">
          <div className={`${shell} py-16 md:py-24`}>
            <p className={eyebrow}>Mission &amp; vision</p>
            <div className="mt-12 grid gap-px bg-border lg:grid-cols-2">
              <article className="bg-foreground p-8 text-background md:p-12 lg:p-14">
                <span className="font-display text-sm uppercase tracking-[0.2em] text-primary">01</span>
                <h3 className="mt-6 font-display text-2xl uppercase leading-[1.05] md:text-[2rem]">
                  Our mission
                </h3>
                <p className="mt-6 max-w-xl text-[0.98rem] leading-relaxed text-background/70">
                  To deliver world class, innovative, and integrated maritime, logistics, oil &amp;
                  gas, and construction solutions that exceed client expectations, foster
                  sustainable development, and drive industrial growth across global markets.
                </p>
              </article>
              <article className="bg-primary p-8 text-primary-foreground md:p-12 lg:p-14">
                <span className="font-display text-sm uppercase tracking-[0.2em] text-primary-foreground/60">
                  02
                </span>
                <h3 className="mt-6 font-display text-2xl uppercase leading-[1.05] md:text-[2rem]">
                  Our vision
                </h3>
                <p className="mt-6 max-w-xl text-[0.98rem] leading-relaxed text-primary-foreground/85">
                  To become the world’s most trusted African born industrial service provider, known
                  for operational excellence, strategic partnerships, and transformative impact
                  across the global maritime and energy value chain.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Industries */}
        <section className={`${shell} py-16 md:py-24`}>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className={eyebrow}>Industries we serve</p>
              <h2 className="mt-6 font-display text-[1.75rem] uppercase leading-[1.08] sm:text-4xl">
                Expertise built for complex operations
              </h2>
            </div>
            <div className="lg:col-span-7">
              <div className="grid gap-px bg-border sm:grid-cols-2">
                {INDUSTRIES.map(({ icon: Icon, label }) => (
                  <div
                    key={label}
                    className="flex min-h-40 flex-col justify-between bg-background p-6 md:p-8"
                  >
                    <Icon className="h-6 w-6 text-primary" aria-hidden />
                    <p className="mt-8 font-display text-lg uppercase leading-tight">{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Global network */}
        <section className="border-t border-border bg-secondary/40">
          <div className={`${shell} py-16 md:py-24`}>
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <p className={eyebrow}>Our global network</p>
                <h2 className="mt-6 font-display text-[1.75rem] uppercase leading-[1.08] sm:text-4xl">
                  Positioned to respond anywhere, anytime
                </h2>
                <p className="mt-8 max-w-xl text-[0.98rem] leading-relaxed text-muted-foreground">
                  King Shipping Trading provides seamless global operations from our head office in
                  Nigeria and through regional offices across Africa, Asia, Europe, and South
                  America. This network allows our experienced teams to respond swiftly and
                  effectively to every client demand.
                </p>
              </div>
              <div className="lg:col-span-7">
                <div className="grid gap-px bg-border sm:grid-cols-2">
                  {OFFICES.map((office) => (
                    <p
                      key={office}
                      className="flex items-center gap-3 bg-background px-6 py-5 text-sm font-medium"
                    >
                      <MapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                      {office}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Client testimonials */}
        <section className={`${shell} py-16 md:py-24`}>
          <div className="max-w-3xl">
            <p className={eyebrow}>Client’s testimonials</p>
            <h2 className="mt-6 font-display text-[1.75rem] uppercase leading-[1.08] sm:text-4xl md:text-[2.9rem]">
              What our clients are saying
            </h2>
            <p className="mt-7 text-[0.98rem] leading-relaxed text-muted-foreground md:text-base">
              At King Shipping Trading, our clients are at the heart of everything we do. From
              maritime operations to oil &amp; gas logistics, we’re proud to deliver exceptional
              service that earns long-term trust. Read what our valued partners and clients have to
              say about their experience working with us across the globe.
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

        {/* Divisions */}
        <section className={`${shell} py-14 md:py-20`}>
          <p className={eyebrow}>Our divisions</p>
          <div className="mt-8 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
            {RELATED.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="group flex items-center justify-between gap-4 bg-background px-6 py-7 transition-colors hover:bg-secondary"
              >
                <span className="font-display text-lg uppercase leading-tight">{item.label}</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-1"
                  aria-hidden
                />
              </Link>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="bg-primary text-primary-foreground">
          <div
            className={`${shell} flex flex-col gap-8 py-14 md:flex-row md:items-center md:justify-between md:py-20`}
          >
            <h2 className="max-w-2xl font-display text-3xl uppercase leading-[1.05] sm:text-4xl">
              Bring your next operation to a global team you can trust.
            </h2>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/request"
                className="inline-flex items-center gap-3 bg-primary-foreground px-6 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-primary"
              >
                Request a quote <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <a
                href="tel:+2349161251826"
                className="inline-flex items-center gap-3 border border-primary-foreground/60 px-6 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] transition-colors hover:bg-primary-foreground hover:text-primary"
              >
                <Phone className="h-4 w-4" aria-hidden /> +234 916 125 1826
              </a>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
