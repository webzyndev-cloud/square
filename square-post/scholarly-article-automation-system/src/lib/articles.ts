import { and, asc, desc, eq, ilike, inArray, isNull, or, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  articles,
  coverImages,
  cronRuns,
  postLogs,
  type ArticleRow,
  type SourceRef,
} from "@/db/schema";
import { countWords } from "./schedule";

export type ArticleFilters = {
  q?: string;
  status?: string;
  category?: string;
};

export async function listArticles(filters: ArticleFilters = {}): Promise<ArticleRow[]> {
  const conditions = [];
  if (filters.q) {
    const needle = `%${filters.q.replace(/[%_]/g, "")}%`;
    conditions.push(
      or(ilike(articles.title, needle), ilike(articles.body, needle), ilike(articles.slug, needle)),
    );
  }
  if (filters.status) conditions.push(eq(articles.status, filters.status));
  if (filters.category) conditions.push(eq(articles.category, filters.category));

  const base = db.select().from(articles);
  const query = conditions.length ? base.where(and(...conditions)) : base;
  return query.orderBy(asc(articles.id)).limit(250);
}

export async function getArticleById(id: number): Promise<ArticleRow | null> {
  const rows = await db.select().from(articles).where(eq(articles.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function getArticleBySlug(slug: string): Promise<ArticleRow | null> {
  const rows = await db.select().from(articles).where(eq(articles.slug, slug)).limit(1);
  return rows[0] ?? null;
}

export type CoverMeta = {
  articleId: number;
  version: number;
  width: number;
  height: number;
  source: string;
  licence: string;
  updatedAt: Date;
};

export async function listCoverMeta(ids: number[]): Promise<Map<number, CoverMeta>> {
  const map = new Map<number, CoverMeta>();
  if (!ids.length) return map;
  const rows = await db
    .select({
      articleId: coverImages.articleId,
      version: coverImages.version,
      width: coverImages.width,
      height: coverImages.height,
      source: coverImages.source,
      licence: coverImages.licence,
      updatedAt: coverImages.createdAt,
    })
    .from(coverImages)
    .where(inArray(coverImages.articleId, ids));
  for (const row of rows) {
    const existing = map.get(row.articleId);
    if (!existing || row.version > existing.version) map.set(row.articleId, row);
  }
  return map;
}

export type Stats = {
  total: number;
  byStatus: Record<string, number>;
  byCategory: Record<string, number>;
  queued: number;
};

export async function getStats(): Promise<Stats> {
  const statusRows = await db
    .select({ status: articles.status, n: sql<number>`count(*)::int` })
    .from(articles)
    .groupBy(articles.status);
  const categoryRows = await db
    .select({ category: articles.category, n: sql<number>`count(*)::int` })
    .from(articles)
    .groupBy(articles.category);

  const byStatus: Record<string, number> = {};
  let total = 0;
  for (const row of statusRows) {
    byStatus[row.status] = Number(row.n);
    total += Number(row.n);
  }
  const byCategory: Record<string, number> = {};
  for (const row of categoryRows) byCategory[row.category] = Number(row.n);

  return { total, byStatus, byCategory, queued: byStatus.approved ?? 0 };
}

/** Approval is only allowed with a cover, at least one source, and a 400–600 word body. */
export async function approvalBlockers(article: ArticleRow): Promise<string[]> {
  const blockers: string[] = [];
  if (!article.title.trim()) blockers.push("Title is empty.");
  const words = countWords(article.body);
  if (words < 400) blockers.push(`Body is ${words} words — needs at least 400.`);
  if (words > 600) blockers.push(`Body is ${words} words — keep it under 600.`);

  const sources = (article.sources ?? []).filter((s) => s.title?.trim());
  if (sources.length === 0) blockers.push("No sources listed.");
  const unchecked = (article.sources ?? []).filter((s) => s.title?.trim() && !s.checked);
  if (unchecked.length > 0) {
    blockers.push(`${unchecked.length} source(s) are not marked as opened and checked.`);
  }

  if ((article.hashtags ?? []).length > 3) blockers.push("More than 3 hashtags/cashtags.");
  for (const tag of article.hashtags ?? []) {
    if (!/^[#$][A-Za-z0-9_]+$/.test(tag)) {
      blockers.push(`"${tag}" is not a valid #hashtag or $cashtag.`);
    }
  }

  const cover = await db
    .select({ id: coverImages.id })
    .from(coverImages)
    .where(eq(coverImages.articleId, article.id))
    .limit(1);
  if (cover.length === 0) blockers.push("No cover image.");

  if (article.status === "posted" || article.postedAt) blockers.push("Already posted.");
  return blockers;
}

export type ArticlePatch = Partial<{
  title: string;
  body: string;
  category: string;
  kind: string;
  hashtags: string[];
  sources: SourceRef[];
  coverMotif: string;
  editorNote: string | null;
}>;

export async function updateArticleFields(id: number, patch: ArticlePatch): Promise<ArticleRow | null> {
  const set: Record<string, unknown> = { updatedAt: new Date() };
  if (patch.title !== undefined) set.title = patch.title;
  if (patch.body !== undefined) {
    set.body = patch.body;
    set.wordCount = countWords(patch.body);
  }
  if (patch.category !== undefined) set.category = patch.category;
  if (patch.kind !== undefined) set.kind = patch.kind;
  if (patch.hashtags !== undefined) set.hashtags = patch.hashtags;
  if (patch.sources !== undefined) set.sources = patch.sources;
  if (patch.coverMotif !== undefined) set.coverMotif = patch.coverMotif;
  if (patch.editorNote !== undefined) set.editorNote = patch.editorNote;

  const [row] = await db.update(articles).set(set).where(eq(articles.id, id)).returning();
  return row ?? null;
}

export async function setArticleStatus(
  id: number,
  status: string,
  extra: Record<string, unknown> = {},
): Promise<ArticleRow | null> {
  const [row] = await db
    .update(articles)
    .set({ status, updatedAt: new Date(), ...extra })
    .where(eq(articles.id, id))
    .returning();
  return row ?? null;
}

export async function nextQueue(limit = 5): Promise<ArticleRow[]> {
  return db
    .select()
    .from(articles)
    .where(and(eq(articles.status, "approved"), isNull(articles.postedAt)))
    .orderBy(asc(articles.createdAt), asc(articles.id))
    .limit(limit);
}

export async function recentLogs(limit = 12) {
  return db
    .select({
      id: postLogs.id,
      articleId: postLogs.articleId,
      slot: postLogs.slot,
      mode: postLogs.mode,
      outcome: postLogs.outcome,
      message: postLogs.message,
      createdAt: postLogs.createdAt,
    })
    .from(postLogs)
    .orderBy(desc(postLogs.createdAt))
    .limit(limit);
}

export async function recentRuns(limit = 12) {
  return db.select().from(cronRuns).orderBy(desc(cronRuns.createdAt)).limit(limit);
}
