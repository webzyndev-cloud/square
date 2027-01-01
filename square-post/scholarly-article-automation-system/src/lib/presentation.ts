export const CATEGORIES = ["crypto", "scams", "trading", "technology"] as const;
export type Category = (typeof CATEGORIES)[number];

export const KINDS = ["reflective", "factual"] as const;
export type Kind = (typeof KINDS)[number];

export const STATUSES = [
  "draft",
  "approved",
  "posting",
  "posted",
  "failed",
  "needs-check",
] as const;
export type Status = (typeof STATUSES)[number];

export const CATEGORY_META: Record<
  Category,
  { label: string; accent: string; blurb: string }
> = {
  crypto: {
    label: "Crypto",
    accent: "#E7B45B",
    blurb: "Money, ledgers, consensus and custody.",
  },
  scams: {
    label: "Scams",
    accent: "#E2735F",
    blurb: "Fraud patterns, warning signs and public advisories.",
  },
  trading: {
    label: "Trading Education",
    accent: "#5FB9A5",
    blurb: "Risk, process and market mechanics. Education only.",
  },
  technology: {
    label: "New Technology",
    accent: "#8EA6F2",
    blurb: "Computing, energy, networks and their quiet consequences.",
  },
};

export const TYPE_LABEL: Record<Kind, string> = {
  reflective: "Reflective",
  factual: "Factual",
};

export const STATUS_META: Record<Status, { label: string; tone: string }> = {
  draft: { label: "Draft", tone: "bg-slate-700/60 text-slate-100" },
  approved: { label: "Approved", tone: "bg-amber-500/20 text-amber-200" },
  posting: { label: "Posting…", tone: "bg-sky-500/20 text-sky-200" },
  posted: { label: "Posted", tone: "bg-emerald-500/20 text-emerald-200" },
  failed: { label: "Failed", tone: "bg-rose-500/20 text-rose-200" },
  "needs-check": { label: "Needs check", tone: "bg-fuchsia-500/20 text-fuchsia-200" },
};

export const REFLECTIVE_MOTIFS = [
  "lighthouse",
  "tide",
  "scales",
  "ladder",
  "hourglass",
  "keyhole",
  "echo",
  "seeds",
  "clock",
] as const;
export type ReflectiveMotif = (typeof REFLECTIVE_MOTIFS)[number];

export const FACTUAL_DIAGRAMS = [
  "timeline",
  "bars",
  "steps",
  "layers",
  "quadrant",
  "radial",
] as const;
export type FactualDiagram = (typeof FACTUAL_DIAGRAMS)[number];

export const MOTIF_LABEL: Record<string, string> = {
  lighthouse: "Lighthouse over a sea of small lights (guidance, not a signal)",
  tide: "Tide and a small vessel (cycles, patience)",
  scales: "A scale that leans (value is a judgement)",
  ladder: "A ladder fading into fog (climbing without certainty)",
  hourglass: "An hourglass and falling grains (time as a cost)",
  keyhole: "A keyhole and escaping coins (a lock that promises too much)",
  echo: "A shape and its broken echo (copies are not the original)",
  seeds: "Seeds planted along a path (compounding, time)",
  clock: "A clock with five marked hours (a schedule, not a prediction)",
};

export const DIAGRAM_LABEL: Record<string, string> = {
  timeline: "Timeline built from the dates cited in the article",
  bars: "Bar chart built from the figures cited in the article",
  steps: "Step-by-step diagram of the described process",
  layers: "Stacked-layers diagram of the described architecture",
  quadrant: "Two-axis map of the concepts in the article",
  radial: "Concentric-rings diagram of the described system",
};

export function categoryMeta(category: string) {
  return CATEGORY_META[(category as Category) in CATEGORY_META ? (category as Category) : "crypto"];
}

export function isCategory(value: string): value is Category {
  return (CATEGORIES as readonly string[]).includes(value);
}

export function isKind(value: string): value is Kind {
  return (KINDS as readonly string[]).includes(value);
}

export function isStatus(value: string): value is Status {
  return (STATUSES as readonly string[]).includes(value);
}

export const COVER_WIDTH = 1500;
export const COVER_HEIGHT = 600;
