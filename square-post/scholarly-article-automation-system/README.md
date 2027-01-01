# Square Ilmiah

One hundred scholarly, philosophical articles — 25 on crypto, 25 on scams, 25 on trading education
and 25 on new technology — stored in Postgres and auto-posted to Binance Square on a five-slot
daily schedule. The goal is to contribute knowledge, not to earn money.

Nothing here is financial advice, a trading signal or a promise of profit. The trading pieces are
education only.

---

## What is in the box

| Piece | Where |e
| --- | --- |
| The 100 articles (bundled manuscript, batches of 10) | `src/content/batch-01.ts` … `batch-10.ts` |
| Source pool — only pages that were actually opened and checked | `src/content/sources.ts` |
| Database schema (articles, covers, cover provenance, post log, cron runs) | `src/db/schema.ts` |
| Cover generator (artwork + overlay → PNG at 1500×600) | `src/lib/cover-image.ts`, `src/lib/cover-svg.ts`, `src/lib/cover.ts` |
| Binance Square client (official `square-post` skill endpoints) | `src/lib/square.ts` |
| Slot logic, queue, dedupe, needs-check handling | `src/lib/posting.ts`, `src/lib/schedule.ts` |
| Dashboard (list, search, preview, edit, approve, pause) | `src/app/admin/**` |
| Public library and article pages | `src/app/library`, `src/app/articles/[slug]` |
| Cron entry point | `src/app/api/cron/post/route.ts` |
| Vercel schedule (5 slots) | `vercel.json` |
| Seed / import script | `scripts/seed.ts` |

### Content rules that are enforced in code

* 400–600 words per article, checked by `scripts/audit.ts` and again on every dashboard edit.
* Exactly one cover per article at 1500×600 (5:2), stored in Postgres with its source and licence.
* Maximum 3 hashtags/cashtags, each matching `#word` or `$word`.
* Every source carries a `checked: true` flag and a note saying what was verified in it. Articles
  with an unchecked source **cannot be approved**.
* No article can be approved without a cover and at least one checked source.
* Every cover is a 1500×600 (5:2) editorial illustration: generated artwork in
  `src/assets/covers/<slug>.png`, composited with a crisp title/provenance overlay. If artwork for
  a slug is missing, the original SVG motif/diagram is used as a fallback. Every cover footer
  states that the image is an illustration, never a photograph or evidence. Cited figures stay in
  the article body.
* No unlicensed logos, no faces of real people, no AI-generated art presented as a photo.
* No person or project is called a scam. The scams pieces describe mechanisms named in official
  glossaries and cite the definitions.

---

## Environment variables

Copy `.env.example` to `.env` (local) or set these in the Vercel project.

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | Postgres connection string (Neon, Supabase, RDS, local…). Never Vercel's file system. |
| `ADMIN_PASSWORD` | yes | Dashboard password. Checked server-side; the session cookie is an HMAC of a timestamp. |
| `CRON_SECRET` | yes | Protects `/api/cron/post`. Vercel Cron sends it as `Authorization: Bearer …`. |
| `SQUARE_API` | for live posting | Binance Square OpenAPI key. Server-side only; never logged or sent to the browser. |
| `DRY_RUN` | recommended | Defaults to **true**. Only the exact value `false` arms live posting. |

Generate secrets with:

```bash
openssl rand -hex 24   # CRON_SECRET
openssl rand -base64 18 # ADMIN_PASSWORD
```

Create the Square OpenAPI key at https://www.binance.com/square/creator-center/home and scope it to
the minimum permissions needed.

---

## Local setup

```bash
npm install
cp .env.example .env          # then fill in the values

npm run dev                   # http://localhost:3000
```

On the first server start (`src/instrumentation.ts` → `src/lib/bootstrap.ts`), the app creates its
tables if missing and imports the 100 bundled articles in one batch. Covers are rendered on demand
by `/api/covers/[articleId]` and by the posting pipeline. The optional manual commands remain:

```bash
npx drizzle-kit push          # create/alter tables from src/db/schema.ts
npx tsx scripts/seed.ts       # import articles + pre-render all covers (≈40 s)
npx tsx scripts/audit.ts      # verify word counts, hashtags, sources, categories
```

