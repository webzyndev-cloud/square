"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Cover } from "@/components/Cover";
import { CATEGORIES, CATEGORY_META, KINDS, REFLECTIVE_MOTIFS, STATUS_META, TYPE_LABEL } from "@/lib/presentation";
import type { Status } from "@/lib/presentation";

export type EditorSource = { title: string; url?: string; note?: string; checked: boolean };

export type EditorArticle = {
  id: number;
  slug: string;
  title: string;
  body: string;
  category: string;
  kind: string;
  hashtags: string[];
  sources: EditorSource[];
  coverMotif: string;
  coverVersion: number | null;
  coverSource: string | null;
  status: string;
  posted: boolean;
  lastError: string | null;
};

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function EditorForm({ article }: { article: EditorArticle }) {
  const router = useRouter();
  const [title, setTitle] = useState(article.title);
  const [body, setBody] = useState(article.body);
  const [category, setCategory] = useState(article.category);
  const [kind, setKind] = useState(article.kind);
  const [hashtags, setHashtags] = useState(article.hashtags.join(" "));
  const [sources, setSources] = useState<EditorSource[]>(
    article.sources.length ? article.sources : [{ title: "", url: "", note: "", checked: false }],
  );
  const [coverMotif, setCoverMotif] = useState(article.coverMotif);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: "ok" | "error" | "warn"; text: string; details?: string[] } | null>(
    null,
  );

  const words = countWords(body);
  const locked = article.posted;

  async function send(label: string, url: string, method: string, payload: unknown) {
    setBusy(label);
    setMessage(null);
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as Record<string, unknown>;
      if (!res.ok || data.ok === false) {
        setMessage({
          tone: "error",
          text: String(data.error ?? `Request failed (${res.status}).`),
          details: Array.isArray(data.blockers) ? (data.blockers as string[]) : undefined,
        });
      } else {
        setMessage({ tone: "ok", text: "Saved." });
      }
      router.refresh();
    } catch (error) {
      setMessage({ tone: "error", text: error instanceof Error ? error.message : "Request failed." });
    } finally {
      setBusy(null);
    }
  }

  function save() {
    const tags = hashtags
      .split(/[\s,]+/)
      .map((tag) => tag.trim())
      .filter(Boolean);
    void send("save", `/api/admin/articles/${article.id}`, "PATCH", {
      title,
      body,
      category,
      kind,
      hashtags: tags,
      sources: sources.filter((s) => s.title.trim()),
      coverMotif,
    });
  }

  function action(name: string, label: string) {
    void send(label, `/api/admin/articles/${article.id}`, "POST", { action: name });
  }

  const fieldClass =
    "w-full rounded-lg border border-cream/15 bg-ink-900/70 px-3 py-2 text-sm outline-none focus:border-amber-300/50 disabled:opacity-60";

  return (
    <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2.5 py-1 text-[11px] uppercase tracking-wider ${STATUS_META[article.status as Status]?.tone ?? ""}`}>
            {STATUS_META[article.status as Status]?.label ?? article.status}
          </span>
          <span className="text-xs text-muted">
            {article.slug} · {words} words · {sources.filter((s) => s.title.trim()).length} source(s)
          </span>
        </div>

        {message && (
          <div
            className={`rounded-xl border p-3 text-sm ${
              message.tone === "ok"
                ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-100"
                : message.tone === "warn"
                  ? "border-amber-400/30 bg-amber-500/10 text-amber-100"
                  : "border-rose-400/30 bg-rose-500/10 text-rose-100"
            }`}
          >
            <p>{message.text}</p>
            {message.details && (
              <ul className="mt-2 list-inside list-disc text-xs">
                {message.details.map((detail, index) => (
                  <li key={index}>{detail}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <label className="block">
          <span className="text-[11px] uppercase tracking-[0.2em] text-muted">Title</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            disabled={locked}
            className={`mt-1 ${fieldClass}`}
          />
        </label>

        <label className="block">
          <span className="text-[11px] uppercase tracking-[0.2em] text-muted">
            Body — paragraphs separated by a blank line ({words} words, target 400–600)
          </span>
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            disabled={locked}
            rows={26}
            className={`mt-1 ${fieldClass} font-serif leading-relaxed`}
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.2em] text-muted">Category</span>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              disabled={locked}
              className={`mt-1 ${fieldClass}`}
            >
              {CATEGORIES.map((option) => (
                <option key={option} value={option}>
                  {CATEGORY_META[option].label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.2em] text-muted">Type</span>
            <select
              value={kind}
              onChange={(event) => setKind(event.target.value)}
              disabled={locked}
              className={`mt-1 ${fieldClass}`}
            >
              {KINDS.map((option) => (
                <option key={option} value={option}>
                  {TYPE_LABEL[option]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block">
          <span className="text-[11px] uppercase tracking-[0.2em] text-muted">
            Hashtags / cashtags (max 3, space separated)
          </span>
          <input
            value={hashtags}
            onChange={(event) => setHashtags(event.target.value)}
            disabled={locked}
            className={`mt-1 ${fieldClass} font-mono`}
          />
        </label>

        <div>
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-[0.2em] text-muted">Sources</span>
            {!locked && (
              <button
                type="button"
                onClick={() =>
                  setSources([...sources, { title: "", url: "", note: "", checked: false }])
                }
                className="rounded-md border border-cream/20 px-2.5 py-1 text-xs text-cream/80 hover:bg-cream/10"
              >
                Add source
              </button>
            )}
          </div>
          <ul className="mt-2 space-y-3">
            {sources.map((source, index) => (
              <li key={index} className="rounded-xl border border-cream/10 bg-ink-900/50 p-3">
                <input
                  value={source.title}
                  onChange={(event) => {
                    const next = [...sources];
                    next[index] = { ...source, title: event.target.value };
                    setSources(next);
                  }}
                  disabled={locked}
                  placeholder="Title / citation"
                  className={fieldClass}
                />
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <input
                    value={source.url ?? ""}
                    onChange={(event) => {
                      const next = [...sources];
                      next[index] = { ...source, url: event.target.value };
                      setSources(next);
                    }}
                    disabled={locked}
                    placeholder="https://…"
                    className={`${fieldClass} font-mono text-xs`}
                  />
                  <input
                    value={source.note ?? ""}
                    onChange={(event) => {
                      const next = [...sources];
                      next[index] = { ...source, note: event.target.value };
                      setSources(next);
                    }}
                    disabled={locked}
                    placeholder="What you checked in it"
                    className={fieldClass}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <label className="flex items-center gap-2 text-cream/80">
                    <input
                      type="checkbox"
                      checked={source.checked}
                      onChange={(event) => {
                        const next = [...sources];
                        next[index] = { ...source, checked: event.target.checked };
                        setSources(next);
                      }}
                      disabled={locked}
                    />
                    I opened and checked this source
                  </label>
                  {!locked && sources.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setSources(sources.filter((_, i) => i !== index))}
                      className="text-muted underline hover:text-rose-200"
                    >
                      remove
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={save}
            disabled={locked || Boolean(busy)}
            className="rounded-lg bg-amber-300/90 px-4 py-2 text-sm font-semibold text-ink-950 transition hover:bg-amber-200 disabled:opacity-40"
          >
            {busy === "save" ? "Saving…" : "Save changes"}
          </button>
          {!locked && article.status !== "approved" && (
            <button
              type="button"
              onClick={() => action("approve", "approve")}
              disabled={Boolean(busy)}
              className="rounded-lg border border-amber-300/40 px-4 py-2 text-sm text-amber-100 transition hover:bg-amber-300/10 disabled:opacity-40"
            >
              Approve
            </button>
          )}
          {!locked && article.status === "approved" && (
            <button
              type="button"
              onClick={() => action("pause", "pause")}
              disabled={Boolean(busy)}
              className="rounded-lg border border-cream/20 px-4 py-2 text-sm text-cream/85 transition hover:bg-cream/10 disabled:opacity-40"
            >
              Pause
            </button>
          )}
        </div>
      </div>

      <aside className="space-y-4">
        <div className="rounded-2xl border border-cream/10 bg-ink-800/40 p-4">
          <h2 className="text-[11px] uppercase tracking-[0.2em] text-muted">Cover</h2>
          <Cover articleId={article.id} version={article.coverVersion} alt={article.title} className="mt-3" />
          <label className="mt-3 block">
            <span className="text-[11px] uppercase tracking-[0.2em] text-muted">Art motif</span>
            <select
              value={coverMotif}
              onChange={(event) => setCoverMotif(event.target.value)}
              disabled={locked}
              className={`mt-1 ${fieldClass}`}
            >
              {REFLECTIVE_MOTIFS.map((motif) => (
                <option key={motif} value={motif}>
                  {motif}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => action("regenerate-cover", "cover")}
            disabled={Boolean(busy)}
            className="mt-3 w-full rounded-lg border border-cream/20 px-3 py-2 text-sm text-cream/85 transition hover:bg-cream/10 disabled:opacity-40"
          >
            {busy === "cover" ? "Rendering…" : "Regenerate cover"}
          </button>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            {article.coverSource ?? "No cover yet."} Covers are 1500×600 PNGs rendered from an SVG
            that is stored with the image. Factual covers use the article&apos;s own diagram data,
            not the art motif.
          </p>
        </div>

        {article.lastError && (
          <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-xs text-rose-100">
            <p className="text-[11px] uppercase tracking-[0.2em]">Last posting error</p>
            <p className="mt-2">{article.lastError}</p>
          </div>
        )}
      </aside>
    </div>
  );
}
