import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Mail, Phone, Search } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { BookingForm } from "@/components/site/booking-form";
import heroImage from "@/assets/site/l-freight.jpg";

export const Route = createFileRoute("/book-shipment")({
  head: () => ({
    meta: [
      { title: "Book a Shipment — King Shipping Trading" },
      {
        name: "description",
        content:
          "Book a shipment with King Shipping Trading and receive a tracking reference immediately, plus a confirmation email from our operations desk.",
      },
      { property: "og:title", content: "Book a Shipment — King Shipping Trading" },
      {
        property: "og:description",
        content: "Submit a shipment and track it the same minute.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BookShipmentPage,
});

const shell = "mx-auto max-w-[1400px] px-4 md:px-6 lg:px-10";
const eyebrow = "text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary";

function BookShipmentPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <section className="relative isolate overflow-hidden bg-foreground text-background">
          <img
            src={heroImage}
            alt="Freight moving by sea, land and air"
            className="absolute inset-0 h-full w-full object-cover opacity-45"
            width={1600}
            height={573}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/90 via-foreground/70 to-foreground/30" />
          <div className={`${shell} relative py-20 md:py-28`}>
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-background/70">
              Book a shipment
            </p>
            <h1 className="mt-6 max-w-3xl font-display text-[2.2rem] uppercase leading-[1.02] sm:text-5xl lg:text-6xl">
              Submit a shipment, track it the same minute
            </h1>
          </div>
        </section>

        <section className={`${shell} grid gap-12 py-16 md:py-24 lg:grid-cols-12 lg:gap-16`}>
          <div className="lg:col-span-5">
            <p className={eyebrow}>How it works</p>
            <p className="mt-6 max-w-xl text-[0.98rem] leading-relaxed text-muted-foreground">
              Tell us where the cargo moves from and to, what it is and when you want it to sail.
              You receive a tracking reference immediately — and a confirmation email — while our
              operations desk confirms the details.
            </p>
            <div className="mt-8 flex flex-col gap-3">
              <Link
                to="/track"
                className="inline-flex w-fit items-center gap-3 border border-foreground/25 px-6 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] transition-colors hover:border-primary hover:text-primary"
              >
                <Search className="h-4 w-4" aria-hidden /> Track a shipment
              </Link>
              <Link
                to="/book"
                className="inline-flex w-fit items-center gap-3 border border-foreground/25 px-6 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] transition-colors hover:border-primary hover:text-primary"
              >
                Booking a vessel? Maritime booking form <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <div className="mt-10 space-y-3 border-t border-border pt-8 text-sm">
              <a href="tel:+2349161251826" className="flex items-center gap-3 hover:text-primary">
                <Phone className="h-4 w-4 text-primary" aria-hidden /> +234 916 125 1826
              </a>
              <a href="mailto:ops@kingshippingtradings.com" className="flex items-center gap-3 hover:text-primary">
                <Mail className="h-4 w-4 text-primary" aria-hidden /> ops@kingshippingtradings.com
              </a>
            </div>
          </div>
          <div className="lg:col-span-7">
            <BookingForm />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
