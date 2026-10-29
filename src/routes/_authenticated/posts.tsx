import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ExternalLink, ImagePlus, Loader2, Pencil, Trash2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useRoles, useSession } from "@/hooks/use-session";
import { DashboardTabs, EmptyState, Panel, StatCard, StatusBadge } from "@/components/dashboard/ui";
import { RichTextEditor, richTextLength } from "@/components/dashboard/rich-text-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BLOG_KINDS, BLOG_KIND_LABELS, sanitizeBlogHtml, slugify, type BlogKind } from "@/lib/blog";

export const Route = createFileRoute("/_authenticated/posts")({
  head: () => ({ meta: [{ title: "Blog — KST Workspace" }, { name: "robots", content: "noindex" }] }),
  component: PostsPage,
});

type Draft = {
  id: string | null;
  title: string;
  slug: string;
  slugTouched: boolean;
  kind: BlogKind;
  excerpt: string;
  cover_url: string;
  body_html: string;
  status: "draft" | "published";
  published_at: string | null;
};

const EMPTY: Draft = {
  id: null, title: "", slug: "", slugTouched: false, kind: "article", excerpt: "",
  cover_url: "", body_html: "", status: "draft", published_at: null,
};

function PostsPage() {
  const queryClient = useQueryClient();
  const { user } = useSession();
  const { roles } = useRoles(user?.id);
  const isEditor = roles.includes("super_admin") || roles.includes("content_manager");
  const [tab, setTab] = useState<"list" | "write">("list");
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [uploading, setUploading] = useState(false);

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["blog-admin"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("id, title, slug, kind, excerpt, cover_url, body_html, status, published_at, author_id, author_name, updated_at")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: myName } = useQuery({
    queryKey: ["my-profile-name", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("full_name").eq("id", user!.id).maybeSingle();
      return data?.full_name || user?.email?.split("@")[0] || "KST team";
    },
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["blog-admin"] });
    void queryClient.invalidateQueries({ queryKey: ["blog"] });
  };

  const save = useMutation({
    mutationFn: async (status: "draft" | "published") => {
      const title = draft.title.trim();
      const slug = slugify(draft.slug || title);
      if (title.length < 3) throw new Error("Give the post a title (at least 3 characters).");
      if (!slug) throw new Error("The web address needs at least one letter or number.");
      if (richTextLength(draft.body_html) < 20) throw new Error("Write a little more before saving (at least 20 characters).");
      const row = {
        title,
        slug,
        kind: draft.kind,
        excerpt: draft.excerpt.trim() || null,
        cover_url: draft.cover_url || null,
        body_html: sanitizeBlogHtml(draft.body_html),
        status,
        published_at: status === "published" ? draft.published_at ?? new Date().toISOString() : draft.published_at,
      };
      if (draft.id) {
        const { data, error } = await supabase.from("blog_posts").update(row).eq("id", draft.id).select("id");
        if (error) throw error;
        if (!data?.length) throw new Error("You can only edit your own posts.");
      } else {
        const { error } = await supabase
          .from("blog_posts")
          .insert({ ...row, author_id: user!.id, author_name: myName ?? null });
        if (error) throw error;
      }
      return status;
    },
    onSuccess: (status) => {
      toast.success(status === "published" ? "Published — it's live on the website" : "Draft saved");
      refresh();
      setDraft(EMPTY);
      setTab("list");
    },
    onError: (e: Error & { code?: string }) =>
      toast.error(e.code === "23505" ? "Another post already uses that web address. Change it and try again." : e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase.from("blog_posts").delete().eq("id", id).select("id");
      if (error) throw error;
      if (!data?.length) throw new Error("You can only delete your own posts.");
    },
    onSuccess: () => { toast.success("Post deleted"); refresh(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const unpublish = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase.from("blog_posts").update({ status: "draft" }).eq("id", id).select("id");
      if (error) throw error;
      if (!data?.length) throw new Error("You can only change your own posts.");
    },
    onSuccess: () => { toast.success("Moved back to drafts"); refresh(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const uploadCover = async (file: File): Promise<void> => {
    if (!file.type.startsWith("image/")) { toast.error("Please choose an image file."); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error("Images must be 5 MB or smaller."); return; }
    setUploading(true);
    try {
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `blog/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("marketing-images").upload(path, file, { contentType: file.type });
      if (error) throw error;
      const { data, error: urlError } = await supabase.storage
        .from("marketing-images")
        .createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
      if (urlError || !data) throw urlError ?? new Error("Could not create image link.");
      setDraft((d) => ({ ...d, cover_url: data.signedUrl }));
    } catch (e) {
      toast.error(`Cover upload failed: ${(e as Error).message}`);
    } finally {
      setUploading(false);
    }
  };

  const canManage = (p: { author_id: string | null }) => isEditor || p.author_id === user?.id;
  const published = posts.filter((p) => p.status === "published").length;

  const edit = (p: (typeof posts)[number]) => {
    setDraft({
      id: p.id, title: p.title, slug: p.slug, slugTouched: true, kind: p.kind as BlogKind,
      excerpt: p.excerpt ?? "", cover_url: p.cover_url ?? "", body_html: p.body_html,
      status: p.status as Draft["status"], published_at: p.published_at,
    });
    setTab("write");
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-display text-2xl sm:text-3xl">BLOG</h1>
        <p className="text-sm text-muted-foreground">
          Write articles, stories and blog posts for the website's News &amp; Insights page.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="All posts" value={String(posts.length)} />
        <StatCard label="Published" value={String(published)} />
        <StatCard label="Drafts" value={String(posts.length - published)} />
      </div>

      <DashboardTabs
        value={tab}
        onChange={(t) => { if (t === "write" && tab === "list") setDraft(EMPTY); setTab(t); }}
        tabs={[
          { id: "list" as const, label: "All posts", hint: "Drafts & published" },
          { id: "write" as const, label: draft.id ? "Edit post" : "Write a post", hint: "Full editor" },
        ]}
      />

      {tab === "list" ? (
        <Panel title="Posts" description="Staff can edit and delete their own posts. Super Admin and Content Manager can manage all of them.">
          {isLoading ? (
            <EmptyState message="Loading posts…" />
          ) : posts.length === 0 ? (
            <EmptyState message="No posts yet. Use the Write a post tab to create the first one." />
          ) : (
            <ul className="divide-y divide-border">
              {posts.map((p) => (
                <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="h-14 w-20 shrink-0 overflow-hidden rounded bg-muted">
                      {p.cover_url && <img src={p.cover_url} alt="" className="h-full w-full object-cover" />}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-bold">{p.title}</p>
                      <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <StatusBadge value={p.status} />
                        {BLOG_KIND_LABELS[p.kind as BlogKind]} · {p.author_name ?? "—"} ·{" "}
                        {new Date(p.updated_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {p.status === "published" && (
                      <Button asChild size="icon" variant="ghost" className="h-8 w-8" title="View on website">
                        <Link to="/blog/$slug" params={{ slug: p.slug }} target="_blank" aria-label="View on website">
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                      </Button>
                    )}
                    {canManage(p) && (
                      <>
                        {p.status === "published" && (
                          <Button size="sm" variant="ghost" className="hidden sm:inline-flex" disabled={unpublish.isPending} onClick={() => unpublish.mutate(p.id)}>
                            Unpublish
                          </Button>
                        )}
                        <Button size="icon" variant="ghost" className="h-8 w-8" title="Edit" aria-label={`Edit ${p.title}`} onClick={() => edit(p)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          title="Delete"
                          aria-label={`Delete ${p.title}`}
                          className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          disabled={remove.isPending}
                          onClick={() => window.confirm(`Delete "${p.title}"? This can't be undone.`) && remove.mutate(p.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      ) : (
        <Panel title={draft.id ? "Edit post" : "Write a post"} description="Save as a draft to keep working on it, or publish to put it on the website.">
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="post-title">Title</Label>
                <Input
                  id="post-title"
                  value={draft.title}
                  maxLength={200}
                  placeholder="e.g. What to expect at Lagos ports this quarter"
                  className="text-base font-semibold"
                  onChange={(e) => {
                    const title = e.target.value;
                    setDraft((d) => ({ ...d, title, slug: d.slugTouched ? d.slug : slugify(title) }));
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="post-body">Content</Label>
                <RichTextEditor
                  id="post-body"
                  value={draft.body_html}
                  onChange={(body_html) => setDraft((d) => ({ ...d, body_html }))}
                  placeholder="Start writing… use the toolbar for headings, lists, links and images."
                />
              </div>
            </div>

            <aside className="space-y-4">
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Select value={draft.kind} onValueChange={(kind) => setDraft((d) => ({ ...d, kind: kind as BlogKind }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {BLOG_KINDS.map((k) => <SelectItem key={k} value={k}>{BLOG_KIND_LABELS[k]}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Cover image</Label>
                {draft.cover_url ? (
                  <div className="relative">
                    <img src={draft.cover_url} alt="" className="aspect-[16/9] w-full rounded object-cover" />
                    <Button type="button" size="icon" variant="secondary" className="absolute right-2 top-2 h-7 w-7" aria-label="Remove cover" onClick={() => setDraft((d) => ({ ...d, cover_url: "" }))}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <label className="flex aspect-[16/9] cursor-pointer flex-col items-center justify-center gap-2 rounded border border-dashed border-input text-sm text-muted-foreground hover:border-primary hover:text-primary">
                    {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
                    {uploading ? "Uploading…" : "Upload a cover (max 5 MB)"}
                    <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={(e) => e.target.files?.[0] && uploadCover(e.target.files[0])} />
                  </label>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="post-excerpt">Short summary</Label>
                <Textarea
                  id="post-excerpt"
                  rows={3}
                  maxLength={400}
                  value={draft.excerpt}
                  placeholder="One or two sentences shown on the blog list and in search results."
                  onChange={(e) => setDraft((d) => ({ ...d, excerpt: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="post-slug">Web address</Label>
                <div className="flex items-center rounded-md border border-input bg-muted/40 pl-2 text-xs text-muted-foreground">
                  /blog/
                  <input
                    id="post-slug"
                    value={draft.slug}
                    className="h-9 min-w-0 flex-1 bg-transparent px-1 text-sm text-foreground outline-none"
                    onChange={(e) => setDraft((d) => ({ ...d, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"), slugTouched: true }))}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2 border-t border-border pt-4">
                <Button disabled={save.isPending || uploading} onClick={() => save.mutate("published")}>
                  {draft.status === "published" ? "Update published post" : "Publish"}
                </Button>
                <Button variant="outline" disabled={save.isPending || uploading} onClick={() => save.mutate("draft")}>
                  {draft.status === "published" ? "Unpublish & save as draft" : "Save draft"}
                </Button>
                {draft.id && (
                  <Button variant="ghost" onClick={() => { setDraft(EMPTY); setTab("list"); }}>Cancel</Button>
                )}
              </div>
            </aside>
          </div>
        </Panel>
      )}
    </div>
  );
}