`npx tsx scripts/seed.ts --update` re-imports edits to the bundled manuscript without touching any
article that has already been posted.

### Deploying to Vercel

1. Push the repository and import it in Vercel (Root Directory:
   `square-post/scholarly-article-automation-system`).
2. Add the environment variables above (Production and Preview), or connect the Neon Marketplace
   integration to inject `DATABASE_URL`.
3. Deploy. `vercel.json` already contains the five cron entries, and the first server start creates
   the tables and imports the bundled manuscript automatically — no local `drizzle-kit push` or
   `seed.ts` step is needed. `/api/health` reports `ok: true` with article/cover counts once ready.

**Vercel plan limits (checked against the Vercel docs, see `sources.ts → vercelCron`):** all plans
allow 100 cron jobs per project. **Hobby accounts may only run cron jobs once per day** and the
invocation is precise only to the hour. That is why the schedule is five separate daily entries at
00:00, 03:00, 06:00, 09:00 and 12:00 UTC rather than one per-hour expression: those expressions
fail deployment on Hobby. Timing precision on Hobby is within the scheduled UTC hour, and the slot
resolver tolerates a late run by up to two hours.

---

## Cover pipeline

```
article row ──▶ src/assets/covers/<slug>.png ──▶ sharp composite + overlay SVG ──▶ PNG 1500×600
                     │                                                              │
                     └─ missing? fall back to buildCoverSvg() ──────────────────────┘
                     └── stored in cover_images (descriptor + base64 PNG + provenance)
```

* Artwork files are original editorial illustrations (one PNG per slug). The overlay keeps the
  title, category eyebrow, hashtags and an honest provenance line on a left-side scrim.
* Fonts: DejaVu Serif / Sans / Mono are rendered by fontconfig on the server, so serverless images
  need those fonts available. If a runtime lacks them, sharp falls back to the platform sans-serif.
* Text widths are measured with calibrated per-family multipliers (measured against real DejaVu
  renders) so long titles are wrapped and scaled to fit rather than overflowing.
* "Regenerate cover" in the dashboard re-reads the artwork (or, if none, bumps `coverVariant` on
  the SVG fallback).
* The SVG fallback still supports `timeline`, `bars`, `steps`, `layers`, `quadrant` and `radial`
  for factual pieces whose artwork has not been generated yet.

---

## Auto posting

Five slots a day, Malaysia time (UTC+8) — 08:00, 11:00, 14:00, 17:00, 20:00 — matching
00:00, 03:00, 06:00, 09:00 and 12:00 UTC.

Per invocation of `/api/cron/post`:

1. `CRON_SECRET` is required (`Authorization: Bearer …`, `x-cron-secret`, or `?secret=`).
2. The current slot is resolved; a run more than two hours past the newest slot is treated as
   "no-slot" rather than inventing one.
3. The slot is deduped in `cron_runs` (`slot_key` is unique), so a retried invocation cannot post
   twice in a slot.
4. The oldest **approved** article that has never been posted is claimed atomically
   (`FOR UPDATE SKIP LOCKED`, status → `posting`).
5. If `DRY_RUN` is on (default), nothing is sent: the payload that *would* go to Square is logged
   and the article keeps its status.
6. Otherwise the cover is uploaded and the article is published as `contentType: 2` with a title,
   the body text, and exactly one cover.
7. On success the row becomes `posted` with the Square id and link. On a timeout the row becomes
   **`needs-check`** and is never retried automatically. On a definite API error it becomes
   `failed`.
8. A claim that never resolved (process crash) is moved to `needs-check` by
   `releaseStaleClaims()` after 8 minutes.

An article is never posted twice: the claim requires `posted_at IS NULL AND post_id IS NULL`, and
the live path re-checks `postedAt`/`postId` before sending.

### Binance Square integration

Endpoints and error codes follow the official `square-post` skill in
`github.com/binance/binance-skills-hub` (`skills/binance/square-post/SKILL.md` and
`scripts/lib.mjs`) — nothing is guessed:

```
POST {v2}/image/presignedUrl  -> { presignedUrl, fileTicket }
PUT  {presignedUrl}           -> upload the PNG bytes
POST {v2}/image/imageStatus   -> status 1 = ready, 2 = failed
POST {v1}/content/add         -> { id, shareLink }   (contentType 2 + title + cover)
Headers: X-Square-OpenAPI-Key, Content-Type: application/json, clienttype: binanceSkill
```

