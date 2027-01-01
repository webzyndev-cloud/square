import Link from "next/link";
import { Cover, StatusBadge } from "@/components/Cover";
import { listArticles, listCoverMeta } from "@/lib/articles";
import { CATEGORIES, CATEGORY_META, STATUSES, STATUS_META, TYPE_LABEL, categoryMeta } from "@/lib/presentation";

export const dynamic = "force-dynamic";

const STATUS_FILTERS = ["all", ...STATUSES] as const;

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const category = typeof params.category === "string" ? params.category : "";
  const status = typeof params.status === "string" ? params.status : "";

  const articles = await listArticles({ q: q || undefined, category: category || undefined, status: status || undefined });
  const covers = await listCoverMeta(articles.map((a) => a.id));

  const buildHref = (next: { category?: string; status?: string; q?: string }) => {
    const sp = new URLSearchParams();
    const merged = { category, status, q, ...next };
    if (merged.q) sp.set("q", merged.q);
    if (merged.category) sp.set("category", merged.category);
    if (merged.status) sp.set("status", merged.status);
    const query = sp.toString();
    return query ? `/library?${query}` : "/library";
  };

  return (
    <main className="mx-auto max-w-7xl px-5 pb-16 pt-10 sm:px-8">
      <header className="max-w-3xl">
        <p className="text-[11px] uppercase tracking-[0.3em] text-amber-200/80">The library</p>
        <h1 className="serif mt-3 text-4xl leading-tight text-cream">
          Every manuscript, its cover, and its state
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-cream/70">
          Drafts are visible here for review. A manuscript can only be approved once it has a cover,
          at least one checked source, and a body of 400–600 words.
        </p>
      </header>

      <form action="/library" method="get" className="mt-8 flex flex-wrap items-center gap-2">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search titles and text…"
          className="w-full max-w-md rounded-lg border border-cream/15 bg-ink-800/70 px-3 py-2 text-sm text-cream outline-none placeholder:text-muted focus:border-amber-300/50 sm:w-80"
        />
        {category && <input type="hidden" name="category" value={category} />}
        {status && <input type="hidden" name="status" value={status} />}
        <button
          type="submit"
          className="rounded-lg border border-cream/20 px-4 py-2 text-sm text-cream/85 transition hover:bg-cream/10"
        >
          Search
        </button>
        {(q || category || status) && (
          <Link href="/library" className="text-xs text-muted underline hover:text-cream">
            clear filters
          </Link>
        )}
      </form>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link
          href={buildHref({ category: "" })}
          className={`rounded-full border px-3 py-1.5 text-xs transition ${
            category ? "border-cream/15 text-cream/70 hover:bg-cream/10" : "border-amber-300/50 bg-amber-300/10 text-amber-100"
          }`}
        >
          All categories
        </Link>
        {CATEGORIES.map((c) => (
          <Link
            key={c}
            href={buildHref({ category: c === category ? "" : c })}
            className={`rounded-full border px-3 py-1.5 text-xs transition ${
              category === c
                ? "border-amber-300/50 bg-amber-300/10 text-amber-100"
                : "border-cream/15 text-cream/70 hover:bg-cream/10"
            }`}
          >
            {CATEGORY_META[c].label}
          </Link>
        ))}
        <span className="mx-2 h-6 w-px bg-cream/10" />
        {STATUS_FILTERS.map((s) => (
          <Link
            key={s}
            href={buildHref({ status: s === "all" ? "" : s })}
            className={`rounded-full border px-3 py-1.5 text-xs transition ${
              (s === "all" && !status) || status === s
                ? "border-cream/40 bg-cream/10 text-cream"
                : "border-cream/15 text-cream/60 hover:bg-cream/10"
            }`}
          >
            {s === "all" ? "Any status" : STATUS_META[s].label}
          </Link>
        ))}
      </div>

      <p className="mt-6 text-xs text-muted">
        {articles.length} manuscript{articles.length === 1 ? "" : "s"}
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {articles.map((article) => {
          const meta = categoryMeta(article.category);
          return (
            <Link
              key={article.id}
              href={`/articles/${article.slug}`}
              className="group flex flex-col rounded-2xl border border-cream/10 bg-ink-800/40 p-3 transition hover:border-cream/25"
            >
              <Cover
                articleId={article.id}
                version={covers.get(article.id)?.version}
                alt={article.title}
              />
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-[10px] uppercase tracking-[0.18em]" style={{ color: meta.accent }}>
                  {meta.label}
                </span>
                <StatusBadge status={article.status} />
              </div>
              <h2 className="serif mt-2 text-lg leading-snug text-cream group-hover:text-amber-100">
                {article.title}
              </h2>
              <p className="mt-auto pt-3 text-[11px] uppercase tracking-[0.16em] text-muted">
                {TYPE_LABEL[article.kind as "reflective" | "factual"] ?? article.kind} ·{" "}
                {article.wordCount} words · {(article.sources ?? []).length} source
                {(article.sources ?? []).length === 1 ? "" : "s"}
              </p>
            </Link>
          );
        })}
      </div>

      {articles.length === 0 && (
        <p className="mt-10 rounded-xl border border-dashed border-cream/15 p-8 text-center text-sm text-muted">
          Nothing matches that search. Try clearing the filters.
        </p>
      )}
    </main>
  );
}
