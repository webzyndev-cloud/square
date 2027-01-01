import Sharp from "sharp";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { articles, coverImages, type ArticleRow, type CoverImageRow } from "@/db/schema";
import { buildCoverSvg, type CoverSpec } from "./cover-svg";
import { generatedCoverDescriptor, loadGeneratedCover } from "./cover-image";
import { COVER_HEIGHT, COVER_WIDTH } from "./presentation";

export function coverProvenance(article: {
  kind: string;
  coverMotif: string;
  coverData?: { dataSource?: string; caption?: string } | null;
}): { source: string; licence: string } {
  if (article.kind === "factual") {
    const src = article.coverData?.dataSource ?? article.coverData?.caption;
    return {
      source: `Original SVG diagram rendered in-app from the figures cited in the article${
        src ? ` (${src})` : ""
      }. It redraws published data; it is not a photograph and makes no claim beyond the cited source.`,
      licence:
        "CC BY 4.0 — original work created for Square Ilmiah. Data remains attributable to the sources listed in the article.",
    };
  }
  return {
    source: `Original SVG artwork rendered in-app (motif: ${article.coverMotif}). Digital illustration only: not a photograph, not evidence, no real persons, no third-party logos.`,
    licence: "CC BY 4.0 — original work created for Square Ilmiah.",
  };
}

export function articleToCoverSpec(article: ArticleRow): CoverSpec {
  return {
    title: article.title,
    category: article.category,
    kind: article.kind,
    slug: article.slug,
    hashtags: article.hashtags ?? [],
    wordCount: article.wordCount,
    motif: article.coverMotif,
    variant: article.coverVariant,
    data: article.coverData ?? null,
  };
}

export async function renderCoverPng(svg: string): Promise<Buffer> {
  return Sharp(Buffer.from(svg), { density: 96 })
    .resize(COVER_WIDTH, COVER_HEIGHT, { fit: "fill" })
    .png({ compressionLevel: 9, palette: true })
    .toBuffer();
}

/** Renders a fresh cover, stores it in Postgres and returns the new row. */
export async function generateCover(
  article: ArticleRow,
  options: { bumpVariant?: boolean } = {},
): Promise<CoverImageRow> {
  const previous = await db
    .select({ version: coverImages.version })
    .from(coverImages)
    .where(eq(coverImages.articleId, article.id))
    .orderBy(desc(coverImages.version))
    .limit(1);

  let working = article;
  if (options.bumpVariant) {
    const coverVariant = (article.coverVariant + 1) % 6;
    const [updated] = await db
      .update(articles)
      .set({ coverVariant, updatedAt: new Date() })
      .where(eq(articles.id, article.id))
      .returning();
    working = updated ?? article;
  }

  const spec = articleToCoverSpec(working);
  const generated = await loadGeneratedCover(spec);
  const svg = generated ? generated.descriptor : buildCoverSvg(spec);
  const png = generated ? generated.png : await renderCoverPng(svg);
  const provenance = generated
    ? { source: generated.source, licence: generated.licence }
    : coverProvenance(working);
  const version = (previous[0]?.version ?? 0) + 1;

  await db.delete(coverImages).where(eq(coverImages.articleId, working.id));
  const [row] = await db
    .insert(coverImages)
    .values({
      articleId: working.id,
      width: COVER_WIDTH,
      height: COVER_HEIGHT,
      mimeType: "image/png",
      svg,
      imageBase64: png.toString("base64"),
      source: provenance.source,
      licence: provenance.licence,
      version,
    })
    .returning();
  return row;
}

export async function getCover(articleId: number): Promise<CoverImageRow | null> {
  const rows = await db
    .select()
    .from(coverImages)
    .where(eq(coverImages.articleId, articleId))
    .orderBy(desc(coverImages.version))
    .limit(1);
  return rows[0] ?? null;
}

export async function ensureCover(article: ArticleRow): Promise<CoverImageRow> {
  const existing = await getCover(article.id);
  const spec = articleToCoverSpec(article);
  const current = (await generatedCoverDescriptor(spec)) ?? buildCoverSvg(spec);
  if (existing && existing.svg === current) return existing;
  return generateCover(article, { bumpVariant: false });
}

export function coverDataUrl(cover: Pick<CoverImageRow, "imageBase64" | "mimeType">): string {
  return `data:${cover.mimeType};base64,${cover.imageBase64}`;
}
