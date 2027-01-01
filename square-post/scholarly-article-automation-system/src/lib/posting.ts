import { and, asc, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { articles, cronRuns, postLogs, type ArticleRow } from "@/db/schema";
import { getArticleById } from "./articles";
import { coverDataUrl, ensureCover } from "./cover";
import { currentSlot, type ActiveSlot } from "./schedule";
import { dryRunEnabled, publishArticle, squareKeyConfigured } from "./square";

export function buildPostText(article: ArticleRow): string {
  const tags = (article.hashtags ?? []).slice(0, 3).join(" ");
  return tags ? `${article.body.trim()}\n\n${tags}` : article.body.trim();
}

export async function findNextApproved(): Promise<ArticleRow | null> {
  const rows = await db
    .select()
    .from(articles)
    .where(
      and(
        eq(articles.status, "approved"),
        isNull(articles.postedAt),
        isNull(articles.postId),
      ),
    )
    .orderBy(asc(articles.createdAt), asc(articles.id))
    .limit(1);
  return rows[0] ?? null;
}

/** Atomic claim: oldest approved article that has never been posted. */
async function claimNextApproved(): Promise<ArticleRow | null> {
  const result = await db.execute(sql`
    UPDATE articles
    SET status = 'posting', posting_started_at = now(), updated_at = now()
    WHERE id = (
      SELECT id FROM articles
      WHERE status = 'approved' AND posted_at IS NULL AND post_id IS NULL
      ORDER BY created_at ASC, id ASC
      FOR UPDATE SKIP LOCKED
      LIMIT 1
    )
    RETURNING id
  `);
  const rows = (result as unknown as { rows?: { id: number }[] }).rows ?? [];
  const id = rows[0]?.id;
  if (!id) return null;
  return getArticleById(id);
}

/** A claim that never resolved (crash/timeout) must not be retried silently. */
export async function releaseStaleClaims(): Promise<number> {
  const result = await db.execute(sql`
    UPDATE articles
    SET status = 'needs-check',
        last_error = 'Posting claim expired without a result. Check the Square profile before re-approving.',
        updated_at = now()
    WHERE status = 'posting'
      AND posting_started_at IS NOT NULL
      AND posting_started_at < now() - interval '8 minutes'
    RETURNING id
  `);
  return ((result as unknown as { rows?: unknown[] }).rows ?? []).length;
}

async function log(entry: {
  articleId?: number | null;
  slot?: string | null;
  mode: string;
  outcome: string;
  message: string;
}): Promise<void> {
  await db.insert(postLogs).values({
    articleId: entry.articleId ?? null,
    slot: entry.slot ?? null,
    mode: entry.mode,
    outcome: entry.outcome,
    message: entry.message,
  });
}

export type PostOutcome = {
  ok: boolean;
  mode: "dry-run" | "live";
  articleId?: number;
  title?: string;
  finalStatus?: string;
  postId?: string | null;
  postLink?: string | null;
  needsCheck?: boolean;
  message: string;
};

export function dryRunPreview(article: ArticleRow, cover: { width: number; height: number; source: string }) {
  return {
    articleId: article.id,
    title: article.title,
    words: article.wordCount,
    hashtags: article.hashtags,
    cover: `${cover.width}×${cover.height} PNG (${cover.source.slice(0, 90)}…)`,
    payload: {
      contentType: 2,
      title: article.title,
      bodyTextOnly: `${buildPostText(article).slice(0, 240)}…`,
      cover: "<uploaded image URL>",
    },
    keyConfigured: squareKeyConfigured(),
  };
}

/** Publishes (or dry-runs) one already-claimed article. Never retries by itself. */
export async function postArticle(
  article: ArticleRow,
  options: { mode: "dry-run" | "live"; slot?: string | null },
): Promise<PostOutcome> {
  const mode = options.mode;
  const cover = await ensureCover(article);

  if (mode === "dry-run") {
    const message = `DRY RUN — would publish #${article.id} “${article.title}” (${article.wordCount} words, cover ${cover.width}×${cover.height}). Nothing was sent to Binance Square.`;
    await log({ articleId: article.id, slot: options.slot ?? null, mode: "dry-run", outcome: "dry-run", message });
    return { ok: true, mode, articleId: article.id, title: article.title, finalStatus: article.status, message };
  }

  if (article.postedAt || article.postId) {
    const message = "Refused: this article already has a Square post id or timestamp.";
    await log({ articleId: article.id, slot: options.slot ?? null, mode: "live", outcome: "skipped", message });
    return { ok: false, mode, articleId: article.id, title: article.title, finalStatus: article.status, message };
  }

  if (!squareKeyConfigured()) {
    const message = "SQUARE_API is not set. Article left as needs-check; nothing was sent.";
    await db
      .update(articles)
      .set({ status: "needs-check", lastError: message, updatedAt: new Date() })
      .where(eq(articles.id, article.id));
    await log({ articleId: article.id, slot: options.slot ?? null, mode: "live", outcome: "error", message });
    return {
      ok: false,
      mode,
      articleId: article.id,
      title: article.title,
      finalStatus: "needs-check",
      needsCheck: true,
      message,
    };
  }

  await db
    .update(articles)
    .set({ status: "posting", postingStartedAt: new Date(), updatedAt: new Date() })
    .where(eq(articles.id, article.id));

  const result = await publishArticle({
    title: article.title,
    text: buildPostText(article),
    cover: {
      buffer: Buffer.from(cover.imageBase64, "base64"),
      name: `${article.slug}.png`,
      mime: cover.mimeType,
    },
  });

  if (result.ok) {
    const message = result.id
      ? `Published. Square id ${result.id}${result.link ? ` — ${result.link}` : ""}.`
      : "Square accepted the post but returned no id (504 after submit). Check the profile before marking anything else.";
    await db
      .update(articles)
      .set({
        status: "posted",
        postId: result.id,
        postLink: result.link,
        postedAt: new Date(),
        lastError: null,
        updatedAt: new Date(),
      })
      .where(eq(articles.id, article.id));
    await log({ articleId: article.id, slot: options.slot ?? null, mode: "live", outcome: "posted", message });
    return {
      ok: true,
      mode,
      articleId: article.id,
      title: article.title,
      finalStatus: "posted",
      postId: result.id,
      postLink: result.link,
      message,
    };
  }

  const needsCheck = result.timeout;
  const finalStatus = needsCheck ? "needs-check" : "failed";
  const message = needsCheck
    ? `${result.error} The post may already be live. Marked needs-check — check the Square profile manually. No automatic retry.`
    : result.error;
  await db
    .update(articles)
    .set({ status: finalStatus, lastError: message, updatedAt: new Date() })
    .where(eq(articles.id, article.id));
  await log({
    articleId: article.id,
    slot: options.slot ?? null,
    mode: "live",
    outcome: needsCheck ? "needs-check" : "error",
    message,
  });
  return {
    ok: false,
    mode,
    articleId: article.id,
    title: article.title,
    finalStatus,
    needsCheck,
    message,
  };
}

export type SlotRunResult = {
  ok: boolean;
  outcome: string;
  mode: "dry-run" | "live";
  slot: ActiveSlot | null;
  message: string;
  articleId?: number | null;
  title?: string | null;
  finalStatus?: string | null;
  postId?: string | null;
  postLink?: string | null;
  preview?: ReturnType<typeof dryRunPreview>;
};

/**
 * One slot, in order: resolve slot, dedupe the slot, claim the oldest approved
 * article, publish (or dry-run it). Nothing is retried automatically.
 */
export async function runSlot(
  options: { now?: Date; forceDryRun?: boolean; ignoreSlotWindow?: boolean } = {},
): Promise<SlotRunResult> {
  const now = options.now ?? new Date();
  const mode: "dry-run" | "live" = options.forceDryRun || dryRunEnabled() ? "dry-run" : "live";

  const slot = currentSlot(now);
  if (!slot && !options.ignoreSlotWindow) {
    const message = "No posting slot at this UTC hour (slots are 00:00, 03:00, 06:00, 09:00, 12:00 UTC).";
    return { ok: true, outcome: "no-slot", mode, slot: null, message };
  }

  const slotKey = slot ? slot.slotKey : `manual-${now.toISOString()}`;
  const dedupeKey = mode === "live" ? slotKey : `${slotKey}#dry-${now.getTime()}`;

  const inserted = await db
    .insert(cronRuns)
    .values({
      slot: slot ? `${slot.myt} MYT` : "manual",
      slotKey: dedupeKey,
      mode,
      outcome: "started",
      dryRun: mode === "dry-run",
    })
    .onConflictDoNothing({ target: cronRuns.slotKey })
    .returning({ id: cronRuns.id });

  if (inserted.length === 0) {
    const message = `Slot ${slot?.myt ?? "manual"} MYT has already run today. Skipped.`;
    return { ok: true, outcome: "already-ran", mode, slot, message };
  }
  const runId = inserted[0].id;

  const finish = async (result: SlotRunResult): Promise<SlotRunResult> => {
    await db
      .update(cronRuns)
      .set({
        outcome: result.outcome,
        articleId: result.articleId ?? null,
        message: result.message,
      })
      .where(eq(cronRuns.id, runId));
    return result;
  };

  if (mode === "live") await releaseStaleClaims();

  let article: ArticleRow | null;
  if (mode === "live") {
    article = await claimNextApproved();
  } else {
    article = await findNextApproved();
  }

  if (!article) {
    const message = "No approved article in the queue. Slot skipped.";
    await log({ slot: slot?.myt ?? null, mode, outcome: "skipped", message });
    return finish({ ok: true, outcome: "skipped", mode, slot, message });
  }

  const result = await postArticle(article, { mode, slot: slot?.myt ?? null });
  const cover = await ensureCover(article);

  return finish({
    ok: result.ok,
    outcome: result.ok
      ? mode === "dry-run"
        ? "dry-run"
        : "posted"
      : result.needsCheck
        ? "needs-check"
        : "error",
    mode,
    slot,
    message: result.message,
    articleId: article.id,
    title: article.title,
    finalStatus: result.finalStatus ?? null,
    postId: result.postId ?? null,
    postLink: result.postLink ?? null,
    preview: mode === "dry-run" ? dryRunPreview(article, cover) : undefined,
  });
}

export { coverDataUrl };
