import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Anchor,
  ArrowRight,
  Building2,
  CheckCircle2,
  Flame,
  MapPin,
  Ship,
  Truck,
} from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import heroPort from "@/assets/site/about4.jpg.asset.json";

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
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/about" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: AboutPage,
});

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/#services" },
  { label: "Network", href: "/#network" },
  { label: "Request service", href: "/request" },
  { label: "Contact", href: "/#contact" },
] as const;

type RouteLink = "/" | "/about" | "/request";
const ROUTE_LINKS: RouteLink[] = ["/", "/about", "/request"];
function isRouteLink(href: string): href is RouteLink {
  return (ROUTE_LINKS as string[]).includes(href);
}

const INDUSTRIES = [
  { icon: Anchor, label: "Maritime operations" },
  { icon: Truck, label: "Freight logistics" },
  { icon: Flame, label: "Oil & gas" },
  { icon: Building2, label: "Construction" },
];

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
];

function AboutPage() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <AboutHeader menuOpen={menuOpen} onToggle={() => setMenuOpen((open) => !open)} />

      <main>
        <section className="relative min-h-[72vh] overflow-hidden bg-foreground text-background">
          <img
            src={heroPort}
            alt="A container vessel operating in a busy international port"
            className="absolute inset-0 h-full w-full object-cover opacity-55"
            width={1920}
            height={1080}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground via-foreground/80 to-foreground/20" />
          <div className="relative mx-auto flex min-h-[72vh] max-w-7xl flex-col justify-end px-4 pb-16 pt-28 md:px-6 md:pb-24">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary-foreground/80">
              About King Shipping Trading
            </p>
            <h1 className="mt-5 max-w-5xl font-display text-5xl text-background sm:text-7xl md:text-8xl">
              Committed to quality,
              <br />
              <span className="text-primary">safety &amp; global impact</span>
            </h1>
            <p className="mt-7 max-w-2xl text-base font-medium leading-relaxed text-background/80 md:text-lg">
              Dedicated to delivering reliable, innovative, and comprehensive solutions to clients worldwide across maritime operations, logistics, oil &amp; gas, and construction.
            </p>
          </div>
        </section>

        <section className="border-b border-border">
          <div className="mx-auto grid max-w-7xl lg:grid-cols-[0.9fr_1.5fr]">
            <div className="bg-primary p-8 text-primary-foreground md:p-12 lg:p-16">
              <Ship className="h-10 w-10" />
              <p className="mt-10 text-xs font-bold uppercase tracking-[0.25em] text-primary-foreground/75">
                Who we are
              </p>
              <h2 className="mt-4 font-display text-4xl sm:text-5xl">
                One network.
                <br />Global reach.
                <br />Unified solutions.
              </h2>
            </div>
            <div className="space-y-6 px-4 py-14 text-base leading-relaxed text-muted-foreground md:px-12 md:py-20 lg:px-16">
              <p>
                <strong className="font-extrabold text-foreground">King Shipping Trading</strong> is a globally integrated maritime, logistics, oil &amp; gas, and construction service provider, headquartered in Lagos, Nigeria. Founded by a consortium of seasoned maritime professionals, our company has rapidly evolved into a trusted global partner for end-to-end maritime and industrial solutions.
              </p>
              <p>
                With a strategic presence across Africa, Asia, Europe, and South America, our operations are built upon deep industry expertise, agile global connectivity, and a commitment to operational excellence. We deliver innovative, safe, and cost-effective solutions tailored to the dynamic needs of shipping, offshore energy, logistics, infrastructure development, and marine support clients.
              </p>
              <p>
                Our comprehensive services portfolio, commitment to sustainability, and customer-first ethos position us not only as service providers, but as strategic partners to governments, multinational corporations, and private enterprises worldwide.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-24">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.4fr] lg:gap-20">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary">Industries we serve</p>
              <h2 className="mt-4 font-display text-4xl sm:text-5xl">Expertise built for complex operations</h2>
            </div>
            <div className="grid border-l border-t border-border sm:grid-cols-2">
              {INDUSTRIES.map(({ icon: Icon, label }) => (
                <div key={label} className="flex min-h-40 flex-col justify-between border-b border-r border-border p-6 md:p-8">
                  <Icon className="h-7 w-7 text-primary" />
                  <p className="mt-8 text-lg font-extrabold uppercase text-foreground">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-secondary">
          <div className="mx-auto grid max-w-7xl gap-px bg-border lg:grid-cols-2">
            <article className="bg-foreground p-8 text-background md:p-14">
              <span className="font-display text-7xl text-primary/80">01</span>
              <p className="mt-10 text-xs font-bold uppercase tracking-[0.25em] text-background/60">Our mission</p>
              <h2 className="mt-4 font-display text-3xl sm:text-4xl">Deliver world-class integrated solutions</h2>
              <p className="mt-6 max-w-xl leading-relaxed text-background/70">
                To deliver world class, innovative, and integrated maritime, logistics, oil &amp; gas, and construction solutions that exceed client expectations, foster sustainable development, and drive industrial growth across global markets.
              </p>
            </article>
            <article className="bg-primary p-8 text-primary-foreground md:p-14">
              <span className="font-display text-7xl text-primary-foreground/40">02</span>
              <p className="mt-10 text-xs font-bold uppercase tracking-[0.25em] text-primary-foreground/70">Our vision</p>
              <h2 className="mt-4 font-display text-3xl sm:text-4xl">The world’s most trusted African-born provider</h2>
              <p className="mt-6 max-w-xl leading-relaxed text-primary-foreground/80">
                To become the world’s most trusted African born industrial service provider, known for operational excellence, strategic partnerships, and transformative impact across the global maritime and energy value chain.
              </p>
            </article>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-24">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary">Our global network</p>
              <h2 className="mt-4 font-display text-4xl sm:text-5xl">Positioned to respond anywhere, anytime</h2>
              <p className="mt-6 max-w-xl leading-relaxed text-muted-foreground">
                King Shipping Trading provides seamless global operations from our head office in Nigeria and through regional offices across Africa, Asia, Europe, and South America. This network allows our experienced teams to respond swiftly and effectively to every client demand.
              </p>
            </div>
            <div className="grid gap-px border border-border bg-border sm:grid-cols-2">
              {OFFICES.map((office) => (
                <div key={office} className="flex items-center gap-3 bg-background px-5 py-5 font-bold">
                  <MapPin className="h-4 w-4 shrink-0 text-primary" />
                  {office}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-border bg-secondary">
          <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {[
              ["32K+", "Clients worldwide"],
              ["154+", "Countries covered"],
              ["8,845", "Delivered packages"],
            ].map(([value, label]) => (
              <div key={label} className="p-8 text-center md:p-12">
                <p className="font-display text-5xl text-primary md:text-6xl">{value}</p>
                <p className="mt-3 text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-primary text-primary-foreground">
          <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-14 md:flex-row md:items-center md:justify-between md:px-6 md:py-20">
            <div>
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-primary-foreground/70">
                <CheckCircle2 className="h-4 w-4" /> Built on lasting partnerships
              </p>
              <h2 className="mt-4 max-w-3xl font-display text-4xl sm:text-5xl">Bring your next operation to a global team you can trust.</h2>
            </div>
            <a href="/#contact" className="inline-flex shrink-0 items-center justify-center gap-3 border border-primary-foreground px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] transition-colors hover:bg-primary-foreground hover:text-primary">
              Request a quote <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </section>
      </main>

      <footer className="bg-foreground text-background">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 md:flex-row md:items-center md:justify-between md:px-6">
          <Link to="/" className="flex items-center gap-3">
            <img src={kingLogo.url} alt="King Shipping Trading logo" className="h-12 w-12 object-contain" />
            <span className="font-display text-lg uppercase">King Shipping Trading</span>
          </Link>
          <div className="flex flex-col gap-3 text-sm text-background/65 sm:flex-row sm:gap-6">
            <span className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary" /> +234 916 125 1826</span>
            <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> 27 Calucrick Road, Apapa 102272, Lagos</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function AboutHeader({ menuOpen, onToggle }: { menuOpen: boolean; onToggle: () => void }) {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="mx-auto flex max-w-7xl items-stretch justify-between px-4 md:px-6">
        <Link to="/" className="flex items-center gap-3 bg-primary px-4 py-4 text-primary-foreground md:px-6">
          <img src={kingLogo.url} alt="King Shipping Trading logo" className="h-10 w-10 object-contain" />
          <span className="font-display text-base font-bold uppercase sm:text-lg">King Shipping Trading</span>
        </Link>
        <nav className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((item) =>
            isRouteLink(item.href) ? (
              <Link key={item.label} to={item.href} className="text-sm font-bold uppercase text-foreground hover:text-primary">
                {item.label}
              </Link>
            ) : (
              <a key={item.label} href={item.href} className="text-sm font-bold uppercase text-foreground hover:text-primary">
                {item.label}
              </a>
            ),
          )}
        </nav>
        <button type="button" onClick={onToggle} aria-label="Toggle menu" className="flex h-11 w-11 self-center items-center justify-center border border-border lg:hidden">
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {menuOpen && (
        <nav className="border-t border-border bg-background lg:hidden">
          {NAV_LINKS.map((item) =>
            isRouteLink(item.href) ? (
              <Link key={item.label} to={item.href} onClick={onToggle} className="block border-b border-border px-6 py-4 text-sm font-bold uppercase hover:bg-secondary">
                {item.label}
              </Link>
            ) : (
              <a key={item.label} href={item.href} onClick={onToggle} className="block border-b border-border px-6 py-4 text-sm font-bold uppercase hover:bg-secondary">
                {item.label}
              </a>
            ),
          )}
        </nav>
      )}
    </header>
  );
}