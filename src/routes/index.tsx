import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import heroPort from "@/assets/hero-port.jpg";
import kingLogo from "@/assets/king-logo.png.asset.json";
import {
  Anchor,
  Truck,
  Flame,
  Building2,
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Phone,
  Clock,
  Search,
  Loader2,
  Ship,
  PackageCheck,
  AlertTriangle,
  Menu,
  X,
  Facebook,
  Linkedin,
  Instagram,
  Twitter,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "King Shipping Trading — Maritime, Logistics, Oil & Gas" },
      {
        name: "description",
        content:
          "King Shipping Trading (KSTMS) — global maritime services, freight logistics, oil & gas and construction support. Headquartered in Lagos, operating across West Africa and beyond since 2007.",
      },
      {
        property: "og:title",
        content: "King Shipping Trading — Global Reach. Local Expertise.",
      },
      {
        property: "og:description",
        content:
          "Maritime services, logistics, oil & gas and construction logistics. Lagos HQ, 11 West African countries, since 2007.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type TrackResult = {
  tracking_number: string;
  status: string;
  progress_percent: number;
  vessel_name: string | null;
  origin: string;
  destination: string;
  cargo_type: string | null;
  container_count: number;
  eta: string | null;
  last_update: string | null;
};

const SERVICES = [
  {
    icon: Anchor,
    title: "Maritime Services",
    blurb:
      "Global vessel and port operations support — husbandry, agency, clearance and offshore coordination.",
  },
  {
    icon: Truck,
    title: "Logistics",
    blurb:
      "Seamless freight and cargo solutions — freight forwarding, haulage, warehousing and customs.",
  },
  {
    icon: Flame,
    title: "Oil & Gas",
    blurb:
      "Offshore and energy logistics support — equipment movement, marine spread and base operations.",
  },
  {
    icon: Building2,
    title: "Construction",
    blurb:
      "Infrastructure and building development — project cargo, heavy lift and site logistics.",
  },
];

const OFFICES = [
  "Lagos — HQ",
  "Cotonou",
  "Lomé",
  "Accra",
  "Singapore",
  "India",
  "Brazil",
  "Bangladesh",
  "Cameroon",
];

function Index() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="min-h-screen bg-background">
      <TopBar />
      <Header menuOpen={menuOpen} onToggleMenu={() => setMenuOpen((v) => !v)} />
      <Hero />
      <Services />
      <StatsBand />
      <GlobalNetwork />
      <Process />
      <Testimonial />
      <CtaBand />
      <Footer />
    </div>
  );
}

function TopBar() {
  return (
    <div className="hidden border-b border-foreground/10 bg-secondary md:block">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-2 text-xs font-medium text-muted-foreground">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-primary" />
            Mon – Sat: 7:00am – 7:00pm
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-primary" />
            Lagos, Nigeria
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5 text-primary" />
            +234 916 125 1826
          </span>
          <div className="flex items-center gap-3">
            <a href="#" aria-label="Twitter" className="hover:text-primary"><Twitter className="h-3.5 w-3.5" /></a>
            <a href="#" aria-label="Facebook" className="hover:text-primary"><Facebook className="h-3.5 w-3.5" /></a>
            <a href="#" aria-label="Instagram" className="hover:text-primary"><Instagram className="h-3.5 w-3.5" /></a>
            <a href="#" aria-label="LinkedIn" className="hover:text-primary"><Linkedin className="h-3.5 w-3.5" /></a>
          </div>
        </div>
      </div>
    </div>
  );
}

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "#services" },
  { label: "Network", href: "#network" },
  { label: "Request service", href: "/request" },
  { label: "Contact", href: "#contact" },
] as const;

type RouteLink = "/" | "/about" | "/request";
const ROUTE_LINKS: RouteLink[] = ["/", "/about", "/request"];
function isRouteLink(href: string): href is RouteLink {
  return (ROUTE_LINKS as string[]).includes(href);
}

