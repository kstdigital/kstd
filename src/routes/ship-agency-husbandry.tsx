import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, Phone } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import husbandryImage from "@/assets/site/ship-agency-husbandry.jpg";

export const Route = createFileRoute("/ship-agency-husbandry")({
  head: () => ({
    meta: [
      { title: "Ship Agency & Husbandry Services — King Shipping Trading" },
      {
        name: "description",
        content:
          "Ship agency and husbandry services for vessel arrivals, departures, port stays, documentation, maintenance, repairs and cargo operations.",
      },
      { property: "og:title", content: "Ship Agency & Husbandry Services — King Shipping Trading" },
      {
        property: "og:description",
        content:
          "Local vessel representation, port-call coordination, documentation, maintenance and husbandry support from King Shipping Trading.",
      },
      { property: "og:url", content: "https://kingshippingtradings.com/ship-agency-husbandry" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/ship-agency-husbandry" }],
  }),
  component: ShipAgencyHusbandryPage,
});

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const eyebrow = "text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary";

const MAINTENANCE_NEEDS = [
  "Cleaning container ships, military cargo ships, dry-bulk cargo ships, liquid petroleum tankers, product tankers and nitrogen gas tankers is a key component of maintenance.",
  "Vessel repair services are also available, whether repair needs are known or discovered during professional maintenance while in port.",
  "Underwater ship husbandry maintenance services include hull cleaning to remove organism growth and propeller polishing, and repairs like welding needs, repair of fiberglass shaft coating and painting after repairs are made.",
] as const;

function ShipAgencyHusbandryPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img
            src={husbandryImage}
            alt="Ship agency and husbandry team meeting on a vessel deck"
            className="absolute inset-0 h-full w-full object-cover opacity-60"
            width={1920}
            height={687}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/76 to-foreground/28" />
          <div className={`${shell} relative pb-14 pt-16 sm:pb-18 sm:pt-20 md:pb-24 md:pt-28 lg:pt-32`}>
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-background/65">
              Maritime services
            </p>
            <h1 className="mt-5 max-w-5xl break-words font-display text-[2.15rem] uppercase leading-none sm:mt-7 sm:text-5xl md:text-[4.2rem] lg:text-[4.8rem]">
              Ship Agency
            </h1>
            <p className="mt-6 max-w-3xl text-[0.98rem] leading-relaxed text-background/82 sm:mt-8 md:text-lg">
              We act as your local representative to arrange for vessel arrivals and departures; port stays; legal paperwork for intra-port movements in port master and harbor, immigration, customs and port health aspects.
            </p>
          </div>
          <div className="relative border-t border-background/15 bg-foreground">
            <div className={shell}>
              <dl className="grid grid-cols-2 gap-px bg-background/15 lg:grid-cols-4">
                {[
                  ["Vessel support", "Arrivals & departures"],
                  ["Port stays", "Local representation"],
                  ["Documentation", "Port clearance"],
                  ["Operations", "All vessel types"],
                ].map(([label, value]) => (
                  <div key={label} className="min-w-0 bg-foreground/95 px-4 py-5 sm:px-6 sm:py-7">
                    <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-background/55 sm:text-[0.68rem] sm:tracking-[0.2em]">{label}</dt>
                    <dd className="mt-2 break-words font-display text-sm uppercase leading-tight sm:text-xl">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-24`}>
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className={eyebrow}>Assessment procedures</p>
              <h2 className="mt-5 break-words font-display text-[1.7rem] uppercase leading-[1.08] sm:text-4xl md:text-[2.9rem]">
                Assessment procedures
              </h2>
            </div>
            <div className="lg:col-span-7">
              <p className="text-[0.98rem] leading-relaxed text-muted-foreground">
                Whether ships come into port during their journey overseas or are brought in for regular maintenance and services prior to a long departure, there’s a particular ship husbandry service that is worth hearing more about. It’s a testing procedure that tests vessels for cleanliness to ensure they are suitable to be out at sea and in a marine environment in general. This can encompass everything from the condition of the ship to finding leaks that can contaminate the water.
              </p>
            </div>
          </div>
        </section>

        <section className="border-t border-border bg-secondary/40">
          <div className={`${shell} py-12 sm:py-16 md:py-24`}>
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <p className={eyebrow}>Ship maintenance</p>
                <h2 className="mt-5 break-words font-display text-[1.7rem] uppercase leading-[1.08] sm:text-4xl">
                  Ship maintenance
                </h2>
                <p className="mt-6 text-[0.98rem] leading-relaxed text-muted-foreground">
                  Ship maintenance and repairs can range from small tasks to huge undertakings, depending on the kind of attention your ship needs or what you want done. The list of vessel components that require regular cleaning is extensive, but here are the most commonly requested maintenance needs that a ship husbandry staff will work to complete:
                </p>
              </div>
              <ol className="space-y-px bg-border lg:col-span-7">
                {MAINTENANCE_NEEDS.map((item, index) => (
                  <li key={item} className="flex min-w-0 gap-4 bg-background p-5 sm:gap-6 sm:p-7">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-primary text-primary-foreground">
                      <Check className="h-4 w-4" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-primary">{String(index + 1).padStart(2, "0")}</p>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-24`}>
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className={eyebrow}>Various preparations and notifications</p>
              <h2 className="mt-5 break-words font-display text-[1.7rem] uppercase leading-[1.08] sm:text-4xl">
                Various preparations and notifications
              </h2>
              <img
                src={husbandryImage}
                alt="Ship agency personnel coordinating vessel operations"
                className="mt-8 aspect-[4/3] w-full object-cover"
                loading="lazy"
                width={800}
                height={540}
              />
            </div>
            <div className="space-y-5 text-[0.98rem] leading-relaxed text-muted-foreground lg:col-span-7">
              <p>Not only can a ship husbandry service coordinate cargo operations, they will also assist with document preparation—like pre-arrival attendance, berth applications and document submission. And if you need clearance for your vessel’s arrival and departure, they can help secure that with the appropriate authorities so you don’t run into shipping delays. If you are in the market for the most reliable agency for ships husbandry, look no further than <strong className="font-semibold text-foreground">KING SHIPPING TRADING</strong>. Providing all levels of quality ship husbandry services is our specialty, and you can rest assured that your vessel is receiving the attention it needs.</p>
              <p><strong className="font-semibold text-foreground">King Shipping Trading</strong> Team is proud and ready to provide quality shipping and / or shipping agent services to ship owners, charterers and operators in all our ports. Whatever the mode of operation (regular line or tramping), we operate all types of vessels.</p>
              <p>King Shipping Trading are equipped with modern means of communication, the team is constantly trained through courses and workshops to meet all the demands of the day and adapt to all international standards. Feel free to contact us with questions!</p>
            </div>
          </div>
        </section>

        <section className="border-t border-border bg-foreground text-background">
          <div className={`${shell} grid gap-10 py-12 sm:py-16 lg:grid-cols-12 lg:items-center lg:gap-16 lg:py-20`}>
            <div className="lg:col-span-8">
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary">Ship agency and husbandry</p>
              <h2 className="mt-5 max-w-3xl break-words font-display text-[1.7rem] uppercase leading-[1.08] sm:text-4xl">
                Feel free to contact us with questions!
              </h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
              <Link to="/request" className="inline-flex min-h-12 items-center justify-center gap-3 bg-primary px-6 py-4 text-center text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-primary-foreground transition-colors hover:bg-primary/90">
                Request agency service <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <a href="tel:+2349161251826" className="inline-flex min-h-12 items-center justify-center gap-3 border border-background/40 px-6 py-4 text-center text-[0.72rem] font-semibold uppercase tracking-[0.12em] transition-colors hover:bg-background hover:text-foreground">
                <Phone className="h-4 w-4" aria-hidden /> +234 916 125 1826
              </a>
            </div>
          </div>
        </section>
      </main>
      <OilGasEnquiryForm service="Ship Agency & Husbandry" />
      <SiteFooter />
    </div>
  );
}