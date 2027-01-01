import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Square Ilmiah — scholarship for Binance Square",
  description:
    "One hundred scholarly, philosophical articles on crypto, scams, trading education and new technology, auto-posted to Binance Square. A contribution to knowledge, not a way to earn money.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-ink-900 text-cream antialiased">
        <header className="border-b border-cream/10 bg-ink-950/60 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
            <Link href="/" className="group flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-lg border border-amber-300/40 bg-amber-300/10 text-sm font-bold text-amber-200">
                SI
              </span>
              <span className="leading-tight">
                <span className="serif block text-lg text-cream">Square Ilmiah</span>
                <span className="block text-[11px] uppercase tracking-[0.22em] text-muted">
                  knowledge, not income
                </span>
              </span>
            </Link>
            <nav className="flex items-center gap-1 text-sm">
              <Link
                href="/library"
                className="rounded-md px-3 py-2 text-cream/80 transition hover:bg-cream/10 hover:text-cream"
              >
                Library
              </Link>
              <Link
                href="/admin"
                className="rounded-md border border-cream/15 px-3 py-2 text-cream/80 transition hover:bg-cream/10 hover:text-cream"
              >
                Dashboard
              </Link>
            </nav>
          </div>
        </header>
        {children}
        <footer className="mt-16 border-t border-cream/10 px-5 py-8 text-xs text-muted sm:px-8">
          <div className="mx-auto max-w-7xl space-y-2">
            <p>
              Square Ilmiah publishes educational writing only. Nothing here is financial advice, a
              trading signal or a promise of profit.
            </p>
            <p>
              Covers are original SVG artwork (reflective pieces) or original SVG diagrams redrawn
              from cited figures (factual pieces). They are illustrations, never photographs or
              evidence.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
