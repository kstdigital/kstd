import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Panel } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type ScheduleValue = { enabled: boolean; hour_utc: number };

const DEFAULTS: ScheduleValue = { enabled: true, hour_utc: 8 };

function lagosLabel(hourUtc: number) {
  const lagos = (hourUtc + 1) % 24;
  return `${String(lagos).padStart(2, "0")}:00 Lagos`;
}

/** Whole-company schedule for the daily overdue-reminder run. */
export function ReminderSchedule({ canEdit }: { canEdit: boolean }) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<ScheduleValue>(DEFAULTS);

  const { data } = useQuery({
    queryKey: ["overdue-reminder-schedule"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("app_settings")
        .select("value")
        .eq("key", "overdue_reminders")
        .maybeSingle();
      if (error) throw error;
      const value = (data?.value ?? {}) as Partial<ScheduleValue>;
      return {
        enabled: value.enabled ?? DEFAULTS.enabled,
        hour_utc: Number(value.hour_utc ?? DEFAULTS.hour_utc),
      } satisfies ScheduleValue;
    },
  });

  useEffect(() => {
    if (data) setDraft(data);
  }, [data]);

  const save = useMutation({
    mutationFn: async (value: ScheduleValue) => {
      const { error } = await supabase
        .from("app_settings")
        .upsert({ key: "overdue_reminders", value }, { onConflict: "key" });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Reminder schedule saved");
      void queryClient.invalidateQueries({ queryKey: ["overdue-reminder-schedule"] });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <Panel
      title="Daily reminder schedule"
      description="Choose whether overdue-invoice reminders go out automatically, and what time of day the run happens."
      action={
        canEdit ? (
          <Button size="sm" disabled={save.isPending} onClick={() => save.mutate(draft)}>
            {save.isPending ? "Saving…" : "Save schedule"}
          </Button>
        ) : undefined
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex items-start gap-3">
          <Checkbox
            checked={draft.enabled}
            disabled={!canEdit}
            onCheckedChange={(checked) => setDraft({ ...draft, enabled: checked === true })}
          />
          <span className="text-sm">
            Send overdue reminders automatically every day
            <span className="block text-xs text-muted-foreground">
              Each client still keeps their own on/off switch and days-between setting.
            </span>
          </span>
        </label>
        <div className="space-y-1.5">
          <Label>Time of day</Label>
          <Select
            value={String(draft.hour_utc)}
            onValueChange={(hour) => setDraft({ ...draft, hour_utc: Number(hour) })}
            disabled={!canEdit}
          >
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 24 }, (_, hour) => (
                <SelectItem key={hour} value={String(hour)}>
                  {lagosLabel(hour)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      {!canEdit && (
        <p className="mt-3 text-xs text-muted-foreground">
          Only Finance and Super Admin can change the schedule.
        </p>
      )}
    </Panel>
  );
}
