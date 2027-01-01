export type Slot = { key: string; utcHour: number; myt: string };

/** Five slots a day in Malaysia time (UTC+8). */
export const SLOTS: Slot[] = [
  { key: "00:00", utcHour: 0, myt: "08:00" },
  { key: "03:00", utcHour: 3, myt: "11:00" },
  { key: "06:00", utcHour: 6, myt: "14:00" },
  { key: "09:00", utcHour: 9, myt: "17:00" },
  { key: "12:00", utcHour: 12, myt: "20:00" },
];

export type ActiveSlot = Slot & { slotKey: string; isoDate: string };

/**
 * Maps "now" to the most recent slot, tolerating a late cron invocation.
 * Returns null when the current UTC hour is more than two hours past the
 * newest slot of the day, so a stray manual hit cannot invent a slot.
 */
export function currentSlot(now: Date = new Date()): ActiveSlot | null {
  const utcHour = now.getUTCHours();
  let chosen: Slot | null = null;
  for (const slot of SLOTS) {
    if (slot.utcHour <= utcHour) chosen = slot;
  }
  if (!chosen) return null;
  if (utcHour - chosen.utcHour > 2) return null;
  const isoDate = now.toISOString().slice(0, 10);
  return { ...chosen, isoDate, slotKey: `${isoDate}T${chosen.key}` };
}

export function slotLabel(slot: Slot): string {
  return `${slot.myt} MYT / ${slot.key} UTC`;
}

export function formatMyt(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kuala_Lumpur",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date) + " MYT";
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}
