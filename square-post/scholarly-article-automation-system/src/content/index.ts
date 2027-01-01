import { batch01 } from "./batch-01";
import { batch02 } from "./batch-02";
import { batch03 } from "./batch-03";
import { batch04 } from "./batch-04";
import { batch05 } from "./batch-05";
import { batch06 } from "./batch-06";
import { batch07 } from "./batch-07";
import { batch08 } from "./batch-08";
import { batch09 } from "./batch-09";
import { batch10 } from "./batch-10";
import { CODAS_1 } from "./codas-1";
import type { ContentBatch } from "./types";

/** Closing paragraphs appended to articles whose draft fell under 400 words. */
const CODAS: Record<string, string> = { ...CODAS_1 };

export const CONTENT_BATCHES: ContentBatch[] = [
  batch01,
  batch02,
  batch03,
  batch04,
  batch05,
  batch06,
  batch07,
  batch08,
  batch09,
  batch10,
];

export const ALL_ARTICLES = CONTENT_BATCHES.flatMap((batch) =>
  batch.articles.map((article) => {
    const coda = CODAS[article.slug];
    return {
      ...article,
      body: coda ? `${article.body}\n\n${coda}` : article.body,
      batch: batch.batch,
    };
  }),
);

export function findContent(slug: string) {
  return ALL_ARTICLES.find((a) => a.slug === slug) ?? null;
}
