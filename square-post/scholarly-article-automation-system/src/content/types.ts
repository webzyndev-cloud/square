import type { CoverData, SourceRef } from "@/db/schema";
import type { Category, Kind } from "@/lib/presentation";

export type ContentArticle = {
  slug: string;
  title: string;
  category: Category;
  kind: Kind;
  hashtags: string[];
  body: string;
  sources: SourceRef[];
  /** Reflective covers: which poetic motif to draw. */
  coverMotif?: string;
  /** Factual covers: the diagram and the real data it redraws. */
  coverData?: CoverData;
};

export type ContentBatch = {
  batch: number;
  label: string;
  articles: ContentArticle[];
};
