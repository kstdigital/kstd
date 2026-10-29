// Browser- and server-safe blog helpers (no DOM, no Node APIs).

export const BLOG_KINDS = ["article", "story", "blog"] as const;
export type BlogKind = (typeof BLOG_KINDS)[number];
export const BLOG_KIND_LABELS: Record<BlogKind, string> = {
  article: "Article",
  story: "Story",
  blog: "Blog",
};

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

const ALLOWED = new Set(["p", "br", "b", "strong", "i", "em", "u", "s", "strike", "h2", "h3", "h4", "ul", "ol", "li", "blockquote", "a", "img", "div", "span", "hr"]);

function escapeAttr(value: string) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Keeps only simple formatting from the editor; every attribute is dropped except safe link/image URLs. */
export function sanitizeBlogHtml(input: string) {
  return input
    .replace(/<(script|style|iframe|object|embed|svg|math|template)[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (full, rawTag: string, attrs: string) => {
      const tag = rawTag.toLowerCase();
      if (!ALLOWED.has(tag)) return "";
      const tagOut = tag === "div" ? "p" : tag === "span" ? "" : tag;
      if (!tagOut) return "";
      if (full.startsWith("</")) return tag === "img" || tag === "br" || tag === "hr" ? "" : `</${tagOut}>`;
      if (tag === "a") {
        const m = attrs.match(/href\s*=\s*("([^"]*)"|'([^']*)')/i);
        const href = (m?.[2] ?? m?.[3] ?? "").trim();
        if (!/^(https?:|mailto:)/i.test(href)) return "<a>";
        return `<a href="${escapeAttr(href)}" target="_blank" rel="noopener noreferrer">`;
      }
      if (tag === "img") {
        const m = attrs.match(/src\s*=\s*("([^"]*)"|'([^']*)')/i);
        const src = (m?.[2] ?? m?.[3] ?? "").trim();
        if (!/^https:\/\//i.test(src)) return "";
        return `<img src="${escapeAttr(src)}" alt="" loading="lazy">`;
      }
      return `<${tagOut}>`;
    });
}

export function plainText(html: string) {
  return html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

export function readingMinutes(html: string) {
  const words = plainText(html).split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
