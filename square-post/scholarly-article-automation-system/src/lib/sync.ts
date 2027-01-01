import { eq } from "drizzle-orm";
import { db } from "@/db";
import { articles, coverImages } from "@/db/schema";
import { ALL_ARTICLES } from "@/content";
import { ensureCover, generateCover, getCover } from "./cover";
import { countWords } from "./schedule";

export type SyncResult = {
  inserted: number;
  existing: number;
  updated: number;
  coversRendered: number;
  total: number;
  problems: string[];
};

/** Deterministic 0–5 rotation so each article's artwork differs by composition. */
function variantFor(slug: string): number {
  let h = 7;
  for (let i = 0; i < slug.length; i += 1) h = (h * 31 + slug.charCodeAt(i)) % 100003;
  return h % 6;
}

function defaultMotif(item: (typeof ALL_ARTICLES)[number]): string {
  if (item.kind === "reflective") return item.coverMotif ?? "lighthouse";
  return item.coverData?.kind ?? "steps";
}

/**
 * Idempotent import of the bundled manuscript into Postgres. Existing rows are
 * never overwritten once they have been posted, and covers are only rendered
 * when a row has none (or when the artwork input changed).
 */
export async function syncBundledContent(
  options: { updateExisting?: boolean; withCovers?: boolean } = {},
): Promise<SyncResult> {
  const result: SyncResult = {
    inserted: 0,
    existing: 0,
    updated: 0,
    coversRendered: 0,
    total: ALL_ARTICLES.length,
    problems: [],
  };

  for (const item of ALL_ARTICLES) {
    const words = countWords(item.body);
    if (words < 400 || words > 600) {
      result.problems.push(`${item.slug}: ${words} words (expected 400–600).`);
    }
    if ((item.sources ?? []).filter((s) => s.title).length === 0) {
      result.problems.push(`${item.slug}: no sources.`);
    }

    const payload = {
      title: item.title,
      body: item.body,
      category: item.category,
      kind: item.kind,
      hashtags: item.hashtags.slice(0, 3),
      sources: item.sources,
      wordCount: words,
      coverMotif: defaultMotif(item),
      coverData: item.coverData ?? null,
      coverVariant: variantFor(item.slug),
    };

    const found = await db.select().from(articles).where(eq(articles.slug, item.slug)).limit(1);

    if (found.length === 0) {
      const [row] = await db
        .insert(articles)
        .values({ ...payload, slug: item.slug, batch: item.batch, status: "draft" })
        .returning();
      result.inserted += 1;
      if (options.withCovers !== false) {
        await generateCover(row);
        result.coversRendered += 1;
      }
      continue;
    }

    const existing = found[0];
    result.existing += 1;

    if (options.updateExisting && existing.status !== "posted") {
      const [row] = await db
        .update(articles)
        .set({ ...payload, updatedAt: new Date() })
        .where(eq(articles.id, existing.id))
        .returning();
      result.updated += 1;
      if (options.withCovers !== false) {
        const before = await getCover(row.id);
        const after = await ensureCover(row);
        if (!before || after.version !== before.version) result.coversRendered += 1;
      }
      continue;
    }

    if (options.withCovers !== false) {
      const before = await getCover(existing.id);
      const after = await ensureCover(existing);
      if (!before || after.version !== before.version) result.coversRendered += 1;
    }
  }

  return result;
}

export async function countCovers(): Promise<number> {
  const rows = await db.select({ id: coverImages.id }).from(coverImages).limit(1);
  return rows.length;
}
