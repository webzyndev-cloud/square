import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export type SourceRef = {
  title: string;
  url?: string;
  note?: string;
  /** True only when the source was actually opened and read while writing. */
  checked: boolean;
};

export type CoverDataPoint = {
  label: string;
  value?: string;
  note?: string;
};

export type CoverData = {
  /** Diagram family used for factual covers. */
  kind?: "timeline" | "bars" | "steps" | "layers" | "quadrant" | "radial";
  dataTitle?: string;
  caption?: string;
  items?: CoverDataPoint[];
  dataSource?: string;
  /** Axis labels, only used by the quadrant diagram. */
  axisX?: string;
  axisY?: string;
};

export const articles = pgTable(
  "articles",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    body: text("body").notNull(),
    /** crypto | scams | trading | technology */
    category: text("category").notNull(),
    /** reflective | factual */
    kind: text("kind").notNull(),
    hashtags: jsonb("hashtags").$type<string[]>().notNull().default([]),
    sources: jsonb("sources").$type<SourceRef[]>().notNull().default([]),
    /** draft | approved | posting | posted | failed | needs-check */
    status: text("status").notNull().default("draft"),
    batch: integer("batch").notNull().default(0),
    wordCount: integer("word_count").notNull().default(0),
    /** Art motif for reflective covers, diagram kind for factual covers. */
    coverMotif: text("cover_motif").notNull().default("lighthouse"),
    coverData: jsonb("cover_data").$type<CoverData>(),
    /** Rotation offset so "regenerate" produces a different composition. */
    coverVariant: integer("cover_variant").notNull().default(0),
    editorNote: text("editor_note"),
    postId: text("post_id"),
    postLink: text("post_link"),
    postedAt: timestamp("posted_at", { withTimezone: true }),
    postingStartedAt: timestamp("posting_started_at", { withTimezone: true }),
    lastError: text("last_error"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("articles_status_idx").on(table.status),
    index("articles_category_idx").on(table.category),
  ],
);

export const coverImages = pgTable(
  "cover_images",
  {
    id: serial("id").primaryKey(),
    articleId: integer("article_id")
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    mimeType: text("mime_type").notNull().default("image/png"),
    /** Source SVG, kept so every cover is reproducible and auditable. */
    svg: text("svg").notNull(),
    /** Base64 PNG payload (no data: prefix). Stored in Postgres, never on disk. */
    imageBase64: text("image_base64").notNull(),
    /** Provenance. Never claim an illustration is a photograph. */
    source: text("source").notNull(),
    licence: text("licence").notNull(),
    generator: text("generator").notNull().default("src/lib/cover.ts"),
    version: integer("version").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("cover_images_article_idx").on(table.articleId)],
);

export const postLogs = pgTable(
  "post_logs",
  {
    id: serial("id").primaryKey(),
    articleId: integer("article_id").references(() => articles.id, {
      onDelete: "set null",
    }),
    slot: text("slot"),
    /** dry-run | live | skipped | error */
    mode: text("mode").notNull(),
    outcome: text("outcome").notNull(),
    message: text("message"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("post_logs_article_idx").on(table.articleId)],
);

export const cronRuns = pgTable("cron_runs", {
  id: serial("id").primaryKey(),
  slot: text("slot").notNull(),
  /** 2026-01-01T00:00 style key in Malaysia time, so one slot runs once per day. */
  slotKey: text("slot_key").notNull().unique(),
  mode: text("mode").notNull(),
  outcome: text("outcome").notNull(),
  articleId: integer("article_id"),
  message: text("message"),
  dryRun: boolean("dry_run").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type ArticleRow = typeof articles.$inferSelect;
export type NewArticleRow = typeof articles.$inferInsert;
export type CoverImageRow = typeof coverImages.$inferSelect;
export type PostLogRow = typeof postLogs.$inferSelect;
export type CronRunRow = typeof cronRuns.$inferSelect;
