import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown, Clock, Mail, MapPin, Menu, Phone, Search, ShoppingCart, X } from "lucide-react";
import { cartCount, openCartDrawer, useCart } from "@/lib/cart";
import { CartDrawer } from "@/components/site/cart-drawer";
import kingLogo from "@/assets/king-logo.png";

const SERVICES_LINKS = [
  { label: "Maritime", href: "/maritime" },
  { label: "Logistics", href: "/logistics" },
  { label: "Oil & Gas", href: "/oil-gas" },
  { label: "Construction", href: "/construction" },
] as const;

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "Store", href: "/store" },
  { label: "Contact", href: "/contact" },
] as const;

type RouteLink =
  | "/"
  | "/about"
  | "/request"
  | "/maritime"
  | "/ship-chandelling"
  | "/port-stevedores"
  | "/ship-agency-husbandry"
  | "/underwater-services"
  | "/sludge-slop-removal"
  | "/bunker-fresh-water-supply"
  | "/ship-management"
  | "/armed-men-onboard"
  | "/mooring-ropes-supply"
  | "/admiralty-charts-publication"
  | "/security-boat-services"
  | "/ship-spare-parts-supply-repairs"
  | "/construction"
  | "/logistics"
  | "/oil-gas"
  | "/contact"
  | "/blog"
  | "/store"
  | "/track";
const ROUTE_LINKS: RouteLink[] = [
  "/",
  "/about",
  "/request",
  "/maritime",
  "/ship-chandelling",
  "/port-stevedores",
  "/ship-agency-husbandry",
  "/underwater-services",
  "/sludge-slop-removal",
  "/bunker-fresh-water-supply",
  "/ship-management",
  "/armed-men-onboard",
  "/mooring-ropes-supply",
  "/admiralty-charts-publication",
  "/security-boat-services",
  "/ship-spare-parts-supply-repairs",
  "/construction",
  "/logistics",
  "/oil-gas",
  "/contact",
  "/blog",
  "/store",
  "/track",
];
function isRouteLink(href: string): href is RouteLink {
  return (ROUTE_LINKS as string[]).includes(href);
}

const linkClass =
  "whitespace-nowrap text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-foreground/75 transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";

