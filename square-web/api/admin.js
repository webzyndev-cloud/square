// Admin endpoint. POST { password, action: "post", articleId } publishes a
// single article immediately (still respects DRY_RUN). The password is
// checked against ADMIN_PASSWORD on every request — no sessions.

import { getArticleById } from "../lib/articles.js";
import { getCover } from "../lib/covers.js";
import { postArticle } from "../lib/square.js";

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
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const adminPassword = (process.env.ADMIN_PASSWORD || "").trim();
  if (!adminPassword) {
    return res.status(500).json({ ok: false, error: "ADMIN_PASSWORD is not configured" });
  }

  const { password = "", action = "", articleId } = req.body || {};
  if (!timingSafeEqualStr(String(password), adminPassword)) {
    return res.status(401).json({ ok: false, error: "Invalid admin password" });
  }

  if (action !== "post") {
    return res.status(400).json({ ok: false, error: "Unknown action" });
  }

  const article = getArticleById(articleId);
  if (!article) {
    return res.status(400).json({ ok: false, error: "Unknown articleId" });
  }

  if (isDryRun()) {
    return res.status(200).json({
      ok: true,
      dryRun: true,
      article: { id: article.id, title: article.title },
      message: "DRY_RUN is on — nothing was posted.",
    });
  }

  const apiKey = (process.env.SQUARE_API || "").trim();
  if (!apiKey) {
    return res.status(500).json({ ok: false, error: "SQUARE_API is not configured" });
  }

  const cover = getCover(article.cover);
  if (!cover) {
    return res.status(500).json({ ok: false, error: `Cover ${article.cover} is missing` });
  }

  try {
    const { result } = await postArticle(apiKey, article, cover.buffer, cover.contentType);
    return res.status(200).json({
      ok: true,
      dryRun: false,
      article: { id: article.id, title: article.title },
      post: { id: result.id, link: result.shareLink },
    });
  } catch (err) {
    console.error("admin post failed", err);
    return res.status(500).json({ ok: false, error: err.message });
  }
}
