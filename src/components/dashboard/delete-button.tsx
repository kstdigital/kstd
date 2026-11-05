import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useRoles, useSession, type AppRole } from "@/hooks/use-session";
import { Button } from "@/components/ui/button";

type DeletableTable = "shipments" | "service_requests" | "onboarding_projects" | "customers";

/**
 * Trash-can button with a confirm prompt. Hidden for people the database would refuse,
 * so staff never see a delete control that can't work.
 */
export function DeleteButton({
  table,
  id,
  label,
  invalidate,
  allowedRoles = [],
  onDeleted,
}: {
  table: DeletableTable;
  id: string;
  label: string;
  invalidate: string[];
  allowedRoles?: AppRole[];
  onDeleted?: () => void;
}) {
  const { user } = useSession();
  const { roles } = useRoles(user?.id);
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.from(table).delete().eq("id", id).select("id");
      if (error) throw error;
      if (!data?.length) throw new Error("You don't have permission to delete this.");
    },
    onSuccess: () => {
      toast.success(`${label} deleted`);
      for (const key of invalidate) void queryClient.invalidateQueries({ queryKey: [key] });
      onDeleted?.();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const allowed = roles.includes("super_admin") || allowedRoles.some((r) => roles.includes(r));
  if (!allowed) return null;

  return (
    <Button
      type="button"
      size="icon"
      variant="ghost"
      aria-label={`Delete ${label}`}
      title={`Delete ${label}`}
      disabled={mutation.isPending}
      className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
      onClick={() => {
        if (window.confirm(`Delete ${label}? This can't be undone.`)) mutation.mutate();
      }}
    >
      <Trash2 className="h-4 w-4" />
    </Button>
  );
}