export function SiteHeader({ trackHref = "/track" }: { trackHref?: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const itemCount = cartCount(useCart());

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur">
      <div className="hidden border-b border-border md:block">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-6 px-6 py-2.5 text-[0.72rem] font-medium tracking-[0.06em] text-muted-foreground lg:px-10">
          <div className="flex min-w-0 items-center gap-6">
            <span className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
              27 Calucrick Road, Apapa 102272, Lagos
            </span>
            <span className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
              Mon – Sat, 7:00am – 7:00pm
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-6">
            <a href="mailto:ops@kingshippingtradings.com" className="flex items-center gap-2 hover:text-primary">
              <Mail className="h-3.5 w-3.5 text-primary" aria-hidden />
              ops@kingshippingtradings.com
            </a>
            <a href="tel:+2349161251826" className="flex items-center gap-2 hover:text-primary">
              <Phone className="h-3.5 w-3.5 text-primary" aria-hidden />
              +234 916 125 1826
            </a>
          </div>
        </div>
      </div>

      <div className="border-b border-border">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-4 py-3 sm:gap-6 md:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-8 lg:px-10">
          <Link to="/" className="flex min-w-0 items-center gap-2 sm:gap-3" aria-label="King Shipping Trading — home">
            <img
              src={kingLogo}
              alt="King Shipping Trading logo"
              className="h-14 w-14 shrink-0 object-contain sm:h-20 sm:w-20 lg:h-24 lg:w-24"
              width={96}
              height={96}
            />
            <span className="min-w-0 font-display text-[0.95rem] uppercase leading-[1.05] tracking-tight text-foreground sm:text-lg lg:text-xl">
              King Shipping
              <br className="hidden sm:block" /> Trading
            </span>
          </Link>

          <nav
            aria-label="Main"
            className="hidden min-w-0 items-center justify-center gap-4 lg:flex xl:gap-7 lg:justify-self-center"
          >
            {NAV_LINKS.slice(0, 2).map((item) =>
              isRouteLink(item.href) ? (
                <Link key={item.label} to={item.href} className={linkClass}>
                  {item.label}
                </Link>
              ) : (
                <a key={item.label} href={item.href} className={linkClass}>
                  {item.label}
                </a>
              ),
            )}
            <div className="group relative">
              <button
                type="button"
                aria-haspopup="menu"
                className={linkClass + " flex items-center gap-1.5 uppercase"}
              >
                Global Services
                <ChevronDown
                  className="h-3.5 w-3.5 transition-transform group-hover:rotate-180"
                  aria-hidden
                />
              </button>
              <div className="invisible absolute right-0 top-full z-50 w-56 translate-y-2 border border-border bg-background opacity-0 shadow-lg transition-all duration-150 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                {SERVICES_LINKS.map((item) => (
                  <Link
                    key={item.label}
                    to={item.href}
                    className="block border-b border-border px-5 py-3.5 text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-foreground/75 transition-colors last:border-b-0 hover:bg-secondary hover:text-primary"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
            {NAV_LINKS.slice(2).map((item) =>
              isRouteLink(item.href) ? (
                <Link key={item.label} to={item.href} className={linkClass}>
                  {item.label}
                </Link>
              ) : (
                <a key={item.label} href={item.href} className={linkClass}>
                  {item.label}
                </a>
              ),
            )}
          </nav>

          <div className="flex shrink-0 items-center justify-end gap-3 lg:justify-self-end">
            {itemCount > 0 && (
              <button
                type="button"
                onClick={openCartDrawer}
                aria-label={`Cart, ${itemCount} item${itemCount === 1 ? "" : "s"}`}
                className="relative flex h-11 w-11 items-center justify-center border border-border text-foreground hover:border-primary hover:text-primary"
              >
                <ShoppingCart className="h-5 w-5" aria-hidden />
                <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center bg-primary px-1 text-[0.65rem] font-bold text-primary-foreground">
                  {itemCount}
                </span>
              </button>
            )}
            <CartDrawer />
            <a
              href={trackHref}
              className="hidden items-center gap-2 border border-foreground/20 px-4 py-3 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-foreground transition-colors hover:border-primary hover:text-primary xl:inline-flex"
            >
              <Search className="h-4 w-4" aria-hidden />
              Track &amp; Trace
            </a>
            <Link
              to="/request"
              className="hidden items-center gap-2 bg-primary px-4 py-3 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-primary/90 md:inline-flex"
            >
              Get a quote
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="flex h-11 w-11 shrink-0 items-center justify-center border border-border lg:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <nav aria-label="Mobile" className="border-b border-border bg-background lg:hidden">
          {NAV_LINKS.map((item, index) => (
            <div key={item.label}>
              {isRouteLink(item.href) ? (
                <Link
                  to={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="block border-b border-border px-5 py-4 text-sm font-semibold uppercase tracking-[0.1em] hover:bg-secondary"
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="block border-b border-border px-5 py-4 text-sm font-semibold uppercase tracking-[0.1em] hover:bg-secondary"
                >
                  {item.label}
                </a>
              )}
              {index === 1 && (
                <div className="border-b border-border bg-secondary/60">
                  <p className="px-5 pb-1 pt-3 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    Global Services
                  </p>
                  {SERVICES_LINKS.map((service) => (
                    <Link
                      key={service.label}
                      to={service.href}
                      onClick={() => setMenuOpen(false)}
                      className="block px-8 py-3 text-sm font-semibold uppercase tracking-[0.1em] text-foreground/80 hover:bg-secondary hover:text-primary"
                    >
                      {service.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          <a
            href={trackHref}
            onClick={() => setMenuOpen(false)}
            className="block bg-primary px-5 py-4 text-sm font-semibold uppercase tracking-[0.1em] text-primary-foreground"
          >
            Track &amp; Trace
          </a>
        </nav>
      )}
    </header>
  );
}
