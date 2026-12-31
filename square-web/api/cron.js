// Vercel Cron endpoint. Runs twice daily (09:00 and 17:00 UTC, see
// vercel.json) and publishes one article per run — 2 articles per day.
// Vercel Cron automatically sends `Authorization: Bearer <CRON_SECRET>`
// when CRON_SECRET is set in the project env. Fails closed if unset.

import { articles } from "../lib/articles.js";
import { getCover } from "../lib/covers.js";
import { postArticle } from "../lib/square.js";
import { getDayNumber, getArticleIndexForSlot, inferSlot } from "../lib/schedule.js";

function isDryRun() {
  return (process.env.DRY_RUN || "").trim().toLowerCase() === "true";
}

function timingSafeEqualStr(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export default async function handler(req, res) {
  const cronSecret = (process.env.CRON_SECRET || "").trim();
  const auth = req.headers?.authorization || "";
  if (!cronSecret || !timingSafeEqualStr(auth, `Bearer ${cronSecret}`)) {
    return res.status(401).json({ ok: false, error: "Unauthorized" });
  }

  const slot =
    req.query?.slot === "evening" || req.query?.slot === "morning"
      ? req.query.slot
      : inferSlot();
  const dayNumber = getDayNumber();
  const articleIndex = getArticleIndexForSlot(dayNumber, slot, articles.length);
  const article = articles[articleIndex];

  if (isDryRun()) {
    return res.status(200).json({
      ok: true,
      dryRun: true,
      slot,
      article: { id: article.id, title: article.title },
      message: "DRY_RUN is on — nothing was posted.",
    });
  }

  const apiKey = (process.env.SQUARE_API || "").trim();
  if (!apiKey) {
    return res.status(500).json({
      ok: false,
      slot,
      article: { id: article.id, title: article.title },
      error: "SQUARE_API is not configured",
    });
  }

  const cover = getCover(article.cover);
  if (!cover) {
    return res.status(500).json({
      ok: false,
      slot,
      article: { id: article.id, title: article.title },
      error: `Cover ${article.cover} is missing`,
    });
  }

  try {
    const { result } = await postArticle(apiKey, article, cover.buffer, cover.contentType);
    return res.status(200).json({
      ok: true,
      dryRun: false,
      slot,
      article: { id: article.id, title: article.title },
      post: { id: result.id, link: result.shareLink },
    });
  } catch (err) {
    console.error("cron post failed", err);
    return res.status(500).json({
      ok: false,
      slot,
      article: { id: article.id, title: article.title },
      error: err.message,
    });
  }
}
