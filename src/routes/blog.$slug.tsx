import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { getPublishedPost } from "@/lib/blog.functions";
import { BLOG_KIND_LABELS, readingMinutes, sanitizeBlogHtml, type BlogKind } from "@/lib/blog";

const postQuery = (slug: string) =>
  queryOptions({ queryKey: ["blog", "post", slug], queryFn: () => getPublishedPost({ data: { slug } }) });

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ context, params }) => {
    const post = await context.queryClient.ensureQueryData(postQuery(params.slug));
    if (!post) throw notFound();
    return post;
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Post unavailable — King Shipping Trading" }, { name: "robots", content: "noindex" }] };
    const desc = loaderData.excerpt ?? `${loaderData.title} — from King Shipping Trading.`;
    const meta = [
      { title: `${loaderData.title} — King Shipping Trading` },
      { name: "description", content: desc },
      { property: "og:title", content: loaderData.title },
      { property: "og:description", content: desc },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ];
    if (loaderData.cover_url?.startsWith("https://")) {
      meta.push({ property: "og:image", content: loaderData.cover_url }, { name: "twitter:image", content: loaderData.cover_url });
    }
    return { meta, links: [{ rel: "canonical", href: `https://kingshippingtradings.com/blog/${params.slug}` }] };
  },
  notFoundComponent: () => (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl uppercase">Post not found</h1>
        <Link to="/blog" className="mt-6 inline-block text-primary underline">Back to all posts</Link>
      </main>
      <SiteFooter />
    </div>
  ),
  component: BlogPost,
});

function BlogPost() {
  const { slug } = Route.useParams();
  const { data: post } = useSuspenseQuery(postQuery(slug));
  if (!post) return null;
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <article className="mx-auto max-w-3xl px-4 py-12 md:px-6 md:py-16">
          <Link to="/blog" className="inline-flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground hover:text-primary">
            <ArrowLeft className="h-4 w-4" aria-hidden /> All posts
          </Link>
          <p className="mt-8 text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-primary">
            {BLOG_KIND_LABELS[post.kind as BlogKind] ?? post.kind}
            {post.published_at && ` · ${new Date(post.published_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}`}
            {` · ${readingMinutes(post.body_html)} min read`}
          </p>
          <h1 className="mt-4 font-display text-3xl uppercase leading-[1] tracking-tight md:text-5xl">{post.title}</h1>
          {post.author_name && <p className="mt-4 text-sm text-muted-foreground">By {post.author_name}</p>}
          {post.cover_url && <img src={post.cover_url} alt="" className="mt-10 aspect-[16/9] w-full object-cover" />}
          <div
            className="blog-prose mt-10"
            dangerouslySetInnerHTML={{ __html: sanitizeBlogHtml(post.body_html) }}
          />
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
