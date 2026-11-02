import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { listBrochureActivity } from "@/lib/brochure-activity.functions";
import { brochureConversion } from "@/lib/brochure-activity";
import { Button } from "@/components/ui/button";
import { EmptyState, Panel, StatCard } from "./ui";

export function BrochureActivity() {
  const [page, setPage] = useState(0);
  const load = useServerFn(listBrochureActivity);
  const { data, isPending, error, refetch, isFetching } = useQuery({
    queryKey: ["brochure-activity", page],
    queryFn: () => load({ data: { page } }),
    refetchInterval: 30000,
  });
  return <div className="space-y-5">
    {data && <div className="grid gap-3 sm:grid-cols-3">
      <StatCard label="Pop-up views" value={String(data.views)} />
      <StatCard label="Brochure downloads" value={String(data.downloads)} />
      <StatCard label="Download rate" value={`${brochureConversion(data.views, data.downloads)}%`} />
    </div>}
    <Panel title="Brochure downloads" action={<Button variant="ghost" size="icon" aria-label="Refresh brochure activity" disabled={isFetching} onClick={() => void refetch()}><RefreshCw /></Button>}>
      <p className="mb-4 text-xs text-muted-foreground">Anonymous activity since tracking began. Downloads count when the PDF is ready and the browser download starts, not when a file is saved.</p>
      {isPending ? <EmptyState message="Loading brochure activity…" /> : error ? <p role="alert" className="text-sm text-destructive">Brochure activity could not be loaded. Please refresh.</p> : !data?.records.length ? <EmptyState message="No brochure downloads yet." /> : <>
        <div className="overflow-x-auto"><table className="w-full min-w-[520px] text-sm">
          <thead><tr className="border-b border-border text-left text-xs uppercase text-muted-foreground"><th className="pb-3 pr-4">Visitor reference</th><th className="pb-3 pr-4">Page</th><th className="pb-3 pr-4">Pop-up viewed</th><th className="pb-3">Download started</th></tr></thead>
          <tbody>{data.records.map((record) => <tr key={record.id} className="border-b border-border/60 align-top">
            <td className="py-3 pr-4 font-mono">{record.id.slice(0, 8)}</td>
            <td className="max-w-64 break-words py-3 pr-4">{record.source_page}</td>
            <td className="py-3 pr-4">{new Date(record.viewed_at).toLocaleString()}</td>
            <td className="py-3">{record.downloaded_at ? new Date(record.downloaded_at).toLocaleString() : "—"}</td>
          </tr>)}</tbody>
        </table></div>
      </>}
      {data && data.downloads > 25 && <div className="mt-4 flex items-center justify-end gap-3">
        <Button size="icon" variant="outline" aria-label="Previous downloads" disabled={page === 0} onClick={() => setPage(page - 1)}><ChevronLeft /></Button>
        <span className="text-xs text-muted-foreground">Page {page + 1} of {Math.ceil(data.downloads / 25)}</span>
        <Button size="icon" variant="outline" aria-label="Next downloads" disabled={(page + 1) * 25 >= data.downloads} onClick={() => setPage(page + 1)}><ChevronRight /></Button>
      </div>}
    </Panel>
  </div>;
}