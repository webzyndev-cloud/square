import Link from "next/link";
import { notFound } from "next/navigation";
import { Cover, StatusBadge } from "@/components/Cover";
import { listCoverMeta, getArticleBySlug } from "@/lib/articles";
import { isAdmin } from "@/lib/auth";
import { DIAGRAM_LABEL, MOTIF_LABEL, TYPE_LABEL, categoryMeta } from "@/lib/presentation";
import { formatMyt } from "@/lib/schedule";

export const dynamic = "force-dynamic";

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  const covers = await listCoverMeta([article.id]);
  const cover = covers.get(article.id);
  const meta = categoryMeta(article.category);
  const paragraphs = article.body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const admin = await isAdmin();
  const isFactual = article.kind === "factual";

  return (
    <main className="mx-auto max-w-4xl px-5 pb-20 pt-10 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/library" className="text-xs text-muted underline hover:text-cream">
          ← back to the library
        </Link>
        <div className="flex items-center gap-3">
          <StatusBadge status={article.status} />
          {admin && (
            <Link
              href={`/admin/articles/${article.id}`}
              className="rounded-md border border-cream/20 px-3 py-1.5 text-xs text-cream/80 transition hover:bg-cream/10"
            >
              Edit in dashboard
            </Link>
          )}
        </div>
      </div>

      <Cover
        articleId={article.id}
        version={cover?.version}
        alt={article.title}
        className="mt-6"
      />

      <header className="mt-7">
        <p className="text-[11px] uppercase tracking-[0.28em]" style={{ color: meta.accent }}>
          {meta.label} · {TYPE_LABEL[article.kind as "reflective" | "factual"] ?? article.kind} ·{" "}
          {article.wordCount} words
        </p>
        <h1 className="serif mt-3 text-3xl leading-[1.15] text-cream sm:text-4xl">{article.title}</h1>
        {article.hashtags?.length > 0 && (
          <p className="mt-4 font-mono text-sm text-amber-200/90">{article.hashtags.join("  ")}</p>
        )}
      </header>

      <article className="prose-body mt-8 text-[17px] text-cream/90">
        {paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </article>

      <section className="mt-12 rounded-2xl border border-cream/10 bg-ink-800/40 p-5">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">Sources</h2>
        <ol className="mt-3 space-y-3 text-sm">
          {(article.sources ?? []).map((source, index) => (
            <li key={index} className="text-cream/85">
              <span className="text-muted">{index + 1}.</span>{" "}
              {source.url ? (
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-cream/30 underline-offset-4 hover:text-amber-100"
                >
                  {source.title}
                </a>
              ) : (
                source.title
              )}
              {source.note && <p className="mt-1 text-xs text-muted">{source.note}</p>}
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-5 grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-cream/10 bg-ink-800/40 p-5 text-sm">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
            Cover provenance
          </h2>
          <p className="mt-3 text-cream/80">{cover?.source ?? "No cover rendered yet."}</p>
          <p className="mt-2 text-xs text-muted">{cover?.licence}</p>
          <p className="mt-3 text-xs text-muted">
            {isFactual
              ? DIAGRAM_LABEL[article.coverData?.kind ?? "steps"]
              : MOTIF_LABEL[article.coverMotif] ?? "Original illustration."}{" "}
            Rendered at {cover?.width ?? 1500}×{cover?.height ?? 600} from an SVG that is stored
            alongside the PNG.
          </p>
        </div>
        <div className="rounded-2xl border border-cream/10 bg-ink-800/40 p-5 text-sm">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">Status</h2>
          <dl className="mt-3 space-y-2 text-cream/80">
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Created</dt>
              <dd>{formatMyt(article.createdAt)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Updated</dt>
              <dd>{formatMyt(article.updatedAt)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Posted</dt>
              <dd>{formatMyt(article.postedAt)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Square link</dt>
              <dd>
                {article.postLink ? (
                  <a
                    href={article.postLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-amber-100"
                  >
                    open post
                  </a>
                ) : (
                  "—"
                )}
              </dd>
            </div>
          </dl>
          {article.lastError && (
            <p className="mt-3 rounded-lg border border-rose-400/30 bg-rose-500/10 p-3 text-xs text-rose-100">
              {article.lastError}
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
