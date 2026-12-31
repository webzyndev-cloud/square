// Deterministic, stateless posting schedule.
//
// Vercel serverless functions have no persistent disk, so instead of storing
// "what was posted" in a database, the schedule is derived from the UTC date:
// every day posts 2 articles (morning + evening), cycling through all articles.
// With 10 articles the full set repeats every 5 days. If a cron run is missed,
// those articles simply come around again in the next cycle — no state needed.

export const SLOT_MORNING = "morning";
export const SLOT_EVENING = "evening";
export const SLOTS = [SLOT_MORNING, SLOT_EVENING];

// Cron times in UTC (see vercel.json).
export const SLOT_TIMES_UTC = {
  [SLOT_MORNING]: "09:00",
  [SLOT_EVENING]: "17:00",
};

const MS_PER_DAY = 24 * 60 * 60 * 1000;

// Number of whole UTC days since the Unix epoch.
export function getDayNumber(date = new Date()) {
  return Math.floor(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / MS_PER_DAY,
  );
}

export function formatUtcDate(date) {
  return date.toISOString().slice(0, 10);
}

// Which article index (0-based) a slot posts on a given day number.
export function getArticleIndexForSlot(dayNumber, slot, total) {
  const base = dayNumber * 2 + (slot === SLOT_EVENING ? 1 : 0);
  return ((base % total) + total) % total;
}

// Today's two scheduled posts.
export function getTodaySchedule(date = new Date(), total) {
  const dayNumber = getDayNumber(date);
  return SLOTS.map((slot) => ({
    slot,
    timeUtc: SLOT_TIMES_UTC[slot],
    date: formatUtcDate(date),
    articleIndex: getArticleIndexForSlot(dayNumber, slot, total),
  }));
}

// Next date (today or later) on which a given article index is scheduled.
export function getNextScheduledDate(articleIndex, total, fromDate = new Date()) {
  const startDay = getDayNumber(fromDate);
  // Search far enough to cover a full cycle even if the article count changes.
  const maxSearchDays = Math.max(total, 10);
  for (let offset = 0; offset <= maxSearchDays; offset++) {
    const dayNumber = startDay + offset;
    for (const slot of SLOTS) {
      if (getArticleIndexForSlot(dayNumber, slot, total) === articleIndex) {
        const date = new Date(Date.UTC(
          fromDate.getUTCFullYear(),
          fromDate.getUTCMonth(),
          fromDate.getUTCDate() + offset,
        ));
        return { date: formatUtcDate(date), slot, timeUtc: SLOT_TIMES_UTC[slot] };
      }
    }
  }
  return null;
}

// Next cron run after `now`.
export function getNextRun(now = new Date()) {
  const candidates = [];
  for (let dayOffset = 0; dayOffset < 2; dayOffset++) {
    for (const slot of SLOTS) {
      const [hour, minute] = SLOT_TIMES_UTC[slot].split(":").map(Number);
      const at = new Date(Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate() + dayOffset,
        hour,
        minute,
      ));
      if (at > now) candidates.push({ slot, at: at.toISOString() });
    }
  }
  candidates.sort((a, b) => new Date(a.at) - new Date(b.at));
  return candidates[0] || null;
}

// Fallback slot inference when the cron path has no ?slot= query.
export function inferSlot(date = new Date()) {
  return date.getUTCHours() >= 12 ? SLOT_EVENING : SLOT_MORNING;
}
