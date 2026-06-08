import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarBlank, Plus, Trash } from "@phosphor-icons/react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { mentorsApi } from "@/api/domains";
import { featureFlags } from "@/api/client";
import { hasAuthToken, isDemoMode } from "@/lib/demoMode";
import {
  DAY_OPTIONS,
  DEFAULT_MENTOR_AVAILABILITY,
  loadPreviewAvailability,
  savePreviewAvailability,
  type MentorAvailabilitySettings,
  type RecurringSlot,
} from "@/lib/mentorAvailability";

type SlotDraft = RecurringSlot & { key: string };

function toDrafts(slots: RecurringSlot[]): SlotDraft[] {
  return slots.map((s, i) => ({ ...s, key: s.id ?? `draft-${i}` }));
}

export function MentorAvailabilityEditor() {
  const { user, isApiSession } = useAuth();
  const useApi = featureFlags.USE_API_MENTORSHIP && hasAuthToken() && !isDemoMode && isApiSession;

  const [bufferMinutes, setBufferMinutes] = useState(15);
  const [sessionMinutes, setSessionMinutes] = useState(60);
  const [slotDrafts, setSlotDrafts] = useState<SlotDraft[]>(toDrafts(DEFAULT_MENTOR_AVAILABILITY.slots));
  const [loading, setLoading] = useState(useApi);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (useApi) {
        setLoading(true);
        try {
          const data = (await mentorsApi.getMyAvailability()) as MentorAvailabilitySettings;
          if (!cancelled) {
            setBufferMinutes(data.buffer_minutes ?? 15);
            setSessionMinutes(data.session_minutes ?? 60);
            setSlotDrafts(toDrafts(data.slots ?? []));
          }
        } catch (e) {
          if (!cancelled) toast.error(e instanceof Error ? e.message : "Could not load availability");
        } finally {
          if (!cancelled) setLoading(false);
        }
        return;
      }
      const preview = loadPreviewAvailability(user.id);
      if (!cancelled) {
        setBufferMinutes(preview.buffer_minutes);
        setSessionMinutes(preview.session_minutes);
        setSlotDrafts(toDrafts(preview.slots));
        setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [useApi, user.id]);

  const addSlot = () => {
    setSlotDrafts((rows) => [
      ...rows,
      { key: `new-${Date.now()}`, day_of_week: 1, start_time: "10:00", end_time: "12:00" },
    ]);
  };

  const updateSlot = (key: string, patch: Partial<SlotDraft>) => {
    setSlotDrafts((rows) => rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  };

  const removeSlot = (key: string) => {
    setSlotDrafts((rows) => rows.filter((r) => r.key !== key));
  };

  const save = async () => {
    const slots = slotDrafts.map(({ day_of_week, start_time, end_time }) => ({
      day_of_week,
      start_time,
      end_time,
    }));
    for (const s of slots) {
      if (s.start_time >= s.end_time) {
        toast.error("Each window must end after it starts");
        return;
      }
    }
    setSaving(true);
    try {
      if (useApi) {
        const saved = (await mentorsApi.saveMyAvailability({
          buffer_minutes: bufferMinutes,
          session_minutes: sessionMinutes,
          slots,
        })) as MentorAvailabilitySettings;
        setSlotDrafts(toDrafts(saved.slots ?? []));
        toast.success("Availability saved — bookers will see your open slots");
      } else {
        const days = [...new Set(slots.map((s) => DAY_OPTIONS.find((d) => d.value === s.day_of_week)?.label).filter(Boolean))] as string[];
        savePreviewAvailability(user.id, {
          buffer_minutes: bufferMinutes,
          session_minutes: sessionMinutes,
          availability: days,
          slots,
        });
        toast.success("Preview availability saved locally");
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Card className="p-6 text-sm text-muted-foreground">Loading your calendar settings…</Card>
    );
  }

  return (
    <Card className="p-6 space-y-5">
      <div>
        <h3 className="font-semibold flex items-center gap-2">
          <CalendarBlank className="h-4 w-4 text-primary" />
          Weekly availability
        </h3>
        <p className="text-sm text-muted-foreground mt-1">
          Set recurring windows. Bookers only see open slots — with a buffer between sessions so you are not back-to-back.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="session-min">Session length (minutes)</Label>
          <Input
            id="session-min"
            type="number"
            min={15}
            max={180}
            value={sessionMinutes}
            onChange={(e) => setSessionMinutes(Number(e.target.value))}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="buffer-min">Buffer between sessions (minutes)</Label>
          <Input
            id="buffer-min"
            type="number"
            min={0}
            max={120}
            value={bufferMinutes}
            onChange={(e) => setBufferMinutes(Number(e.target.value))}
            className="mt-1"
          />
        </div>
      </div>

      <div className="space-y-3">
        {slotDrafts.length === 0 && (
          <p className="text-sm text-muted-foreground rounded-lg border border-dashed p-4 text-center">
            No availability yet. Add your first weekly window.
          </p>
        )}
        {slotDrafts.map((row) => (
          <div key={row.key} className="grid grid-cols-[1fr,1fr,1fr,auto] gap-2 items-end">
            <div>
              <Label className="text-xs">Day</Label>
              <Select
                value={String(row.day_of_week)}
                onValueChange={(v) => updateSlot(row.key, { day_of_week: Number(v) })}
              >
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DAY_OPTIONS.map((d) => (
                    <SelectItem key={d.value} value={String(d.value)}>{d.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">From (24h)</Label>
              <Input
                className="mt-1"
                placeholder="10:00"
                value={row.start_time}
                onChange={(e) => updateSlot(row.key, { start_time: e.target.value })}
              />
            </div>
            <div>
              <Label className="text-xs">To (24h)</Label>
              <Input
                className="mt-1"
                placeholder="17:00"
                value={row.end_time}
                onChange={(e) => updateSlot(row.key, { end_time: e.target.value })}
              />
            </div>
            <Button type="button" variant="ghost" size="icon" onClick={() => removeSlot(row.key)} aria-label="Remove window">
              <Trash className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={addSlot}>
          <Plus className="h-4 w-4 mr-1" /> Add window
        </Button>
        <Button type="button" className="bg-gradient-purple shadow-button" disabled={saving} onClick={() => void save()}>
          {saving ? "Saving…" : "Save availability"}
        </Button>
      </div>
    </Card>
  );
}
