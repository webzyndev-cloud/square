"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Sign-in failed.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Could not reach the server.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto grid min-h-[70vh] max-w-md place-items-center px-5 py-14">
      <form
        onSubmit={submit}
        className="w-full rounded-2xl border border-cream/10 bg-ink-800/60 p-7 shadow-[0_24px_60px_rgba(3,8,16,0.45)]"
      >
        <p className="text-[11px] uppercase tracking-[0.3em] text-amber-200/80">Dashboard</p>
        <h1 className="serif mt-2 text-3xl text-cream">Editorial sign-in</h1>
        <p className="mt-2 text-sm text-cream/70">
          The password comes from the <code className="font-mono text-xs">ADMIN_PASSWORD</code>{" "}
          environment variable. It is never stored in the database.
        </p>
        <label className="mt-6 block text-xs uppercase tracking-[0.2em] text-muted" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          className="mt-2 w-full rounded-lg border border-cream/15 bg-ink-900/70 px-3 py-2.5 text-sm outline-none focus:border-amber-300/50"
          required
        />
        {error && (
          <p className="mt-3 rounded-lg border border-rose-400/30 bg-rose-500/10 p-3 text-xs text-rose-100">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="mt-5 w-full rounded-lg bg-amber-300/90 px-4 py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-amber-200 disabled:opacity-50"
        >
          {busy ? "Checking…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
