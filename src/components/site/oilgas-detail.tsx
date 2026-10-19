import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Button } from "@/components/ui/button";
import { OilGasEnquiryForm } from "@/components/site/oilgas-enquiry-form";

const shell = "mx-auto w-full max-w-[1400px] px-4 sm:px-5 md:px-6 lg:px-10";
const heading = "break-words font-display text-2xl uppercase leading-tight sm:text-3xl md:text-4xl";
const body = "text-base leading-relaxed text-muted-foreground";

export type DetailProps = {
  title: string;
  image: string;
  intro: [ReactNode, ...ReactNode[]];
  what: { heading?: string; lead: ReactNode; items: readonly ReactNode[]; after?: ReactNode };
  why: { heading: string; lead: ReactNode; items: readonly (readonly [string, ReactNode])[] };
  lists: readonly { heading: string; items: readonly ReactNode[] }[];
  trust: { heading: string; items: readonly string[] };
  closing: readonly ReactNode[];
  groups?: { heading: string; items: readonly { heading: string; items: readonly string[] }[] };
};

export function OilGasDetailPage({ title, image, intro, what, why, lists, trust, closing, groups }: DetailProps) {
  const [first, ...rest] = intro;
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <SiteHeader />
      <main>
        <section className="relative overflow-hidden bg-foreground text-background">
          <img src={image} alt={`${title} service`} className="absolute inset-0 h-full w-full object-cover" width={1920} height={687} fetchPriority="high" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/70 to-foreground/25" />
          <div className={`${shell} relative py-16 sm:py-20 md:py-28`}>
            <Button asChild variant="link" className="h-auto p-0 text-background/70"><Link to="/oil-gas">Oil &amp; gas services</Link></Button>
            <h1 className="mt-5 max-w-5xl break-words font-display text-4xl uppercase leading-tight sm:text-5xl md:text-6xl">{title}</h1>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <p className={`max-w-4xl ${body}`}>{first}</p>
          <img src={image} alt={`Original ${title} service photograph`} className="mt-10 h-auto w-full" width={1920} height={687} loading="lazy" />
          {rest.map((p, i) => <p key={i} className={`mt-10 max-w-4xl ${body}`}>{p}</p>)}
        </section>

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} grid gap-8 py-12 sm:py-16 md:py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}>
            <div>
              {what.heading ? <h2 className={heading}>{what.heading}</h2> : null}
              <p className={`${what.heading ? "mt-6 " : ""}${body}`}>{what.lead}</p>
            </div>
            <div>
              <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">{what.items.map((item, i) => <li key={i} className="border-b border-border pb-4 font-semibold">{item}</li>)}</ul>
              {what.after ? <p className={`mt-8 ${body}`}>{what.after}</p> : null}
            </div>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          <h2 className={`${heading} max-w-4xl`}>{why.heading}</h2>
          <p className={`mt-6 max-w-4xl ${body}`}>{why.lead}</p>
          <ul className="mt-10">
            {why.items.map(([label, text], index) => (
              <li key={label} className="grid gap-3 border-t border-border py-7 sm:gap-6 md:grid-cols-[auto_1fr_2fr] md:gap-10">
                <span className="font-display text-sm text-primary" aria-hidden>{String(index + 1).padStart(2, "0")}</span>
                <h3 className="break-words font-display text-lg uppercase leading-tight sm:text-xl">{label}</h3>
                <p className={body}>{text}</p>
              </li>
            ))}
          </ul>
        </section>

        {groups ? (
          <section className={`${shell} pb-12 sm:pb-16 md:pb-20`}>
            <h2 className={heading}>{groups.heading}</h2>
            <div className="mt-10 grid gap-10 sm:grid-cols-2">
              {groups.items.map((g) => (
                <div key={g.heading} className="border-t border-border pt-6">
                  <h3 className="font-display text-lg uppercase leading-tight">{g.heading}</h3>
                  <ul className={`mt-4 space-y-2 ${body}`}>{g.items.map((i) => <li key={i}>{i}</li>)}</ul>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <section className="border-y border-border bg-secondary/40">
          <div className={`${shell} grid gap-12 py-12 sm:py-16 md:py-20 lg:grid-cols-2 lg:gap-16`}>
            {lists.map((list) => (
              <div key={list.heading}>
                <h2 className={heading}>{list.heading}</h2>
                <ul className="mt-8 space-y-4">{list.items.map((item, i) => <li key={i} className="border-b border-border pb-4">{item}</li>)}</ul>
              </div>
            ))}
            <div>
              <h2 className={heading}>{trust.heading}</h2>
              <ul className="mt-8 space-y-4">{trust.items.map((item) => <li key={item} className="flex gap-3 border-b border-border pb-4"><span className="text-primary" aria-hidden>✔</span><span>{item}</span></li>)}</ul>
            </div>
          </div>
        </section>

        <section className={`${shell} py-12 sm:py-16 md:py-20`}>
          {closing.map((p, i) => <p key={i} className={`${i ? "mt-5 " : ""}max-w-4xl ${body}`}>{p}</p>)}
          <Button asChild variant="link" className="mt-7 h-auto px-0"><Link to="/request">Request a service <ArrowRight aria-hidden /></Link></Button>
        </section>
        <OilGasEnquiryForm service={title} />
      </main>
      <SiteFooter />
    </div>
  );
}