A `504` from `/content/add` is treated as the skill prescribes: the post succeeded without an id.
`SQUARE_API` is read only on the server and never logged.

### Manual controls in the dashboard

* **Dry-run next slot** — exercises the whole path without sending anything.
* **Sync bundled content** — imports any new manuscript rows and re-renders changed covers.
* **Approve / Pause / Regenerate cover / Edit / Preview** per article.
* **Approve selected / Pause selected** — bulk actions for reviewed batches.
* **Post live…** — requires `DRY_RUN=false`, a configured key, no blockers, and typing `PUBLISH`.

---

## Statuses

| Status | Meaning |
| --- | --- |
| `draft` | Imported or paused. Not eligible for posting. |
| `approved` | Passed the checks; queued for the next free slot. |
| `posting` | Claimed by a running invocation. |
| `posted` | Confirmed by Binance Square (id/link recorded). Locked from edits. |
| `failed` | Definite API error. Read the message, fix, re-approve. |
| `needs-check` | Timeout or expired claim. **Check the Square profile first**, then mark as posted or release to draft. |

---

## API routes

| Route | Method | Auth | Notes |
| --- | --- | --- | --- |
| `/api/health` | GET | none | DB check + configuration summary (no secrets). |
| `/api/covers/[articleId]` | GET | none | Latest cover PNG from Postgres. |
| `/api/cron/post` | GET/POST | `CRON_SECRET` | Runs the current slot. |
| `/api/admin/session` | GET/POST/DELETE | password | Sign in / out. |
| `/api/admin/articles/[id]` | PATCH | cookie | Edit title, body, category, type, tags, sources, motif. |
| `/api/admin/articles/[id]` | POST | cookie | `approve`, `pause`, `release`, `regenerate-cover`, `needs-check`, `mark-posted`, `dry-run`, `post`. |
| `/api/admin/bulk` | POST | cookie | `approve` / `pause` for many ids (each still checked). |
| `/api/admin/sync` | POST | cookie | Import bundled manuscript rows. |
| `/api/admin/dry-run` | POST | cookie | Dry-run the next queue item. |

---

## Using the dashboard

1. Open `/admin` and sign in with `ADMIN_PASSWORD`.
2. Review an article: **Preview** shows the public page with its cover and sources.
3. **Edit** to change copy, tags, sources or the cover motif. Saving re-renders the cover if the
   artwork input changed, and refuses bodies outside 400–600 words.
4. **Approve** — blocked unless there is a cover, a body in range, ≤3 valid tags and at least one
   source marked "I opened and checked this source".
5. Tick several rows and **Approve selected** to queue a reviewed batch.
6. Watch the queue order, the posting log and the cron runs on the same page.

---

## Content provenance

Every citation in `src/content/sources.ts` records what was checked on the page, and each article
lists its own sources with a note. The pool is deliberately small and primary: the Bitcoin
whitepaper, ethereum.org documentation, NIST publications and release pages, the U.S. SEC's
Investor.gov glossary, FINRA and CFTC investor education, the Securities Commission Malaysia
investor alerts page, the IC3 home page, the ITU Facts and Figures 2024 chapter, the U.S.
Department of Energy data-centre release, the W3C WebAssembly/WebGPU specifications and MDN.

Where a piece says a figure is an illustrative calculation (position sizing, leverage, drawdown,
costs drag), the cover and the text both say so, and the figures are marked as invented. No
statistics were invented and no quotation was paraphrased into a claim it does not make.

---

## Scripts

```bash
npx tsx scripts/seed.ts            # import manuscript + render missing covers
npx tsx scripts/seed.ts --update   # also update non-posted rows and changed covers
npx tsx scripts/seed.ts --no-covers
npx tsx scripts/audit.ts           # content rule audit
npm run typecheck
npm run build
```

## Known limitations

* Covers are original editorial illustrations (generated artwork plus a typeset overlay), not
  photographs. The footer of every cover states the provenance so nothing is mistaken for evidence.
* Fonts must exist in the runtime image for exact typography; the layout will still fit without
  DejaVu but will look different.
* The Hobby cron limit means slots fire within the scheduled hour, not at the minute.
