"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { Cover, StatusBadge } from "@/components/Cover";
import { CATEGORY_META, STATUSES, STATUS_META, TYPE_LABEL } from "@/lib/presentation";

export type AdminRow = {
  id: number;
  slug: string;
  title: string;
  category: string;
  kind: string;
  status: string;
  wordCount: number;
  hashtags: string[];
  sourcesCount: number;
  sourcesUnchecked: number;
  coverVersion: number | null;
  postLink: string | null;
  lastError: string | null;
  updatedAt: string;
};

type Notice = { tone: "ok" | "warn" | "error"; text: string; details?: string[] };

export function AdminConsole({
  rows,
  dryRun,
  squareKeyConfigured,
  nextSlotLabel,
}: {
  rows: AdminRow[];
  dryRun: boolean;
  squareKeyConfigured: boolean;
  nextSlotLabel: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (statusFilter && row.status !== statusFilter) return false;
      if (categoryFilter && row.category !== categoryFilter) return false;
      if (!needle) return true;
      return row.title.toLowerCase().includes(needle) || row.slug.toLowerCase().includes(needle);
    });
  }, [rows, query, statusFilter, categoryFilter]);

  const allVisibleSelected = filtered.length > 0 && filtered.every((r) => selected.has(r.id));

  const refresh = () => startTransition(() => router.refresh());

  async function call(url: string, init: RequestInit, label: string) {
    setBusy(label);
    setNotice(null);
    try {
      const res = await fetch(url, {
        ...init,
        headers: { "Content-Type": "application/json", ...(init.headers ?? {}) },
      });
      const data = (await res.json()) as Record<string, unknown>;
      if (!res.ok || data.ok === false) {
        const blockers = Array.isArray(data.blockers) ? (data.blockers as string[]) : undefined;
        setNotice({
          tone: "error",
          text: String(data.error ?? `Request failed (${res.status}).`),
          details: blockers,
        });
      } else if (typeof data.message === "string") {
        setNotice({ tone: "ok", text: data.message });
      }
      refresh();
      return data;
    } catch (error) {
      setNotice({ tone: "error", text: error instanceof Error ? error.message : "Request failed." });
      return null;
    } finally {
      setBusy(null);
    }
  }

  async function rowAction(row: AdminRow, action: string) {
    const extra: Record<string, unknown> = {};
    if (action === "post") {
      if (dryRun) {
        setNotice({ tone: "warn", text: "DRY_RUN is on. Set DRY_RUN=false before a live post." });
        return;
      }
      const typed = window.prompt(
        `This publishes “${row.title}” to Binance Square right now. Type PUBLISH to continue.`,
      );
      if (typed !== "PUBLISH") return;
      extra.confirm = "PUBLISH";
    }
    const data = await call(
      `/api/admin/articles/${row.id}`,
      { method: "POST", body: JSON.stringify({ action, ...extra }) },
      `${action}-${row.id}`,
    );
    if (!data) return;
    if (action === "regenerate-cover" && data.ok) {
      setNotice({ tone: "ok", text: `Cover regenerated (version ${String(data.coverVersion)}).` });
    }
    if (action === "post" && data.ok) {
      const result = data.result as { message?: string; postLink?: string | null } | undefined;
      setNotice({ tone: "ok", text: result?.message ?? "Published." });
    }
    if (action === "approve" && data.ok) setNotice({ tone: "ok", text: `#${row.id} approved.` });
  }

  async function bulk(action: "approve" | "pause") {
    const ids = [...selected];
    if (ids.length === 0) return;
    const data = await call("/api/admin/bulk", { method: "POST", body: JSON.stringify({ ids, action }) }, `bulk-${action}`);
    if (!data) return;
    const failed = (data.results as { id: number; error?: string; blockers?: string[] }[] | undefined)?.filter(
      (r) => r.error,
    );
    setNotice({
      tone: failed && failed.length ? "warn" : "ok",
      text: `${String(data.approved ?? 0)} updated, ${String(data.failed ?? 0)} skipped.`,
      details: failed?.flatMap((r) => [`#${r.id}: ${r.error}`, ...(r.blockers ?? [])]),
    });
    setSelected(new Set());
  }

  async function syncContent() {
    const data = await call("/api/admin/sync", { method: "POST", body: JSON.stringify({ withCovers: true }) }, "sync");
    if (!data) return;
    setNotice({
      tone: "ok",
      text: `Content synced: ${String(data.inserted)} new, ${String(data.existing)} already present, ${String(
        data.coversRendered,
      )} covers rendered.`,
      details: Array.isArray(data.problems) ? (data.problems as string[]).slice(0, 6) : undefined,
    });
  }

  async function dryRunNext() {
    const data = await call("/api/admin/dry-run", { method: "POST", body: "{}" }, "dry-run");
    if (!data) return;
    const result = data.result as { message?: string; title?: string | null; preview?: unknown } | undefined;
    setNotice({ tone: "ok", text: result?.message ?? "Dry run complete." });
  }

  async function signOut() {
    await fetch("/api/admin/session", { method: "DELETE" });
    startTransition(() => {
      router.refresh();
      router.push("/admin/login");
    });
  }

  const busyLabel = busy ?? (pending ? "refreshing" : null);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={dryRunNext}
          disabled={Boolean(busy)}
          className="rounded-lg border border-amber-300/40 bg-amber-300/10 px-3 py-2 text-xs font-medium text-amber-100 transition hover:bg-amber-300/20 disabled:opacity-50"
        >
          Dry-run next slot
        </button>
        <button
          type="button"
          onClick={syncContent}
          disabled={Boolean(busy)}
          className="rounded-lg border border-cream/20 px-3 py-2 text-xs text-cream/85 transition hover:bg-cream/10 disabled:opacity-50"
        >
          Sync bundled content
        </button>
        <button
          type="button"
          onClick={signOut}
          className="rounded-lg border border-cream/15 px-3 py-2 text-xs text-muted transition hover:bg-cream/10"
        >
          Sign out
        </button>
        <span className="ml-auto text-[11px] text-muted">
          {dryRun ? "DRY_RUN on — nothing leaves the server" : "DRY_RUN off — live posting armed"} ·{" "}
          {squareKeyConfigured ? "Square key set" : "Square key missing"} · next slot {nextSlotLabel}
          {busyLabel ? ` · ${busyLabel}…` : ""}
        </span>
      </div>

      {notice && (
        <div
          className={`rounded-xl border p-4 text-sm ${
            notice.tone === "ok"
              ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-100"
              : notice.tone === "warn"
                ? "border-amber-400/30 bg-amber-500/10 text-amber-100"
                : "border-rose-400/30 bg-rose-500/10 text-rose-100"
          }`}
        >
          <p>{notice.text}</p>
          {notice.details && notice.details.length > 0 && (
            <ul className="mt-2 list-inside list-disc text-xs opacity-90">
              {notice.details.slice(0, 8).map((detail, index) => (
                <li key={index}>{detail}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search title or slug…"
          className="w-full max-w-xs rounded-lg border border-cream/15 bg-ink-900/70 px-3 py-2 text-sm outline-none placeholder:text-muted focus:border-amber-300/50"
        />
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="rounded-lg border border-cream/15 bg-ink-900/70 px-3 py-2 text-sm"
        >
          <option value="">Any status</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_META[status].label}
            </option>
          ))}
        </select>
        <select
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value)}
          className="rounded-lg border border-cream/15 bg-ink-900/70 px-3 py-2 text-sm"
        >
          <option value="">Any category</option>
          {Object.entries(CATEGORY_META).map(([key, meta]) => (
            <option key={key} value={key}>
              {meta.label}
            </option>
          ))}
        </select>
        <span className="text-xs text-muted">
          {filtered.length} of {rows.length}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-cream/10 bg-ink-900/50 p-3">
        <label className="flex items-center gap-2 text-xs text-cream/75">
          <input
            type="checkbox"
            checked={allVisibleSelected}
            onChange={(event) => {
              const next = new Set(selected);
              for (const row of filtered) {
                if (event.target.checked) next.add(row.id);
                else next.delete(row.id);
              }
              setSelected(next);
            }}
          />
          Select all shown
        </label>
        <span className="text-xs text-muted">{selected.size} selected</span>
        <button
          type="button"
          disabled={selected.size === 0 || Boolean(busy)}
          onClick={() => bulk("approve")}
          className="rounded-lg bg-amber-300/90 px-3 py-1.5 text-xs font-semibold text-ink-950 transition hover:bg-amber-200 disabled:opacity-40"
        >
          Approve selected
        </button>
        <button
          type="button"
          disabled={selected.size === 0 || Boolean(busy)}
          onClick={() => bulk("pause")}
          className="rounded-lg border border-cream/20 px-3 py-1.5 text-xs text-cream/85 transition hover:bg-cream/10 disabled:opacity-40"
        >
          Pause selected
        </button>
      </div>

      <ul className="space-y-3">
        {filtered.map((row) => {
          const meta = CATEGORY_META[row.category as keyof typeof CATEGORY_META];
          const posted = row.status === "posted";
          return (
            <li
              key={row.id}
              className="grid gap-4 rounded-2xl border border-cream/10 bg-ink-800/40 p-4 sm:grid-cols-[200px_1fr]"
            >
              <div>
                <Cover articleId={row.id} version={row.coverVersion} alt={row.title} />
                <label className="mt-2 flex items-center gap-2 text-[11px] text-muted">
                  <input
                    type="checkbox"
                    checked={selected.has(row.id)}
                    onChange={(event) => {
                      const next = new Set(selected);
                      if (event.target.checked) next.add(row.id);
                      else next.delete(row.id);
                      setSelected(next);
                    }}
                  />
                  select #{row.id}
                </label>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={row.status} />
                  <span className="text-[10px] uppercase tracking-[0.18em]" style={{ color: meta?.accent }}>
                    {meta?.label ?? row.category}
                  </span>
                  <span className="text-[11px] text-muted">
                    {TYPE_LABEL[row.kind as "reflective" | "factual"] ?? row.kind} · {row.wordCount} words ·{" "}
                    {row.sourcesCount} source{row.sourcesCount === 1 ? "" : "s"}
                    {row.sourcesUnchecked > 0 ? ` (${row.sourcesUnchecked} unchecked)` : ""} · cover v
                    {row.coverVersion ?? "—"}
                  </span>
                </div>
                <h3 className="serif mt-2 truncate text-lg text-cream">
                  <Link href={`/articles/${row.slug}`} className="hover:text-amber-100">
                    {row.title}
                  </Link>
                </h3>
                <p className="mt-1 truncate font-mono text-[11px] text-amber-200/70">
                  {row.hashtags.join("  ") || "no hashtags"}
                </p>
                {row.lastError && (
                  <p className="mt-2 rounded-lg border border-rose-400/25 bg-rose-500/10 p-2 text-[11px] text-rose-100">
                    {row.lastError}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  {!posted && row.status !== "approved" && (
                    <button
                      type="button"
                      disabled={Boolean(busy)}
                      onClick={() => rowAction(row, "approve")}
                      className="rounded-md bg-amber-300/90 px-3 py-1.5 font-semibold text-ink-950 transition hover:bg-amber-200 disabled:opacity-40"
                    >
                      Approve
                    </button>
                  )}
                  {!posted && row.status === "approved" && (
                    <button
                      type="button"
                      disabled={Boolean(busy)}
                      onClick={() => rowAction(row, "pause")}
                      className="rounded-md border border-cream/20 px-3 py-1.5 text-cream/85 transition hover:bg-cream/10 disabled:opacity-40"
                    >
                      Pause
                    </button>
                  )}
                  {!posted && (row.status === "needs-check" || row.status === "failed") && (
                    <button
                      type="button"
                      disabled={Boolean(busy)}
                      onClick={() => rowAction(row, "release")}
                      className="rounded-md border border-fuchsia-300/30 px-3 py-1.5 text-fuchsia-100 transition hover:bg-fuchsia-300/10 disabled:opacity-40"
                    >
                      Release to draft
                    </button>
                  )}
                  {row.status === "needs-check" && (
                    <button
                      type="button"
                      disabled={Boolean(busy)}
                      onClick={() => rowAction(row, "mark-posted")}
                      className="rounded-md border border-emerald-300/30 px-3 py-1.5 text-emerald-100 transition hover:bg-emerald-300/10 disabled:opacity-40"
                    >
                      Mark as posted
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={Boolean(busy)}
                    onClick={() => rowAction(row, "regenerate-cover")}
                    className="rounded-md border border-cream/20 px-3 py-1.5 text-cream/85 transition hover:bg-cream/10 disabled:opacity-40"
                  >
                    Regenerate cover
                  </button>
                  <Link
                    href={`/admin/articles/${row.id}`}
                    className="rounded-md border border-cream/20 px-3 py-1.5 text-cream/85 transition hover:bg-cream/10"
                  >
                    Edit
                  </Link>
                  <Link
                    href={`/articles/${row.slug}`}
                    className="rounded-md border border-cream/20 px-3 py-1.5 text-cream/85 transition hover:bg-cream/10"
                  >
                    Preview
                  </Link>
                  {!posted && (
                    <button
                      type="button"
                      disabled={Boolean(busy) || dryRun || !squareKeyConfigured}
                      title={
                        dryRun
                          ? "DRY_RUN is on"
                          : !squareKeyConfigured
                            ? "SQUARE_API is not set"
                            : "Publish this article now"
                      }
                      onClick={() => rowAction(row, "post")}
                      className="rounded-md border border-rose-300/30 px-3 py-1.5 text-rose-100 transition hover:bg-rose-300/10 disabled:opacity-30"
                    >
                      Post live…
                    </button>
                  )}
                  {posted && row.postLink && (
                    <a
                      href={row.postLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-md border border-emerald-300/30 px-3 py-1.5 text-emerald-100 transition hover:bg-emerald-300/10"
                    >
                      Open on Square
                    </a>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {filtered.length === 0 && (
        <p className="rounded-xl border border-dashed border-cream/15 p-8 text-center text-sm text-muted">
          No manuscripts match those filters.
        </p>
      )}
    </div>
  );
}
