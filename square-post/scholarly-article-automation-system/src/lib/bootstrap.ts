import { sql } from "drizzle-orm";
import { db } from "@/db";
import { ALL_ARTICLES } from "@/content";
import { articles } from "@/db/schema";
import { countWords } from "./schedule";

const globalForBootstrap = globalThis as typeof globalThis & {
  __squareIlmiahBootstrap?: Promise<void>;
};

/**
 * Mirrors src/db/schema.ts. Kept as idempotent DDL so the app can provision
 * its own tables at runtime: Vercel's Neon Marketplace integration injects
 * DATABASE_URL into the function runtime, where the database is reachable,
 * without requiring a manual `drizzle-kit push` from a developer machine.
 */
const SCHEMA_STATEMENTS = [
  sql`
    CREATE TABLE IF NOT EXISTS articles (
      id serial PRIMARY KEY,
      slug text NOT NULL UNIQUE,
      title text NOT NULL,
      body text NOT NULL,
      category text NOT NULL,
      kind text NOT NULL,
      hashtags jsonb NOT NULL DEFAULT '[]'::jsonb,
      sources jsonb NOT NULL DEFAULT '[]'::jsonb,
      status text NOT NULL DEFAULT 'draft',
      batch integer NOT NULL DEFAULT 0,
      word_count integer NOT NULL DEFAULT 0,
      cover_motif text NOT NULL DEFAULT 'lighthouse',
      cover_data jsonb,
      cover_variant integer NOT NULL DEFAULT 0,
      editor_note text,
      post_id text,
      post_link text,
      posted_at timestamptz,
      posting_started_at timestamptz,
      last_error text,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `,
  sql`CREATE INDEX IF NOT EXISTS articles_status_idx ON articles (status)`,
  sql`CREATE INDEX IF NOT EXISTS articles_category_idx ON articles (category)`,
  sql`
    CREATE TABLE IF NOT EXISTS cover_images (
      id serial PRIMARY KEY,
      article_id integer NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
      width integer NOT NULL,
      height integer NOT NULL,
      mime_type text NOT NULL DEFAULT 'image/png',
      svg text NOT NULL,
      image_base64 text NOT NULL,
      source text NOT NULL,
      licence text NOT NULL,
      generator text NOT NULL DEFAULT 'src/lib/cover.ts',
      version integer NOT NULL DEFAULT 1,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `,
  sql`CREATE INDEX IF NOT EXISTS cover_images_article_idx ON cover_images (article_id)`,
  sql`
    CREATE TABLE IF NOT EXISTS post_logs (
      id serial PRIMARY KEY,
      article_id integer REFERENCES articles(id) ON DELETE SET NULL,
      slot text,
      mode text NOT NULL,
      outcome text NOT NULL,
      message text,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `,
  sql`CREATE INDEX IF NOT EXISTS post_logs_article_idx ON post_logs (article_id)`,
  sql`
    CREATE TABLE IF NOT EXISTS cron_runs (
      id serial PRIMARY KEY,
      slot text NOT NULL,
      slot_key text NOT NULL UNIQUE,
      mode text NOT NULL,
      outcome text NOT NULL,
      article_id integer,
      message text,
      dry_run boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `,
];

function variantFor(slug: string): number {
  let h = 7;
  for (let i = 0; i < slug.length; i += 1) h = (h * 31 + slug.charCodeAt(i)) % 100003;
  return h % 6;
}

function defaultMotif(item: (typeof ALL_ARTICLES)[number]): string {
  if (item.kind === "reflective") return item.coverMotif ?? "lighthouse";
  return item.coverData?.kind ?? "steps";
}

async function bootstrap(): Promise<void> {
  if (!process.env.DATABASE_URL) return;

  for (const statement of SCHEMA_STATEMENTS) {
    await db.execute(statement);
  }

  const countRows = await db.execute<{ n: number }>(
    sql`select count(*)::int as n from articles`,
  );
  const count = (countRows as unknown as { rows?: { n: number }[] }).rows?.[0]?.n ?? 0;
  if (count > 0) return;

  // One batched, idempotent insert keeps cold starts fast. Covers are rendered
  // on demand by /api/covers/[articleId] and by the posting pipeline.
  await db
    .insert(articles)
    .values(
      ALL_ARTICLES.map((item) => ({
        slug: item.slug,
        title: item.title,
        body: item.body,
        category: item.category,
        kind: item.kind,
        hashtags: item.hashtags.slice(0, 3),
        sources: item.sources,
        status: "draft",
        batch: item.batch,
        wordCount: countWords(item.body),
        coverMotif: defaultMotif(item),
        coverData: item.coverData ?? null,
        coverVariant: variantFor(item.slug),
      })),
    )
    .onConflictDoNothing();
}

/**
 * Runs once per server process and caches the in-flight promise so concurrent
 * cold-start requests do not race to create tables or import the manuscript.
 */
export function ensureDatabaseReady(): Promise<void> {
  if (!globalForBootstrap.__squareIlmiahBootstrap) {
    globalForBootstrap.__squareIlmiahBootstrap = bootstrap().catch((error) => {
      globalForBootstrap.__squareIlmiahBootstrap = undefined;
      throw error;
    });
  }
  return globalForBootstrap.__squareIlmiahBootstrap;
}
