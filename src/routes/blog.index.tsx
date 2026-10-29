import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { listPublishedPosts } from "@/lib/blog.functions";
import { BLOG_KINDS, BLOG_KIND_LABELS, type BlogKind } from "@/lib/blog";
import { cn } from "@/lib/utils";

const postsQuery = queryOptions({ queryKey: ["blog", "list"], queryFn: () => listPublishedPosts() });

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: "News & Insights — King Shipping Trading" },
      { name: "description", content: "Articles, stories and updates from King Shipping Trading on maritime, logistics, oil & gas and construction." },
      { property: "og:title", content: "News & Insights — King Shipping Trading" },
      { property: "og:description", content: "Articles, stories and updates from the King Shipping Trading team." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://kingshippingtradings.com/blog" }],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(postsQuery),
  component: BlogIndex,
});

const eyebrow = "text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary";

function BlogIndex() {
  const { data: posts } = useSuspenseQuery(postsQuery);
  const [kind, setKind] = useState<BlogKind | "all">("all");
  const shown = kind === "all" ? posts : posts.filter((p) => p.kind === kind);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="border-b border-border">
          <div className="mx-auto max-w-[1400px] px-4 py-14 md:px-6 md:py-20 lg:px-10">
            <p className={eyebrow}>News &amp; insights</p>
            <h1 className="mt-4 max-w-3xl font-display text-4xl uppercase leading-[0.95] tracking-tight md:text-6xl">
              From the King Shipping desk
            </h1>
            <div className="mt-8 flex flex-wrap gap-2">
              {(["all", ...BLOG_KINDS] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKind(k)}
                  className={cn(
                    "border px-4 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.14em] transition-colors",
                    kind === k ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary hover:text-primary",
                  )}
                >
                  {k === "all" ? "All" : k === "story" ? "Stories" : `${BLOG_KIND_LABELS[k]}s`}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1400px] px-4 py-12 md:px-6 lg:px-10">
          {shown.length === 0 ? (
            <p className="py-16 text-center text-muted-foreground">No posts published here yet.</p>
          ) : (
            <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((p) => (
                <li key={p.id}>
                  <Link to="/blog/$slug" params={{ slug: p.slug }} className="group block">
                    <div className="aspect-[4/3] overflow-hidden bg-muted">
                      {p.cover_url ? (
                        <img src={p.cover_url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      ) : (
                        <div className="flex h-full items-center justify-center font-display text-2xl uppercase text-muted-foreground/40">KST</div>
                      )}
                    </div>
                    <p className={cn(eyebrow, "mt-5")}>
                      {BLOG_KIND_LABELS[p.kind as BlogKind] ?? p.kind}
                      {p.published_at && ` · ${new Date(p.published_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`}
                    </p>
                    <h2 className="mt-2 font-display text-xl uppercase leading-tight tracking-tight group-hover:text-primary">{p.title}</h2>
                    {p.excerpt && <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{p.excerpt}</p>}
                    <span className="mt-4 inline-flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-primary">
                      Read more <ArrowRight className="h-4 w-4" aria-hidden />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
