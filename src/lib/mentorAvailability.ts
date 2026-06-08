export type RecurringSlot = {
  id?: string;
  day_of_week: number;
  day?: string;
  start_time: string;
  end_time: string;
};

export type MentorAvailabilitySettings = {
  buffer_minutes: number;
  session_minutes: number;
  availability: string[];
  slots: RecurringSlot[];
};

export type BookableSlot = {
  label: string;
  start: string;
  end: string;
  date: string;
};

export const DAY_OPTIONS = [
  { value: 0, label: "Sun" },
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
] as const;

export const DEFAULT_MENTOR_AVAILABILITY: MentorAvailabilitySettings = {
  buffer_minutes: 15,
  session_minutes: 60,
  availability: ["Mon", "Wed", "Fri"],
  slots: [
    { day_of_week: 1, start_time: "10:00", end_time: "17:00" },
    { day_of_week: 3, start_time: "10:00", end_time: "17:00" },
    { day_of_week: 5, start_time: "10:00", end_time: "17:00" },
  ],
};

const PREVIEW_KEY = (userId: string) => `btc-mentor-availability-${userId}`;

export function loadPreviewAvailability(userId: string): MentorAvailabilitySettings {
  try {
    const raw = localStorage.getItem(PREVIEW_KEY(userId));
    if (!raw) return { ...DEFAULT_MENTOR_AVAILABILITY, slots: [...DEFAULT_MENTOR_AVAILABILITY.slots] };
    const parsed = JSON.parse(raw) as MentorAvailabilitySettings;
    return {
      buffer_minutes: parsed.buffer_minutes ?? 15,
      session_minutes: parsed.session_minutes ?? 60,
      availability: parsed.availability ?? [],
      slots: parsed.slots ?? [],
    };
  } catch {
    return { ...DEFAULT_MENTOR_AVAILABILITY, slots: [...DEFAULT_MENTOR_AVAILABILITY.slots] };
  }
}

export function savePreviewAvailability(userId: string, data: MentorAvailabilitySettings): void {
  localStorage.setItem(PREVIEW_KEY(userId), JSON.stringify(data));
}

/** Preview-mode bookable slots for a date (mirrors backend logic). */
export function previewSlotsForDate(
  settings: MentorAvailabilitySettings,
  target: Date,
  booked: { date: string; slot: string }[] = [],
): BookableSlot[] {
  const dow = target.getDay();
  const dayTemplates = settings.slots.filter((s) => s.day_of_week === dow);
  if (!dayTemplates.length) return [];

  const parseMins = (t: string) => {
    const m = t.match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return 0;
    return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  };
  const fmt12 = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    const mer = h < 12 ? "AM" : "PM";
    const dh = h % 12 || 12;
    return `${dh}:${m.toString().padStart(2, "0")} ${mer}`;
  };
  const fmt24 = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
  };

  const dateKey = target.toISOString().slice(0, 10);
  const blocked = booked
    .filter((b) => b.date.startsWith(dateKey))
    .map((b) => {
      const start = parseMins(b.slot.includes(":") && !b.slot.includes("M") ? b.slot : "14:00");
      return [start, start + settings.session_minutes + settings.buffer_minutes] as [number, number];
    });

  const out: BookableSlot[] = [];
  const seen = new Set<string>();
  for (const tpl of dayTemplates) {
    const startM = parseMins(tpl.start_time);
    const endM = parseMins(tpl.end_time);
    const step = settings.session_minutes + settings.buffer_minutes;
    for (let cursor = startM; cursor + settings.session_minutes <= endM; cursor += step) {
      const end = cursor + settings.session_minutes;
      const conflict = blocked.some(([bs, be]) => cursor < be && end + settings.buffer_minutes > bs);
      if (conflict) continue;
      const key = fmt24(cursor);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        label: fmt12(cursor),
        start: key,
        end: fmt24(end),
        date: dateKey,
      });
    }
  }
  return out.sort((a, b) => a.start.localeCompare(b.start));
}
