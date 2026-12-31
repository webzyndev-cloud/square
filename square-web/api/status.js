// Public status endpoint. Returns the posting schedule and whether the
// required env vars are configured (booleans only — never secret values).

import { articles } from "../lib/articles.js";
import {
  getTodaySchedule,
  getNextScheduledDate,
  getNextRun,
  getDayNumber,
} from "../lib/schedule.js";

function excerpt(body, max = 160) {
  const flat = body.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

export default async function handler(req, res) {
  const now = new Date();
  const today = getTodaySchedule(now, articles.length);
  const dryRun = (process.env.DRY_RUN || "").trim().toLowerCase() === "true";

  res.setHeader("Cache-Control", "no-store");
  return res.status(200).json({
    ok: true,
    now: now.toISOString(),
    dayNumber: getDayNumber(now),
    dryRun,
    env: {
      squareApiConfigured: Boolean((process.env.SQUARE_API || "").trim()),
      cronSecretConfigured: Boolean((process.env.CRON_SECRET || "").trim()),
      adminPasswordConfigured: Boolean((process.env.ADMIN_PASSWORD || "").trim()),
    },
    nextRun: getNextRun(now),
    today: today.map((s) => {
      const a = articles[s.articleIndex];
      return {
        slot: s.slot,
        timeUtc: s.timeUtc,
        date: s.date,
        article: {
          id: a.id,
          title: a.title,
          topic: a.topic,
          cover: `/api/cover?id=${a.cover}`,
        },
      };
    }),
    articles: articles.map((a, i) => ({
      id: a.id,
      title: a.title,
      topic: a.topic,
      cover: `/api/cover?id=${a.cover}`,
      excerpt: excerpt(a.body),
      nextScheduled: getNextScheduledDate(i, articles.length, now),
    })),
  });
}
