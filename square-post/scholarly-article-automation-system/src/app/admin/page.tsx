import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminConsole, type AdminRow } from "@/components/admin/AdminConsole";
import { Panel, Stat } from "@/components/Cover";
import {
  getStats,
  listArticles,
  listCoverMeta,
  nextQueue,
  recentLogs,
  recentRuns,
} from "@/lib/articles";
import { adminConfigured, isAdmin } from "@/lib/auth";
import { SLOTS, formatMyt } from "@/lib/schedule";
import { dryRunEnabled, maskKey, squareKeyConfigured } from "@/lib/square";

export const dynamic = "force-dynamic";

function nextSlotLabel(now = new Date()): string {
  const hour = now.getUTCHours();
  const today = SLOTS.find((slot) => slot.utcHour > hour);
  if (today) return `${today.myt} MYT (${today.key} UTC)`;
  return `${SLOTS[0].myt} MYT tomorrow (${SLOTS[0].key} UTC)`;
}

export default async function AdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");

  const [stats, articles, queue, logs, runs] = await Promise.all([
    getStats(),
    listArticles(),
    nextQueue(5),
    recentLogs(8),
    recentRuns(8),
  ]);
  const covers = await listCoverMeta(articles.map((a) => a.id));

  const rows: AdminRow[] = articles.map((article) => {
    const sources = article.sources ?? [];
    return {
      id: article.id,
      slug: article.slug,
      title: article.title,
      category: article.category,
      kind: article.kind,
      status: article.status,
      wordCount: article.wordCount,
      hashtags: article.hashtags ?? [],
      sourcesCount: sources.filter((s) => s.title).length,
      sourcesUnchecked: sources.filter((s) => s.title && !s.checked).length,
      coverVersion: covers.get(article.id)?.version ?? null,
      postLink: article.postLink,
      lastError: article.lastError,
      updatedAt: formatMyt(article.updatedAt),
    };
  });

  const byStatus = stats.byStatus;
  const keyConfigured = squareKeyConfigured();

  return (
    <main className="mx-auto max-w-7xl px-5 pb-16 pt-10 sm:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-amber-200/80">Dashboard</p>
          <h1 className="serif mt-2 text-4xl text-cream">Editorial desk</h1>
          <p className="mt-2 max-w-2xl text-sm text-cream/70">
            Review, edit, approve or pause. Approval requires a cover, at least one checked source
            and a body of 400–600 words. Posting is dry-run by default.
          </p>
        </div>
        <Link href="/library" className="text-xs text-muted underline hover:text-cream">
          view public library →
        </Link>
      </header>

      <section className="mt-8 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Stat label="Total" value={stats.total} />
        <Stat label="Draft" value={byStatus.draft ?? 0} />
        <Stat label="Approved" value={byStatus.approved ?? 0} />
        <Stat label="Posted" value={byStatus.posted ?? 0} />
        <Stat label="Failed" value={byStatus.failed ?? 0} />
        <Stat label="Needs check" value={byStatus["needs-check"] ?? 0} />
      </section>

      <section className="mt-6 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Panel title="Configuration">
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-lg border border-cream/10 bg-ink-900/60 p-3">
              <dt className="text-[11px] uppercase tracking-[0.2em] text-muted">DRY_RUN</dt>
              <dd className={`mt-1 ${dryRunEnabled() ? "text-emerald-200" : "text-rose-200"}`}>
                {dryRunEnabled() ? "true — no request is sent" : "false — live posts enabled"}
              </dd>
            </div>
            <div className="rounded-lg border border-cream/10 bg-ink-900/60 p-3">
              <dt className="text-[11px] uppercase tracking-[0.2em] text-muted">SQUARE_API</dt>
              <dd className={`mt-1 ${keyConfigured ? "text-emerald-200" : "text-amber-200"}`}>
                {keyConfigured ? `configured (${maskKey(process.env.SQUARE_API ?? "")})` : "not set"}
              </dd>
            </div>
            <div className="rounded-lg border border-cream/10 bg-ink-900/60 p-3">
              <dt className="text-[11px] uppercase tracking-[0.2em] text-muted">Next slot</dt>
              <dd className="mt-1 text-cream/85">{nextSlotLabel()}</dd>
            </div>
            <div className="rounded-lg border border-cream/10 bg-ink-900/60 p-3">
              <dt className="text-[11px] uppercase tracking-[0.2em] text-muted">Cron endpoint</dt>
              <dd className="mt-1 font-mono text-xs text-cream/85">/api/cron/post</dd>
            </div>
            <div className="rounded-lg border border-cream/10 bg-ink-900/60 p-3 sm:col-span-2">
              <dt className="text-[11px] uppercase tracking-[0.2em] text-muted">ADMIN_PASSWORD</dt>
              <dd className={`mt-1 ${adminConfigured() ? "text-emerald-200" : "text-rose-200"}`}>
                {adminConfigured() ? "set from the environment" : "not set — login disabled"}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Slots (MYT): {SLOTS.map((slot) => slot.myt).join(", ")}. Each slot posts one approved
            article, oldest first; a timeout marks the article needs-check and it is never retried
            automatically. Every attempt is written to the posting log below.
          </p>
        </Panel>

        <Panel title="Approved queue (oldest first)">
          {queue.length === 0 ? (
            <p className="text-sm text-muted">Queue is empty — approve something below.</p>
          ) : (
            <ol className="space-y-2 text-sm">
              {queue.map((article, index) => (
                <li key={article.id} className="flex items-baseline gap-3">
                  <span className="w-4 text-right text-xs text-muted">{index + 1}</span>
                  <Link
                    href={`/articles/${article.slug}`}
                    className="truncate text-cream/90 hover:text-amber-100"
                  >
                    {article.title}
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </Panel>
      </section>

      <section className="mt-8">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">Manuscripts</h2>
        <div className="mt-3">
          <AdminConsole
            rows={rows}
            dryRun={dryRunEnabled()}
            squareKeyConfigured={keyConfigured}
            nextSlotLabel={nextSlotLabel()}
          />
        </div>
      </section>

      <section className="mt-10 grid gap-5 lg:grid-cols-2">
        <Panel title="Posting log">
          {logs.length === 0 ? (
            <p className="text-sm text-muted">No attempts yet.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {logs.map((entry) => (
                <li key={entry.id} className="rounded-lg border border-cream/10 bg-ink-900/60 p-3">
                  <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.16em] text-muted">
                    <span>
                      {entry.mode} · {entry.outcome}
                      {entry.slot ? ` · ${entry.slot}` : ""}
                    </span>
                    <span>{formatMyt(entry.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-cream/80">{entry.message}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Cron runs">
          {runs.length === 0 ? (
            <p className="text-sm text-muted">No scheduled runs recorded yet.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {runs.map((run) => (
                <li key={run.id} className="rounded-lg border border-cream/10 bg-ink-900/60 p-3">
                  <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.16em] text-muted">
                    <span>
                      {run.slot} · {run.mode} · {run.outcome}
                    </span>
                    <span>{formatMyt(run.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-cream/80">{run.message ?? "—"}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </section>
    </main>
  );
}
