import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Bold, Italic, Underline, Strikethrough, List, ListOrdered, Heading2, Quote, Link2, Eraser, ImagePlus, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = { id?: string; value: string; onChange: (html: string) => void; placeholder?: string };

const TOOLS = [
  { cmd: "bold", icon: Bold, label: "Bold" },
  { cmd: "italic", icon: Italic, label: "Italic" },
  { cmd: "underline", icon: Underline, label: "Underline" },
  { cmd: "strikeThrough", icon: Strikethrough, label: "Strikethrough" },
  { cmd: "formatBlock", arg: "h3", icon: Heading2, label: "Heading" },
  { cmd: "insertUnorderedList", icon: List, label: "Bullet list" },
  { cmd: "insertOrderedList", icon: ListOrdered, label: "Numbered list" },
  { cmd: "formatBlock", arg: "blockquote", icon: Quote, label: "Quote" },
  { cmd: "createLink", icon: Link2, label: "Link" },
  { cmd: "removeFormat", icon: Eraser, label: "Clear formatting" },
] as const;

export function RichTextEditor({ id, value, onChange, placeholder }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const saved = useRef<Range | null>(null);
  const [uploading, setUploading] = useState(false);

  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel?.rangeCount && ref.current?.contains(sel.anchorNode)) saved.current = sel.getRangeAt(0);
  };

  const insertImage = async (file: File) => {
    if (!file.type.startsWith("image/")) { toast.error("Please choose an image file."); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error("Images must be 5 MB or smaller."); return; }
    setUploading(true);
    try {
      const ext = file.name.split(".").pop()?.toLowerCase() || "png";
      const path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("marketing-images").upload(path, file, { contentType: file.type });
      if (error) throw error;
      // Emails are read long after sending, so the link stays valid for 10 years.
      const { data, error: urlError } = await supabase.storage
        .from("marketing-images")
        .createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
      if (urlError || !data) throw urlError ?? new Error("Could not create image link.");
      ref.current?.focus();
      const sel = window.getSelection();
      if (saved.current && sel) { sel.removeAllRanges(); sel.addRange(saved.current); }
      document.execCommand("insertImage", false, data.signedUrl);
      onChange(ref.current?.innerHTML ?? "");
    } catch (e) {
      toast.error(`Image upload failed: ${(e as Error).message}`);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) ref.current.innerHTML = value;
  }, [value]);

  const run = (cmd: string, arg?: string) => {
    ref.current?.focus();
    if (cmd === "createLink") {
      const url = window.prompt("Link address (https://…)");
      if (!url) return;
      document.execCommand("createLink", false, url);
    } else if (cmd === "formatBlock") {
      const current = document.queryCommandValue("formatBlock").toLowerCase();
      document.execCommand("formatBlock", false, current === arg ? "p" : arg);
    } else {
      document.execCommand(cmd, false);
    }
    onChange(ref.current?.innerHTML ?? "");
  };

  return (
    <div className="border border-input bg-background focus-within:ring-2 focus-within:ring-ring">
      <div className="flex flex-wrap gap-1 border-b border-input bg-muted/50 p-1" role="toolbar" aria-label="Formatting">
        {TOOLS.map((t) => (
          <button
            key={t.label}
            type="button"
            title={t.label}
            aria-label={t.label}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => run(t.cmd, "arg" in t ? t.arg : undefined)}
            className="inline-flex h-8 w-8 items-center justify-center text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          >
            <t.icon className="h-4 w-4" />
          </button>
        ))}
        <button
          type="button"
          title="Insert image"
          aria-label="Insert image"
          disabled={uploading}
          onMouseDown={(e) => { e.preventDefault(); saveSelection(); }}
          onClick={() => fileRef.current?.click()}
          className="inline-flex h-8 w-8 items-center justify-center text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:opacity-50"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && insertImage(e.target.files[0])} />
      </div>
      <div
        id={id}
        ref={ref}
        contentEditable
        role="textbox"
        aria-multiline="true"
        data-placeholder={placeholder}
        suppressContentEditableWarning
        onInput={(e) => onChange((e.target as HTMLDivElement).innerHTML)}
        onKeyUp={saveSelection}
        onMouseUp={saveSelection}
        className={cn(
          "min-h-[220px] px-3 py-2 text-sm outline-none [&_a]:text-primary [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-accent [&_blockquote]:pl-3 [&_img]:my-2 [&_img]:max-w-full [&_h3]:text-base [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6",
          "empty:before:pointer-events-none empty:before:text-muted-foreground empty:before:content-[attr(data-placeholder)]",
        )}
      />
    </div>
  );
}

/** Visible text length of editor HTML, used for the minimum-length check. */
export function richTextLength(html: string) {
  if (/<img\s/i.test(html)) return 10;
  return html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim().length;
}