function Header({ menuOpen, onToggleMenu }: { menuOpen: boolean; onToggleMenu: () => void }) {
  return (
    <header className="sticky top-0 z-50 border-b border-foreground/10 bg-background">
      <div className="mx-auto flex max-w-7xl items-stretch justify-between px-4 md:px-6">
        <Link to="/" className="flex items-center gap-3 bg-primary px-4 py-4 text-primary-foreground md:px-6">
          <img src={kingLogo.url} alt="King Shipping Trading logo" className="h-10 w-10 object-contain" />
          <span className="leading-tight">
            <span className="block font-display text-lg font-bold uppercase tracking-tight">
              King Shipping Trading
            </span>
          </span>
        </Link>
        <nav className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((l) => (
            isRouteLink(l.href) ? (
              <Link
                key={l.label}
                to={l.href}
                className="text-sm font-bold uppercase tracking-wide text-foreground hover:text-primary"
              >
                {l.label}
              </Link>
            ) : (
              <a
                key={l.label}
                href={l.href}
                className="text-sm font-bold uppercase tracking-wide text-foreground hover:text-primary"
              >
                {l.label}
              </a>
            )
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <a
            href="#track"
            className="hidden items-center gap-2 border border-foreground px-5 py-2 text-xs font-bold uppercase tracking-widest text-foreground transition-colors hover:border-primary hover:text-primary sm:flex"
          >
            <Search className="h-4 w-4" />
            Track & Trace
          </a>
          <button
            onClick={onToggleMenu}
            aria-label="Toggle menu"
            className="flex h-11 w-11 items-center justify-center border border-foreground/20 lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav className="border-t border-foreground/10 bg-background lg:hidden">
          {NAV_LINKS.map((l) => (
            isRouteLink(l.href) ? (
              <Link
                key={l.label}
                to={l.href}
                onClick={onToggleMenu}
                className="block border-b border-foreground/5 px-6 py-4 text-sm font-bold uppercase tracking-wide hover:bg-secondary"
              >
                {l.label}
              </Link>
            ) : (
              <a
                key={l.label}
                href={l.href}
                onClick={onToggleMenu}
                className="block border-b border-foreground/5 px-6 py-4 text-sm font-bold uppercase tracking-wide hover:bg-secondary"
              >
                {l.label}
              </a>
            )
          ))}
          <a href="#track" onClick={onToggleMenu} className="block bg-primary px-6 py-4 text-sm font-bold uppercase tracking-wide text-primary-foreground">
            Track & Trace
          </a>
        </nav>
      )}
    </header>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-foreground text-background">
      <img
        src={heroPort}
        alt="Container ship at the Port of Lagos at dusk"
        className="absolute inset-0 h-full w-full object-cover opacity-70"
        width={1920}
        height={1080}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-foreground/90 via-foreground/40 to-transparent" />
      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-20 md:px-6 md:pb-24 md:pt-32">
        <p className="max-w-xs text-xs font-bold uppercase leading-relaxed tracking-[0.25em] text-background/90 md:text-sm">
          Global reach. Local expertise. Industry strength.
        </p>
        <h1 className="mt-6 max-w-4xl font-display text-5xl text-background sm:text-7xl md:text-8xl">
          We move
          <br />
          <span className="text-primary">global trade</span>
        </h1>
        <p className="mt-6 max-w-md text-base font-medium leading-relaxed text-background/80 md:text-lg">
          Maritime operations, freight logistics, oil &amp; gas and construction
          support — from our Lagos head office to 11 West African countries and
          beyond, since 2007.
        </p>
        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="max-w-xl">
            <TrackBox />
          </div>
          <div className="bg-primary p-6 text-primary-foreground md:p-8 lg:w-72">
            <div className="font-display text-6xl">18+</div>
            <p className="mt-2 text-xs font-bold uppercase leading-relaxed tracking-widest">
              Years leading West
              <br />
              African maritime
            </p>
            <a
              href="#contact"
              className="mt-6 flex items-center justify-between border border-primary-foreground/60 px-4 py-3 text-xs font-bold uppercase tracking-widest transition-colors hover:bg-primary-foreground hover:text-primary"
            >
              Get in touch
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

const STATUS_LABELS: Record<string, { label: string; icon: typeof Ship; tone: string }> = {
  in_transit: { label: "In Transit", icon: Ship, tone: "text-primary" },
  loading: { label: "Loading", icon: PackageCheck, tone: "text-muted-foreground" },
  delayed: { label: "Delayed", icon: AlertTriangle, tone: "text-destructive" },
  booking: { label: "Booking", icon: PackageCheck, tone: "text-muted-foreground" },
  delivered: { label: "Delivered", icon: PackageCheck, tone: "text-primary" },
};

function TrackBox() {
  const [reference, setReference] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TrackResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function track(e: React.FormEvent) {
    e.preventDefault();
    const ref = reference.trim();
    if (!ref) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const { data, error: rpcError } = await supabase.rpc(
        "track_shipment" as never,
        { p_tracking: ref } as never,
      );
      const rows = (data as unknown as TrackResult[] | null) ?? [];
      if (rpcError) throw rpcError;
      if (!rows || !rows.length) {
        setError("No shipment found for that reference. Try MS-4471.");
      } else {
        setResult(rows[0]!);
      }
    } catch {
      setError("Tracking is unavailable right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const statusMeta = result ? STATUS_LABELS[result.status] ?? { label: result.status.replace(/_/g, " "), icon: Ship, tone: "text-primary" } : null;
  const StatusIcon = statusMeta?.icon ?? Ship;

  return (
    <div id="track" className="scroll-mt-28">
      <form
        onSubmit={track}
        className="flex flex-col gap-3 border border-background/30 bg-background/95 p-3 backdrop-blur sm:flex-row"
      >
        <input
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          placeholder="Enter tracking reference e.g. MS-4471"
          className="flex-1 bg-transparent px-3 py-3 text-sm font-semibold text-foreground outline-none placeholder:font-normal placeholder:text-muted-foreground"
          aria-label="Tracking reference"
        />
        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 bg-primary px-6 py-3 text-xs font-bold uppercase tracking-widest text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          Track
        </button>
      </form>

      {error && (
        <p className="mt-3 border border-background/30 bg-background/95 px-4 py-3 text-sm font-medium text-destructive backdrop-blur">
          {error}
        </p>
      )}

      {result && (
        <div className="mt-3 border border-background/30 bg-background p-5 text-foreground">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-display text-lg">{result.tracking_number}</span>
            <span className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest ${statusMeta?.tone}`}>
              <StatusIcon className="h-4 w-4" />
              {statusMeta?.label}
            </span>
          </div>
          <p className="mt-1 text-sm font-semibold text-muted-foreground">
            {result.vessel_name} · {result.origin} → {result.destination}
          </p>
          <div className="mt-3 h-2 w-full bg-secondary">
            <div className="h-full bg-primary" style={{ width: `${result.progress_percent}%` }} />
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
            <span>{result.progress_percent}% complete</span>
            {result.last_update && <span>Latest: {result.last_update}</span>}
            {result.eta && (
              <span>ETA {new Date(result.eta).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Services() {
  return (
    <section id="services" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 md:px-6 md:py-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary">What we do</p>
          <h2 className="mt-3 max-w-xl font-display text-3xl sm:text-4xl md:text-5xl">
            Four sectors. One accountable partner.
          </h2>
        </div>
        <a
          href="#contact"
          className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-foreground hover:text-primary"
        >
          Request a quote
          <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>
      <div className="mt-10 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
        {SERVICES.map((s, i) => (
          <div key={s.title} className="group bg-card p-6 transition-colors hover:bg-secondary md:p-8">
            <div className="flex items-center justify-between">
              <s.icon className="h-8 w-8 text-primary" strokeWidth={1.75} />
              <span className="font-display text-2xl text-border group-hover:text-primary/30">
                0{i + 1}
              </span>
            </div>
            <h3 className="mt-6 font-display text-xl">{s.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.blurb}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const STATS = [
  { value: "500+", label: "Clients worldwide" },
  { value: "20+", label: "Countries covered" },
  { value: "11", label: "West African markets" },
  { value: "2007", label: "Operating since" },
];

function StatsBand() {
  return (
    <section className="bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px bg-primary-foreground/20 lg:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.label} className="bg-primary px-6 py-10 text-center md:py-14">
            <div className="font-display text-4xl md:text-5xl">{s.value}</div>
            <p className="mt-2 text-xs font-bold uppercase tracking-widest opacity-90">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function GlobalNetwork() {
  return (
    <section id="network" className="bg-foreground text-background">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 md:px-6 md:py-24 lg:grid-cols-2">
        <div id="about" className="scroll-mt-24">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary">Who we are</p>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl md:text-5xl">
            One network.
            <br />
            <span className="text-primary">Global reach.</span>
          </h2>
          <p className="mt-6 max-w-lg leading-relaxed text-background/75">
            King Shipping Trading is a global service company established by
            experienced industry professionals. Our operations are coordinated
            from our Nigeria head office in Lagos, supported by operation
            offices across Cotonou, Lomé, Ghana, Singapore, India, Brazil,
            Bangladesh and Cameroon.
          </p>
          <ul className="mt-8 space-y-3 text-sm font-medium">
            <li className="flex items-start gap-3">
              <span className="mt-1.5 h-2 w-2 flex-none bg-primary" />
              Commitment to global standards and best practices, including ISM Code compliance
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-1.5 h-2 w-2 flex-none bg-primary" />
              Flexible service models designed for regional and global clients
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-1.5 h-2 w-2 flex-none bg-primary" />
              End-to-end project handling — planning, procurement, logistics and execution
            </li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary">Where we operate</p>
          <div className="mt-6 grid grid-cols-2 gap-px border border-background/15 bg-background/15 sm:grid-cols-3">
            {OFFICES.map((o) => (
              <div key={o} className="flex items-center gap-2 bg-foreground px-4 py-5">
                <MapPin className="h-4 w-4 flex-none text-primary" />
                <span className="text-xs font-bold uppercase tracking-wide">{o}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  {
    n: "01",
    title: "We receive your cargo",
    blurb: "Booking, documentation and customs — handled at origin before your goods move an inch.",
  },
  {
    n: "02",
    title: "We move it",
    blurb: "Sea freight, haulage and offshore marine spread, coordinated and tracked in real time.",
  },
  {
    n: "03",
    title: "We deliver",
    blurb: "Final-mile delivery, port clearance and on-site handover, with proof at every step.",
  },
];

function Process() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-24">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary">How we work</p>
      <h2 className="mt-3 max-w-2xl font-display text-3xl sm:text-4xl md:text-5xl">
        Smart, effective logistics — without the guesswork.
      </h2>
      <div className="mt-10 grid gap-px border border-border bg-border md:grid-cols-3">
        {STEPS.map((s) => (
          <div key={s.n} className="bg-card p-6 md:p-8">
            <div className="font-display text-5xl text-primary/25">{s.n}</div>
            <h3 className="mt-4 font-display text-lg">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.blurb}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Testimonial() {
  return (
    <section className="border-y border-border bg-secondary">
      <div className="mx-auto max-w-4xl px-4 py-16 text-center md:px-6 md:py-20">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary">What our clients say</p>
        <blockquote className="mt-6 text-lg font-medium leading-relaxed text-foreground md:text-2xl">
          “King Shipping has been an outstanding partner for our logistics
          needs. Their attention to detail, proactive communication and
          commitment to on-time delivery have been impressive. They truly
          understand reliable shipping.”
        </blockquote>
        <p className="mt-6 text-sm font-bold uppercase tracking-widest text-muted-foreground">
          Ndukwo — Logistics Partner
        </p>
      </div>
    </section>
  );
}

function CtaBand() {
  return (
    <section id="contact" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 md:px-6 md:py-24">
      <div className="grid gap-px border border-border bg-border lg:grid-cols-2">
        <div className="bg-primary p-8 text-primary-foreground md:p-12">
          <h2 className="font-display text-3xl sm:text-4xl">
            Ready to ship?
            <br />
            Let&apos;s move it together.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed opacity-90 md:text-base">
            Tell us what you&apos;re moving and where it needs to go — our team
            responds with a tailored quote, typically within one business day.
          </p>
          <a
            href="tel:+2349161251826"
            className="mt-8 flex items-center gap-3 border border-primary-foreground/60 px-6 py-4 text-sm font-bold uppercase tracking-widest transition-colors hover:bg-primary-foreground hover:text-primary"
          >
            <Phone className="h-4 w-4" />
            +234 916 125 1826
          </a>
        </div>
        <div className="bg-card p-8 md:p-12">
          <h3 className="font-display text-xl">Head office</h3>
          <ul className="mt-6 space-y-5 text-sm">
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 flex-none text-primary" />
              <span>
                <span className="block font-bold uppercase tracking-wide">King Shipping Trading</span>
                <span className="block text-muted-foreground">27 Calucrick Road, Apapa 102272, Lagos, Nigeria</span>
              </span>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 flex-none text-primary" />
              <span>
                <span className="block font-bold uppercase tracking-wide">Working hours</span>
                <span className="block text-muted-foreground">Monday – Saturday · 7:00am – 7:00pm</span>
              </span>
            </li>
            <li className="flex items-start gap-3">
              <Ship className="mt-0.5 h-5 w-5 flex-none text-primary" />
              <span>
                <span className="block font-bold uppercase tracking-wide">Staff portal</span>
                <span className="block text-muted-foreground">Team members can sign in to the operations workspace.</span>
              </span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-foreground text-background">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs font-medium text-background/60 md:flex-row md:px-6">
        <span>© {new Date().getFullYear()} King Shipping Trading. All rights reserved.</span>
        <span className="font-display text-sm text-background/80">KSTMS</span>
      </div>
    </footer>
  );
}
