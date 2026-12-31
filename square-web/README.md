# Square Auto-Poster

A small web app that auto-publishes 10 ready educational articles to Binance
Square — 2 per day at 09:00 and 17:00 UTC — each with a 5:2 cover image.

## How it works

- **Vercel Cron** (`vercel.json`) hits `/api/cron?slot=morning` at 09:00 UTC
  and `/api/cron?slot=evening` at 17:00 UTC. Vercel automatically attaches
  `Authorization: Bearer <CRON_SECRET>`, and the handler rejects anything else.
- **Stateless schedule** (`lib/schedule.js`): the article for a run is derived
  from the UTC date, so no database is needed. With 10 articles the full set
  repeats every 5 days. A missed run simply comes around again next cycle.
- **Publishing** (`lib/square.js`): uploads the article's 5:2 cover via the
  Square OpenAPI presigned-URL flow, then publishes it as an article
  (`contentType=2`) with `SQUARE_API`.
- **Dashboard** (`public/index.html`): shows today's schedule, all 10
  articles with covers and next scheduled dates, and live env status.
- **Admin** (`/api/admin`): password-protected manual posting. The password
  is checked against `ADMIN_PASSWORD` on every request (no sessions).

## Environment variables (Vercel shared env)

| Name              | Purpose                                                        |
| ----------------- | -------------------------------------------------------------- |
| `SQUARE_API`      | Binance Square OpenAPI key (header `X-Square-OpenAPI-Key`).    |
| `CRON_SECRET`     | Secret Vercel Cron sends as a Bearer token to `/api/cron`.     |
| `ADMIN_PASSWORD`  | Password for manual posting from the dashboard.                |
| `DRY_RUN`         | When `true`, nothing is posted (cron and admin only report).   |

Set `DRY_RUN=false` to go live. While `DRY_RUN=true`, the cron still runs
and the dashboard works, but no articles are published.

## Local development

```bash
node scripts/dev.mjs        # http://localhost:3000 (DRY_RUN=true by default)
```

Local defaults: `CRON_SECRET=local-cron-secret`, `ADMIN_PASSWORD=local-admin`.
Test the cron endpoint locally:

```bash
curl -H "Authorization: Bearer local-cron-secret" "http://localhost:3000/api/cron?slot=morning"
```

## Adding or editing articles

1. Edit `lib/articles.js` (title, topic, body, cover key). Keep copy factual
   and educational — no price predictions or financial advice.
2. Add/replace `covers/NN.jpg` (1200×480, 5:2 JPEG).
3. Run `node scripts/gen-covers.mjs` to regenerate `lib/covers.js`.
4. Commit and push — Vercel redeploys automatically.

## Notes

- Covers are embedded as base64 in `lib/covers.js` so serverless functions
  never need a filesystem.
- The upload + publish flow is tuned to fit the Hobby 10s function limit
  (small JPEG covers, 1s polling). Daily Square limits (100 posts/day,
  400 uploads/day) are far above this app's 2 posts/day.
