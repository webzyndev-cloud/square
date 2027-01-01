import type { ReactNode } from "react";
import { STATUS_META, type Status } from "@/lib/presentation";

export function StatusBadge({ status }: { status: string }) {
  const meta = STATUS_META[(status as Status) in STATUS_META ? (status as Status) : "draft"];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider ${meta.tone}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {meta.label}
    </span>
  );
}

export function Cover({
  articleId,
  version,
  alt,
  className = "",
}: {
  articleId: number;
  version: number | null | undefined;
  alt: string;
  className?: string;
}) {
  if (!version) {
    return (
      <div
        className={`grid aspect-[5/2] w-full place-items-center rounded-lg border border-dashed border-cream/20 bg-ink-800/60 text-xs text-muted ${className}`}
      >
        No cover yet
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/api/covers/${articleId}?v=${version}`}
      alt={alt}
      width={1500}
      height={600}
      className={`aspect-[5/2] w-full rounded-lg border border-cream/10 object-cover ${className}`}
      loading="lazy"
    />
  );
}

export function Panel({
  title,
  action,
  children,
  className = "",
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-cream/10 bg-ink-800/50 p-5 shadow-[0_18px_50px_rgba(3,8,16,0.35)] ${className}`}
    >
      {(title || action) && (
        <header className="mb-4 flex items-center justify-between gap-3">
          {title && (
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">{title}</h2>
          )}
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="rounded-xl border border-cream/10 bg-ink-900/60 px-4 py-3">
      <div className="text-[10px] uppercase tracking-[0.2em] text-muted">{label}</div>
      <div className="serif mt-1 text-2xl text-cream">{value}</div>
      {hint && <div className="mt-1 text-[11px] text-muted">{hint}</div>}
    </div>
  );
}
