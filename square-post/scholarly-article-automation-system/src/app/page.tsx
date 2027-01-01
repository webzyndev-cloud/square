import Link from "next/link";
import { Cover, Panel, Stat } from "@/components/Cover";
import { getStats, listArticles, listCoverMeta } from "@/lib/articles";
import {
  CATEGORIES,
  CATEGORY_META,
  categoryMeta,
  TYPE_LABEL,
} from "@/lib/presentation";
import { SLOTS, slotLabel } from "@/lib/schedule";
import { dryRunEnabled, squareKeyConfigured } from "@/lib/square";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [stats, articles] = await Promise.all([getStats(), listArticles()]);
  const covers = await listCoverMeta(articles.map((a) => a.id));
  const featured = articles[0] ?? null;
  const posted = articles
    .filter((a) => a.status === "posted")
    .sort((a, b) => (b.postedAt?.getTime() ?? 0) - (a.postedAt?.getTime() ?? 0))
    .slice(0, 3);
  const queued = articles.filter((a) => a.status === "approved").slice(0, 5);

  return (
    <main className="mx-auto max-w-7xl px-5 pb-16 pt-10 sm:px-8">
      <section className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-amber-200/80">
            Square Ilmiah · a contribution, not a business
          </p>
          <h1 className="serif mt-4 text-4xl leading-[1.08] text-cream sm:text-5xl lg:text-[3.4rem]">
            One hundred essays for Binance Square, written so that anyone can check them.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-cream/75">
            Twenty-five pieces each on crypto, scams, trading education and new technology. Every
            article is scholarly in habit and plain in language: 400–600 words, a few real sources,
            an honest cover. Five slots a day publish one approved essay each, oldest first. Nothing
            is approved without a cover and sources, and nothing is sent until you say so.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/library"
              className="rounded-lg bg-amber-300/90 px-5 py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-amber-200"
            >
              Read the library
            </Link>
            <Link
              href="/admin"
              className="rounded-lg border border-cream/20 px-5 py-2.5 text-sm text-cream/85 transition hover:bg-cream/10"
            >
              Open the dashboard
            </Link>
          </div>
          <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-xs text-muted">
            <div>
              <dt className="uppercase tracking-[0.2em]">Dry run</dt>
              <dd className="mt-1 text-sm text-cream/85">
                {dryRunEnabled() ? "On — nothing is published" : "Off — live posting armed"}
              </dd>
            </div>
            <div>
              <dt className="uppercase tracking-[0.2em]">Square key</dt>
              <dd className="mt-1 text-sm text-cream/85">
                {squareKeyConfigured() ? "Configured server-side" : "Not configured yet"}
              </dd>
            </div>
            <div>
              <dt className="uppercase tracking-[0.2em]">Schedule</dt>
              <dd className="mt-1 text-sm text-cream/85">08:00 · 11:00 · 14:00 · 17:00 · 20:00 MYT</dd>
            </div>
          </dl>
        </div>

        {featured && (
          <Link
            href={`/articles/${featured.slug}`}
            className="group rounded-2xl border border-cream/10 bg-ink-800/50 p-4 transition hover:border-amber-300/40"
          >
            <Cover
              articleId={featured.id}
              version={covers.get(featured.id)?.version}
              alt={featured.title}
            />
            <div className="mt-4 flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-muted">
              <span style={{ color: categoryMeta(featured.category).accent }}>
                {categoryMeta(featured.category).label}
              </span>
              <span>·</span>
              <span>{TYPE_LABEL[featured.kind as "reflective" | "factual"] ?? featured.kind}</span>
              <span>·</span>
              <span>{featured.wordCount} words</span>
            </div>
            <h2 className="serif mt-2 text-2xl leading-snug text-cream group-hover:text-amber-100">
              {featured.title}
            </h2>
            <p className="mt-2 text-sm text-cream/65">
              {covers.get(featured.id)?.source.slice(0, 120)}…
            </p>
          </Link>
        )}
      </section>

      <section className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Articles" value={stats.total} hint="target: 100 (25 per category)" />
        <Stat label="Posted" value={stats.byStatus.posted ?? 0} hint="live on Binance Square" />
        <Stat label="Approved queue" value={stats.queued} hint="oldest first, one per slot" />
        <Stat
          label="Drafts"
          value={stats.byStatus.draft ?? 0}
          hint="waiting for cover + sources check"
        />
      </section>

      <section className="mt-10 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="The four rooms">
          <div className="grid gap-3 sm:grid-cols-2">
            {CATEGORIES.map((category) => {
              const meta = CATEGORY_META[category];
              return (
                <Link
                  key={category}
                  href={`/library?category=${category}`}
                  className="rounded-xl border border-cream/10 bg-ink-900/60 p-4 transition hover:border-cream/25"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="serif text-lg" style={{ color: meta.accent }}>
                      {meta.label}
                    </span>
                    <span className="text-xs text-muted">{stats.byCategory[category] ?? 0} / 25</span>
                  </div>
                  <p className="mt-2 text-sm text-cream/65">{meta.blurb}</p>
                </Link>
              );
            })}
          </div>
        </Panel>

        <Panel title="Posting slots (Malaysia time)">
          <ul className="space-y-2 text-sm">
            {SLOTS.map((slot) => (
              <li
                key={slot.key}
                className="flex items-center justify-between rounded-lg border border-cream/10 bg-ink-900/60 px-3 py-2"
              >
                <span className="serif text-cream">{slot.myt}</span>
                <span className="text-xs text-muted">{slot.key} UTC</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            One approved article per slot, oldest first; an empty queue means the slot is skipped.
            An article is never posted twice. On a timeout the article becomes{" "}
            <span className="text-fuchsia-200">needs-check</span> and is not retried automatically.
          </p>
        </Panel>
      </section>

      {(posted.length > 0 || queued.length > 0) && (
        <section className="mt-10 grid gap-5 lg:grid-cols-2">
          <Panel title="Published">
            {posted.length === 0 ? (
              <p className="text-sm text-muted">
                Nothing published yet. Posting stays in dry-run until you turn it off.
              </p>
            ) : (
              <ul className="space-y-3">
                {posted.map((article) => (
                  <li key={article.id} className="flex gap-3">
                    <div className="w-32 shrink-0">
                      <Cover
                        articleId={article.id}
                        version={covers.get(article.id)?.version}
                        alt={article.title}
                      />
                    </div>
                    <div>
                      <Link
                        href={`/articles/${article.slug}`}
                        className="serif text-cream hover:text-amber-100"
                      >
                        {article.title}
                      </Link>
                      <p className="text-xs text-muted">
                        {categoryMeta(article.category).label} ·{" "}
                        {article.postLink ? "link on file" : "no link returned"}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="Next in the queue">
            {queued.length === 0 ? (
              <p className="text-sm text-muted">
                No approved articles yet. Approve one from the dashboard to fill the next slot.
              </p>
            ) : (
              <ol className="space-y-3">
                {queued.map((article, index) => (
                  <li key={article.id} className="flex items-baseline gap-3 text-sm">
                    <span className="w-5 text-right text-xs text-muted">{index + 1}</span>
                    <Link href={`/articles/${article.slug}`} className="text-cream/90 hover:text-amber-100">
                      {article.title}
                    </Link>
                  </li>
                ))}
              </ol>
            )}
            <p className="mt-4 text-xs text-muted">
              Slots: {SLOTS.map((s) => slotLabel(s)).join(" · ")}
            </p>
          </Panel>
        </section>
      )}
    </main>
  );
}
