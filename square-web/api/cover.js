// Serves a cover image by id (e.g. /api/cover?id=01). Covers are embedded
// as base64 in lib/covers.js so serverless functions never need the disk.

import { getCover } from "../lib/covers.js";

export default async function handler(req, res) {
  const id = String(req.query?.id || "");
  const cover = getCover(id);
  if (!cover) return res.status(404).json({ ok: false, error: "Cover not found" });
  res.setHeader("Content-Type", cover.contentType);
  res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  return res.status(200).send(cover.buffer);
}
