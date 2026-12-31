#!/usr/bin/env node
// Local dev server: serves public/ and mounts the api/ handlers with a
// Vercel-like req/res shim. Safe by default: DRY_RUN=true unless overridden.
// Usage: node scripts/dev.mjs   (PORT env, default 3000)
import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

process.env.DRY_RUN = process.env.DRY_RUN || "true";
process.env.SQUARE_API = process.env.SQUARE_API || "dummy-local-key";
process.env.CRON_SECRET = process.env.CRON_SECRET || "local-cron-secret";
process.env.ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "local-admin";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = path.join(root, "public");

const handlers = {
  "/api/cron": (await import("../api/cron.js")).default,
  "/api/status": (await import("../api/status.js")).default,
  "/api/cover": (await import("../api/cover.js")).default,
  "/api/admin": (await import("../api/admin.js")).default,
};

const MIME = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

function shimRes(res) {
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (obj) => {
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(obj));
    return res;
  };
  res.send = (body) => {
    res.end(body);
    return res;
  };
  return res;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  const handler = handlers[url.pathname];

  if (handler) {
    req.query = Object.fromEntries(url.searchParams);
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", async () => {
      try {
        req.body = body ? JSON.parse(body) : {};
      } catch {
        req.body = {};
      }
      try {
        await handler(req, shimRes(res));
      } catch (err) {
        console.error(err);
        if (!res.headersSent) shimRes(res).status(500).json({ ok: false, error: err.message });
      }
    });
    return;
  }

  const filePath = path.join(publicDir, url.pathname === "/" ? "index.html" : url.pathname);
  if (!filePath.startsWith(publicDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.statusCode = 404;
    res.end("Not found");
    return;
  }
  res.setHeader("Content-Type", MIME[path.extname(filePath)] || "application/octet-stream");
  fs.createReadStream(filePath).pipe(res);
});

const port = Number(process.env.PORT || 3000);
server.listen(port, "0.0.0.0", () => {
  console.log(`Square Auto-Poster dev server: http://localhost:${port} (DRY_RUN=${process.env.DRY_RUN})`);
});
