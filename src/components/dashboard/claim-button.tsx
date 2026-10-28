import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export function useCurrentUserId() {
  return useQuery({
    queryKey: ["current-user-id"],
    queryFn: async () => (await supabase.auth.getUser()).data.user?.id ?? null,
    staleTime: Infinity,
  }).data;
}

/** Claim / release control. Staff only see unclaimed items and their own (enforced by the database). */
export function ClaimButton({
  table,
  id,
  assignedTo,
  invalidate,
}: {
  table: "service_requests" | "shipments";
  id: string;
  assignedTo: string | null;
  invalidate: string[];
}) {
  const me = useCurrentUserId();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (next: string | null) => {
      const { error } = await supabase.from(table).update({ assigned_to: next }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_d, next) => {
      toast.success(next ? "Claimed — it's now yours" : "Released for others to claim");
      for (const key of invalidate) void queryClient.invalidateQueries({ queryKey: [key] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!me) return null;
  if (assignedTo && assignedTo !== me)
    return <span className="text-xs text-muted-foreground">Claimed by a colleague</span>;
  if (assignedTo === me)
    return (
      <div className="flex flex-col items-start gap-1">
        <span className="text-xs font-bold text-primary">Mine</span>
        <Button size="sm" variant="ghost" disabled={mutation.isPending} onClick={() => mutation.mutate(null)}>
          Release
        </Button>
      </div>
    );
  return (
    <Button size="sm" disabled={mutation.isPending} onClick={() => mutation.mutate(me)}>
      Claim
    </Button>
  );
}
