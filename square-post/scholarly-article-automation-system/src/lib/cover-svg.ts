import type { CoverData, CoverDataPoint } from "@/db/schema";
import { COVER_HEIGHT, COVER_WIDTH, categoryMeta } from "./presentation";

const INK_TOP = "#0B1422";
const INK_BOTTOM = "#16283F";
const CREAM = "#F3EDE2";
const MUTED = "#93A3BB";

const SERIF = "DejaVu Serif, Georgia, 'Times New Roman', serif";
const SANS = "DejaVu Sans, Helvetica, Arial, sans-serif";
const MONO = "DejaVu Sans Mono, 'Courier New', monospace";

export type CoverSpec = {
  title: string;
  category: string;
  kind: string;
  slug: string;
  hashtags: string[];
  wordCount: number;
  motif: string;
  variant: number;
  data?: CoverData | null;
};

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function hashString(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function charFactor(ch: string, family: "serif" | "sans" | "mono"): number {
  if (family === "mono") return 0.62;
  let f: number;
  if (ch === " ") f = 0.28;
  else if ("iIl.,:;!'|".includes(ch)) f = 0.3;
  else if ("fjrt()[]/-".includes(ch)) f = 0.38;
  else if ("mwMW@".includes(ch)) f = 0.95;
  else if (ch >= "A" && ch <= "Z") f = 0.7;
  else if (ch >= "0" && ch <= "9") f = 0.56;
  else f = 0.53;
  return family === "serif" ? f : f * 0.93;
}

/**
 * Calibration multipliers measured against real DejaVu renders with sharp:
 * the per-character estimate above is deliberately crude, so each family and
 * weight is corrected to the width the rasteriser actually produces.
 */
const WIDTH_CALIBRATION: Record<string, number> = {
  "serif:n": 1.109,
  "serif:b": 1.24,
  "sans:n": 1.159,
  "sans:b": 1.33,
  "mono:n": 0.96,
  "mono:b": 0.99,
};

export function measureText(
  text: string,
  fontSize: number,
  family: "serif" | "sans" | "mono" = "sans",
  bold = false,
): number {
  let w = 0;
  for (const ch of text) w += charFactor(ch, family);
  const cal = WIDTH_CALIBRATION[`${family}:${bold ? "b" : "n"}`] ?? 1.16;
  return w * fontSize * cal;
}

export function wrapText(
  text: string,
  maxWidth: number,
  fontSize: number,
  family: "serif" | "sans" | "mono" = "sans",
  maxLines = 4,
  bold = false,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (measureText(candidate, fontSize, family, bold) <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = `${kept[maxLines - 1].slice(0, Math.max(0, kept[maxLines - 1].length - 1))}…`;
    return kept;
  }
  return lines;
}

function truncate(
  text: string,
  maxWidth: number,
  fontSize: number,
  family: "serif" | "sans" | "mono" = "sans",
  bold = false,
): string {
  if (measureText(text, fontSize, family, bold) <= maxWidth) return text;
  let out = text;
  while (out.length > 4 && measureText(`${out}…`, fontSize, family, bold) > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out.trim()}…`;
}

type Art = { cx: number; cy: number; accent: string; variant: number; seed: number };

function wavePath(x0: number, x1: number, y: number, amp: number, periods: number): string {
  const seg = (x1 - x0) / (periods * 2);
  let d = `M ${x0} ${y}`;
  for (let i = 0; i < periods * 2; i += 1) {
    const ctrlY = i % 2 === 0 ? y - amp : y + amp;
    d += ` Q ${x0 + seg * i + seg / 2} ${ctrlY} ${x0 + seg * (i + 1)} ${y}`;
  }
  return d;
}

function stars(seed: number, cx: number, cy: number, count: number): string {
  let out = "";
  let s = seed || 7;
  for (let i = 0; i < count; i += 1) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const x = cx - 220 + (s % 440);
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const y = cy - 210 + (s % 150);
    const r = 1.2 + ((s % 5) / 5) * 1.6;
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${CREAM}" opacity="0.4"/>`;
  }
  return out;
}

/* ------------------------------- reflective art ------------------------------ */

function artLighthouse(a: Art): string {
  const { cx, cy, accent } = a;
  const hz = cy + 90;
  const lean = ((a.variant % 3) - 1) * 3;
  return `
    ${stars(a.seed, cx, cy, 14)}
    <polygon points="${cx},${cy - 88} ${cx - 250},${cy - 160} ${cx - 250},${cy - 20}" fill="${accent}" opacity="0.09"/>
    <polygon points="${cx},${cy - 88} ${cx + 250},${cy - 160} ${cx + 250},${cy - 20}" fill="${accent}" opacity="0.07"/>
    <g transform="rotate(${lean} ${cx} ${hz})">
      <path d="M ${cx - 30} ${hz} L ${cx - 16} ${cy - 56} L ${cx + 16} ${cy - 56} L ${cx + 30} ${hz} Z" fill="${CREAM}" opacity="0.9"/>
      <rect x="${cx - 34}" y="${cy - 104}" width="68" height="14" fill="${CREAM}" opacity="0.55"/>
      <rect x="${cx - 17}" y="${cy - 90}" width="34" height="30" fill="${accent}"/>
      <path d="M ${cx - 25} ${cy - 104} L ${cx} ${cy - 132} L ${cx + 25} ${cy - 104} Z" fill="${accent}" opacity="0.85"/>
      <circle cx="${cx}" cy="${cy - 75}" r="52" fill="${accent}" opacity="0.14"/>
      <rect x="${cx - 26}" y="${cy + 26}" width="52" height="10" fill="${accent}" opacity="0.35"/>
    </g>
    <line x1="${cx - 250}" y1="${hz}" x2="${cx + 250}" y2="${hz}" stroke="${MUTED}" stroke-width="1.5" opacity="0.55"/>
    <path d="${wavePath(cx - 250, cx + 250, hz + 26, 12, 5)}" fill="none" stroke="${MUTED}" stroke-width="2" opacity="0.45"/>
    <path d="${wavePath(cx - 250, cx + 250, hz + 62, 16, 4)}" fill="none" stroke="${MUTED}" stroke-width="2" opacity="0.3"/>
    <path d="${wavePath(cx - 250, cx + 250, hz + 104, 14, 3)}" fill="none" stroke="${MUTED}" stroke-width="2" opacity="0.18"/>`;
}

function artTide(a: Art): string {
  const { cx, cy, accent } = a;
  const drift = ((a.variant % 4) - 1.5) * 14;
  return `
    ${stars(a.seed, cx, cy, 8)}
    <circle cx="${cx + 130}" cy="${cy - 120}" r="74" fill="${accent}" opacity="0.08"/>
    <circle cx="${cx + 130}" cy="${cy - 120}" r="46" fill="${CREAM}" opacity="0.85"/>
    <g transform="translate(${drift} 0)">
      <path d="M ${cx - 52} ${cy + 34} L ${cx + 62} ${cy + 34} L ${cx + 40} ${cy + 62} L ${cx - 32} ${cy + 62} Z" fill="${CREAM}" opacity="0.9"/>
      <line x1="${cx + 4}" y1="${cy + 34}" x2="${cx + 4}" y2="${cy - 96}" stroke="${CREAM}" stroke-width="3" opacity="0.75"/>
      <path d="M ${cx + 8} ${cy - 92} L ${cx + 78} ${cy + 16} L ${cx + 8} ${cy + 16} Z" fill="${accent}" opacity="0.85"/>
    </g>
    <path d="${wavePath(cx - 250, cx + 250, cy + 90, 16, 4)}" fill="none" stroke="${CREAM}" stroke-width="2" opacity="0.35"/>
    <path d="${wavePath(cx - 250, cx + 250, cy + 134, 20, 3)}" fill="none" stroke="${accent}" stroke-width="2" opacity="0.4"/>
    <path d="${wavePath(cx - 250, cx + 250, cy + 184, 16, 2)}" fill="none" stroke="${MUTED}" stroke-width="2" opacity="0.25"/>`;
}

function artScales(a: Art): string {
  const { cx, cy, accent } = a;
  const angle = [-9, 6, -5, 11][a.variant % 4];
  const pan = (side: number, coins: number) => {
    const x = side * 150;
    let s = `<line x1="${x}" y1="0" x2="${x - 42}" y2="86" stroke="${MUTED}" stroke-width="2" opacity="0.7"/>`;
    s += `<line x1="${x}" y1="0" x2="${x + 42}" y2="86" stroke="${MUTED}" stroke-width="2" opacity="0.7"/>`;
    s += `<path d="M ${x - 54} 86 Q ${x} 132 ${x + 54} 86 Z" fill="${CREAM}" opacity="0.22" stroke="${CREAM}" stroke-width="2"/>`;
    for (let i = 0; i < coins; i += 1) {
      s += `<circle cx="${x - 26 + i * 26}" cy="${76 - (i % 2) * 16}" r="10" fill="${accent}" opacity="${0.9 - i * 0.08}"/>`;
    }
    return s;
  };
  return `
    <rect x="${cx - 84}" y="${cy + 158}" width="168" height="14" rx="4" fill="${CREAM}" opacity="0.5"/>
    <rect x="${cx - 6}" y="${cy - 86}" width="12" height="244" fill="${CREAM}" opacity="0.7"/>
    <circle cx="${cx}" cy="${cy - 86}" r="14" fill="${accent}"/>
    <g transform="translate(${cx} ${cy - 86}) rotate(${angle})">
      <line x1="-172" y1="0" x2="172" y2="0" stroke="${CREAM}" stroke-width="7" stroke-linecap="round" opacity="0.85"/>
      ${pan(-1, 3)}
      ${pan(1, 1)}
    </g>
    <line x1="${cx - 230}" y1="${cy + 196}" x2="${cx + 230}" y2="${cy + 196}" stroke="${MUTED}" stroke-width="1.5" opacity="0.4"/>
    ${stars(a.seed, cx, cy, 6)}`;
}

function artLadder(a: Art): string {
  const { cx, cy, accent } = a;
  const lean = ((a.variant % 4) - 1.5) * 16;
  const bottomY = cy + 196;
  const topY = cy - 190;
  const leftBottom = [cx - 86, bottomY];
  const rightBottom = [cx - 44, bottomY];
  const leftTop = [cx - 34 + lean, topY];
  const rightTop = [cx + 8 + lean, topY];
  const lerp = (p: number[], q: number[], t: number) => [
    p[0] + (q[0] - p[0]) * t,
    p[1] + (q[1] - p[1]) * t,
  ];
  let rungs = "";
  for (let i = 0; i < 11; i += 1) {
    const t = 0.06 + i * 0.088;
    const l = lerp(leftBottom, leftTop, t);
    const r = lerp(rightBottom, rightTop, t);
    rungs += `<line x1="${l[0].toFixed(1)}" y1="${l[1].toFixed(1)}" x2="${r[0].toFixed(1)}" y2="${r[1].toFixed(1)}" stroke="${CREAM}" stroke-width="6" stroke-linecap="round" opacity="${(0.95 - t * 0.85).toFixed(2)}"/>`;
  }
  return `
    ${stars(a.seed, cx, cy, 10)}
    <line x1="${leftBottom[0]}" y1="${bottomY}" x2="${leftTop[0]}" y2="${topY}" stroke="${CREAM}" stroke-width="8" stroke-linecap="round" opacity="0.85"/>
    <line x1="${rightBottom[0]}" y1="${bottomY}" x2="${rightTop[0]}" y2="${topY}" stroke="${CREAM}" stroke-width="8" stroke-linecap="round" opacity="0.85"/>
    ${rungs}
    <ellipse cx="${cx}" cy="${cy + 108}" rx="250" ry="30" fill="${CREAM}" opacity="0.05"/>
    <ellipse cx="${cx - 60}" cy="${cy + 40}" rx="230" ry="24" fill="${CREAM}" opacity="0.04"/>
    <circle cx="${cx - 190}" cy="${cy - 120}" r="26" fill="${accent}" opacity="0.14"/>
    <circle cx="${cx - 190}" cy="${cy - 120}" r="7" fill="${accent}" opacity="0.8"/>`;
}

function artHourglass(a: Art): string {
  const { cx, cy, accent } = a;
  const top = cy - 190;
  const bottom = cy + 190;
  const sandLevel = [0.42, 0.55, 0.3][a.variant % 3];
  return `
    ${stars(a.seed, cx, cy, 6)}
    <rect x="${cx - 128}" y="${top - 14}" width="256" height="14" rx="4" fill="${CREAM}" opacity="0.75"/>
    <rect x="${cx - 128}" y="${bottom}" width="256" height="14" rx="4" fill="${CREAM}" opacity="0.75"/>
    <path d="M ${cx - 100} ${top} L ${cx + 100} ${top} L ${cx + 12} ${cy} L ${cx + 100} ${bottom} L ${cx - 100} ${bottom} L ${cx - 12} ${cy} Z" fill="none" stroke="${CREAM}" stroke-width="2.5" opacity="0.4"/>
    <path d="M ${cx - 88} ${top + 20} L ${cx + 88} ${top + 20} L ${cx + 8} ${cy - 10} L ${cx - 8} ${cy - 10} Z" fill="${accent}" opacity="${sandLevel.toFixed(2)}"/>
    <path d="M ${cx - 74} ${bottom - 14} L ${cx + 74} ${bottom - 14} L ${cx + 30} ${cy + 96} L ${cx - 30} ${cy + 96} Z" fill="${accent}" opacity="0.75"/>
    <line x1="${cx}" y1="${cy - 6}" x2="${cx}" y2="${cy + 96}" stroke="${accent}" stroke-width="3" opacity="0.6" stroke-dasharray="5 9"/>
    <circle cx="${cx}" cy="${cy + 30}" r="4" fill="${accent}"/>
    <circle cx="${cx - 4}" cy="${cy + 62}" r="3.4" fill="${accent}" opacity="0.8"/>
    <circle cx="${cx + 5}" cy="${cy - 30}" r="3" fill="${accent}" opacity="0.7"/>`;
}

function artKeyhole(a: Art): string {
  const { cx, cy, accent } = a;
  const drift = (a.variant % 3) * 18;
  let ticks = "";
  for (let i = 0; i < 24; i += 1) {
    const ang = (Math.PI * 2 * i) / 24;
    const inner = 158;
    const outer = i % 3 === 0 ? 186 : 172;
    ticks += `<line x1="${(cx + Math.cos(ang) * inner).toFixed(1)}" y1="${(cy + Math.sin(ang) * inner).toFixed(1)}" x2="${(cx + Math.cos(ang) * outer).toFixed(1)}" y2="${(cy + Math.sin(ang) * outer).toFixed(1)}" stroke="${MUTED}" stroke-width="2" opacity="0.4"/>`;
  }
  return `
    ${ticks}
    <circle cx="${cx}" cy="${cy}" r="148" fill="${CREAM}" opacity="0.10"/>
    <circle cx="${cx}" cy="${cy}" r="148" fill="none" stroke="${accent}" stroke-width="2" opacity="0.45"/>
    <path d="M ${cx} ${cy - 74} a 44 44 0 1 1 0.1 0 Z M ${cx - 30} ${cy - 22} L ${cx + 30} ${cy - 22} L ${cx + 52} ${cy + 108} L ${cx - 52} ${cy + 108} Z" fill="${INK_TOP}" opacity="0.92"/>
    <circle cx="${cx}" cy="${cy - 46}" r="26" fill="${accent}" opacity="0.9"/>
    <rect x="${cx - 13}" y="${cy - 30}" width="26" height="96" fill="${accent}" opacity="0.55"/>
    <circle cx="${cx + 196 + drift}" cy="${cy - 96}" r="15" fill="${accent}" opacity="0.7"/>
    <circle cx="${cx + 224 + drift}" cy="${cy - 6}" r="11" fill="${accent}" opacity="0.5"/>
    <circle cx="${cx + 204 + drift}" cy="${cy + 96}" r="8" fill="${accent}" opacity="0.35"/>
    ${stars(a.seed, cx, cy, 5)}`;
}

function artEcho(a: Art): string {
  const { cx, cy, accent } = a;
  const gap = 46 + (a.variant % 4) * 10;
  const peak = cy - 140;
  const base = cy + 60;
  return `
    <line x1="${cx}" y1="${cy - 210}" x2="${cx}" y2="${cy + 206}" stroke="${MUTED}" stroke-width="1.5" stroke-dasharray="8 12" opacity="0.55"/>
    <path d="M ${cx - gap - 190} ${base} L ${cx - gap - 92} ${peak} L ${cx - gap + 8} ${base} Z" fill="${CREAM}" opacity="0.88"/>
    <path d="M ${cx + gap - 8} ${base} L ${cx + gap + 92} ${peak} L ${cx + gap + 190} ${base} Z" fill="${accent}" opacity="0.14" stroke="${accent}" stroke-width="3" stroke-dasharray="10 8"/>
    <line x1="${cx - 250}" y1="${base}" x2="${cx + 250}" y2="${base}" stroke="${MUTED}" stroke-width="2" opacity="0.6"/>
    <circle cx="${cx - gap - 92}" cy="${peak - 46}" r="17" fill="${accent}" opacity="0.75"/>
    <circle cx="${cx + gap + 92}" cy="${peak - 46}" r="17" fill="none" stroke="${accent}" stroke-width="2" stroke-dasharray="4 6" opacity="0.7"/>
    ${stars(a.seed, cx, cy, 10)}`;
}

function artSeeds(a: Art): string {
  const { cx, cy, accent } = a;
  const x0 = cx - 226;
  const y0 = cy + 186;
  const x1 = cx + 74;
  const y1 = cy - 168;
  const ctrlX = cx + 150;
  const ctrlY = cy + 40;
  let dots = "";
  for (let i = 0; i <= 15; i += 1) {
    const t = i / 15;
    const mt = 1 - t;
    const x = mt * mt * x0 + 2 * mt * t * ctrlX + t * t * x1;
    const y = mt * mt * y0 + 2 * mt * t * ctrlY + t * t * y1;
    const r = 3 + t * 13;
    dots += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${i % 3 === 0 ? CREAM : accent}" opacity="${(0.35 + mt * 0.55).toFixed(2)}"/>`;
  }
  return `
    ${dots}
    <line x1="${cx - 250}" y1="${cy + 196}" x2="${cx + 250}" y2="${cy + 196}" stroke="${MUTED}" stroke-width="2" opacity="0.45"/>
    <circle cx="${cx + 186}" cy="${cy - 132}" r="58" fill="${accent}" opacity="0.14"/>
    <circle cx="${cx + 186}" cy="${cy - 132}" r="34" fill="${accent}" opacity="0.3"/>`;
}

function artClock(a: Art): string {
  const { cx, cy, accent } = a;
  const r = 158;
  let ticks = "";
  for (let i = 0; i < 60; i += 1) {
    const ang = (Math.PI * 2 * i) / 60 - Math.PI / 2;
    const major = i % 5 === 0;
    const inner = major ? r - 26 : r - 12;
    ticks += `<line x1="${(cx + Math.cos(ang) * inner).toFixed(1)}" y1="${(cy + Math.sin(ang) * inner).toFixed(1)}" x2="${(cx + Math.cos(ang) * (r - 2)).toFixed(1)}" y2="${(cy + Math.sin(ang) * (r - 2)).toFixed(1)}" stroke="${CREAM}" stroke-width="${major ? 3 : 1.5}" opacity="${major ? 0.6 : 0.25}"/>`;
  }
  let slots = "";
  for (let i = 0; i < 5; i += 1) {
    const ang = (Math.PI * 2 * (i * 7.3 + 1.4)) / 12 - Math.PI / 2;
    slots += `<circle cx="${(cx + Math.cos(ang) * (r + 32)).toFixed(1)}" cy="${(cy + Math.sin(ang) * (r + 32)).toFixed(1)}" r="9" fill="${accent}" opacity="${0.4 + i * 0.12}"/>`;
  }
  const hourAng = (Math.PI * 2 * 2.4) / 12 - Math.PI / 2 + (a.variant % 4) * 0.25;
  const minAng = (Math.PI * 2 * 8) / 12 - Math.PI / 2;
  return `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${CREAM}" stroke-width="2.5" opacity="0.45"/>
    ${ticks}
    <line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(hourAng) * 92).toFixed(1)}" y2="${(cy + Math.sin(hourAng) * 92).toFixed(1)}" stroke="${CREAM}" stroke-width="7" stroke-linecap="round" opacity="0.85"/>
    <line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(minAng) * 132).toFixed(1)}" y2="${(cy + Math.sin(minAng) * 132).toFixed(1)}" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy}" r="11" fill="${accent}"/>
    ${slots}`;
}

const REFLECTIVE_ART: Record<string, (a: Art) => string> = {
  lighthouse: artLighthouse,
  tide: artTide,
  scales: artScales,
  ladder: artLadder,
  hourglass: artHourglass,
  keyhole: artKeyhole,
  echo: artEcho,
  seeds: artSeeds,
  clock: artClock,
};

/* -------------------------------- factual art -------------------------------- */

const FALLBACK_ITEMS: CoverDataPoint[] = [
  { label: "Context" },
  { label: "Mechanism" },
  { label: "Consequence" },
];

function diagramTimeline(items: CoverDataPoint[], x0: number, x1: number, accent: string): string {
  const n = Math.max(2, items.length);
  const axisY = 300;
  const top = 214;
  const bottom = 386;
  let out = `<line x1="${x0}" y1="${axisY}" x2="${x1}" y2="${axisY}" stroke="${CREAM}" stroke-width="2.5" opacity="0.5"/>`;
  const step = (x1 - x0) / (n - 1 || 1);
  items.forEach((item, i) => {
    const x = n === 1 ? x0 : x0 + step * i;
    const up = i % 2 === 0;
    const textX = Math.min(Math.max(x, x0 + 4), x1 - 4);
    const label = truncate(item.label ?? "", 96, 15);
    const lines = wrapText(item.value ?? "", 104, 13.5, "sans", 3);
    out += `<circle cx="${x.toFixed(1)}" cy="${axisY}" r="7" fill="${accent}"/>`;
    out += `<line x1="${x.toFixed(1)}" y1="${axisY}" x2="${x.toFixed(1)}" y2="${up ? top + 18 : bottom - 18}" stroke="${accent}" stroke-width="1.5" opacity="0.6"/>`;
    const ty = up ? top : bottom;
    out += `<text x="${textX.toFixed(1)}" y="${ty}" text-anchor="middle" font-family="${MONO}" font-size="15" fill="${accent}">${escapeXml(label)}</text>`;
    lines.forEach((line, li) => {
      out += `<text x="${textX.toFixed(1)}" y="${(up ? ty - 26 - (lines.length - 1 - li) * 18 : ty + 26 + li * 18).toFixed(1)}" text-anchor="middle" font-family="${SANS}" font-size="13.5" fill="${CREAM}" opacity="0.88">${escapeXml(line)}</text>`;
    });
  });
  return out;
}

function parseNumeric(value?: string): number | null {
  if (!value) return null;
  const match = value.replace(/,/g, "").match(/-?\d+(\.\d+)?/);
  if (!match) return null;
  const n = Number(match[0]);
  return Number.isFinite(n) ? n : null;
}

function diagramBars(items: CoverDataPoint[], x0: number, x1: number, accent: string): string {
  const width = x1 - x0;
  const baseY = 402;
  const topY = 150;
  const n = Math.max(1, items.length);
  const slot = width / n;
  const barW = Math.min(84, slot * 0.5);
  const nums = items.map((i) => parseNumeric(i.value));
  const allNumeric = nums.every((v) => v !== null);
  const max = allNumeric ? Math.max(...(nums as number[]), 1) : n;
  let out = `<line x1="${x0}" y1="${baseY}" x2="${x1}" y2="${baseY}" stroke="${CREAM}" stroke-width="2" opacity="0.45"/>`;
  items.forEach((item, i) => {
    const magnitude = allNumeric ? (nums[i] as number) : n - i;
    const h = Math.max(18, ((magnitude / max) * (baseY - topY)) | 0);
    const cx = x0 + slot * i + slot / 2;
    out += `<rect x="${(cx - barW / 2).toFixed(1)}" y="${baseY - h}" width="${barW.toFixed(1)}" height="${h}" rx="5" fill="${accent}" opacity="${(0.45 + (i / n) * 0.5).toFixed(2)}"/>`;
    if (item.value) {
      out += `<text x="${cx.toFixed(1)}" y="${baseY - h - 12}" text-anchor="middle" font-family="${MONO}" font-size="15" fill="${CREAM}">${escapeXml(truncate(item.value, slot - 6, 15, "mono"))}</text>`;
    }
    const labelLines = wrapText(item.label ?? "", slot - 12, 13, "sans", 3);
    labelLines.forEach((line, li) => {
      out += `<text x="${cx.toFixed(1)}" y="${baseY + 24 + li * 17}" text-anchor="middle" font-family="${SANS}" font-size="13" fill="${CREAM}" opacity="0.82">${escapeXml(line)}</text>`;
    });
  });
  return out;
}

function diagramSteps(items: CoverDataPoint[], x0: number, y0: number, accent: string): string {
  const rowH = Math.min(66, 360 / Math.max(items.length, 1));
  let out = "";
  items.forEach((item, i) => {
    const cy = y0 + 28 + i * rowH;
    out += `<circle cx="${x0 + 20}" cy="${cy}" r="17" fill="${accent}" opacity="0.9"/>`;
    out += `<text x="${x0 + 20}" y="${cy + 6}" text-anchor="middle" font-family="${MONO}" font-size="16" fill="${INK_TOP}">${i + 1}</text>`;
    if (i < items.length - 1) {
      out += `<line x1="${x0 + 20}" y1="${cy + 18}" x2="${x0 + 20}" y2="${cy + rowH - 18}" stroke="${accent}" stroke-width="2" opacity="0.5"/>`;
    }
    out += `<text x="${x0 + 54}" y="${cy + 1}" font-family="${SANS}" font-size="17" font-weight="bold" fill="${CREAM}">${escapeXml(truncate(item.label ?? "", 400, 17, "sans", true))}</text>`;
    if (item.value) {
      const lines = wrapText(item.value, 420, 13.5, "sans", 2);
      lines.forEach((line, li) => {
        out += `<text x="${x0 + 54}" y="${cy + 20 + li * 17}" font-family="${SANS}" font-size="13.5" fill="${CREAM}" opacity="0.75">${escapeXml(line)}</text>`;
      });
    }
  });
  return out;
}

function diagramLayers(items: CoverDataPoint[], x0: number, x1: number, accent: string): string {
  const count = Math.max(2, items.length);
  const rowH = Math.min(64, 340 / count);
  const gap = 12;
  let out = "";
  items.forEach((item, i) => {
    const w = x1 - x0 - (count - 1 - i) * 26;
    const y = 430 - (i + 1) * (rowH + gap);
    out += `<rect x="${x0}" y="${y}" width="${w}" height="${rowH}" rx="10" fill="${accent}" opacity="${(0.16 + (i / count) * 0.5).toFixed(2)}" stroke="${accent}" stroke-width="1.5" stroke-opacity="0.5"/>`;
    out += `<text x="${x0 + 18}" y="${y + rowH / 2 + 6}" font-family="${SANS}" font-size="17" font-weight="bold" fill="${CREAM}">${escapeXml(truncate(item.label ?? "", w - 150, 17, "sans", true))}</text>`;
    if (item.value) {
      out += `<text x="${x0 + w - 18}" y="${y + rowH / 2 + 5}" text-anchor="end" font-family="${MONO}" font-size="14" fill="${CREAM}" opacity="0.8">${escapeXml(truncate(item.value, 140, 14, "mono"))}</text>`;
    }
  });
  return out;
}

function diagramQuadrant(
  items: CoverDataPoint[],
  x0: number,
  x1: number,
  accent: string,
  axisX?: string,
  axisY?: string,
): string {
  const top = 148;
  const bottom = 424;
  const midX = (x0 + x1) / 2;
  const midY = (top + bottom) / 2;
  let out = `<rect x="${x0}" y="${top}" width="${x1 - x0}" height="${bottom - top}" fill="${CREAM}" opacity="0.04" stroke="${CREAM}" stroke-opacity="0.2"/>`;
  out += `<line x1="${midX}" y1="${top}" x2="${midX}" y2="${bottom}" stroke="${CREAM}" stroke-width="1.5" opacity="0.3"/>`;
  out += `<line x1="${x0}" y1="${midY}" x2="${x1}" y2="${midY}" stroke="${CREAM}" stroke-width="1.5" opacity="0.3"/>`;
  if (axisY) {
    out += `<text x="${x0}" y="${top - 12}" font-family="${MONO}" font-size="13" fill="${accent}">${escapeXml(truncate(axisY, 430, 13, "mono"))} ↑</text>`;
  }
  if (axisX) {
    out += `<text x="${x1}" y="${bottom + 26}" text-anchor="end" font-family="${MONO}" font-size="13" fill="${accent}">${escapeXml(truncate(axisX, 430, 13, "mono"))} →</text>`;
  }
  const positions = [
    [midX - 12, midY - 12, "end", top + 30],
    [midX + 12, midY - 12, "start", top + 30],
    [midX - 12, midY + 12, "end", midY + 34],
    [midX + 12, midY + 12, "start", midY + 34],
  ] as const;
  items.slice(0, 4).forEach((item, i) => {
    const [px, , anchor, ty] = positions[i];
    const lines = wrapText(item.label ?? "", (x1 - x0) / 2 - 40, 15, "sans", 3);
    lines.forEach((line, li) => {
      out += `<text x="${(px + (anchor === "end" ? -10 : 10)).toFixed(1)}" y="${ty + li * 19}" text-anchor="${anchor}" font-family="${SANS}" font-size="15" fill="${CREAM}" opacity="0.9">${escapeXml(line)}</text>`;
    });
  });
  return out;
}

function diagramRadial(items: CoverDataPoint[], cx: number, cy: number, accent: string): string {
  const n = Math.max(2, items.length);
  const maxR = 150;
  let out = "";
  for (let i = 0; i < n; i += 1) {
    const r = 34 + ((maxR - 34) * i) / (n - 1);
    out += `<circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="none" stroke="${accent}" stroke-width="1.8" opacity="${(0.75 - i * 0.12).toFixed(2)}"/>`;
    out += `<circle cx="${cx}" cy="${cy - r}" r="6" fill="${accent}"/>`;
    const item = items[i];
    const label = truncate(`${item.label ?? ""}${item.value ? ` — ${item.value}` : ""}`, 230, 13.5);
    out += `<text x="${cx + 14}" y="${(cy - r - 10).toFixed(1)}" font-family="${SANS}" font-size="13.5" fill="${CREAM}" opacity="0.88">${escapeXml(label)}</text>`;
  }
  out += `<circle cx="${cx}" cy="${cy}" r="12" fill="${accent}"/>`;
  return out;
}

function buildDiagram(data: CoverData | null | undefined, accent: string): string {
  const items = data?.items && data.items.length ? data.items.slice(0, 6) : FALLBACK_ITEMS;
  const kind = data?.kind ?? "steps";
  const x0 = 930;
  const x1 = 1416;
  const titleText = data?.dataTitle ?? "";
  const captionText = data?.dataSource ?? "";
  let body = "";
  if (kind === "timeline") body = diagramTimeline(items, x0 + 20, x1 - 20, accent);
  else if (kind === "bars") body = diagramBars(items, x0, x1, accent);
  else if (kind === "layers") body = diagramLayers(items, x0, x1, accent);
  else if (kind === "quadrant") body = diagramQuadrant(items, x0, x1, accent, data?.axisX, data?.axisY);
  else if (kind === "radial") body = diagramRadial(items, (x0 + x1) / 2, 292, accent);
  else body = diagramSteps(items, x0, 116, accent);

  const title = titleText
    ? `<text x="${x0}" y="98" font-family="${MONO}" font-size="16" fill="${accent}" letter-spacing="1.5">${escapeXml(truncate(titleText.toUpperCase(), 470, 16, "mono"))}</text>`
    : "";
  const caption = captionText
    ? `<text x="${x0}" y="512" font-family="${SANS}" font-size="12.5" fill="${MUTED}">${escapeXml(truncate(captionText, 500, 12.5))}</text>`
    : "";
  return `${title}${body}${caption}`;
}

/* ---------------------------------- composer --------------------------------- */

export function buildCoverSvg(spec: CoverSpec): string {
  const meta = categoryMeta(spec.category);
  const accent = meta.accent;
  const isFactual = spec.kind === "factual";
  const seed = hashString(spec.slug);
  const variant = ((spec.variant % 6) + 6) % 6;

  const eyebrow = `SQUARE ILMIAH  ·  ${meta.label.toUpperCase()}  ·  ${isFactual ? "FACTUAL" : "REFLECTIVE"}`;
  const TITLE_WIDTH = 748;
  const TOP_LIMIT = 182;
  const BOTTOM_LIMIT = 428;
  const layout = (() => {
    for (const size of [62, 56, 50, 46, 42, 38, 34, 30]) {
      const lines = wrapText(spec.title, TITLE_WIDTH, size, "serif", 4, true);
      if (lines.length > 4) continue;
      if (!lines.every((l) => measureText(l, size, "serif", true) <= TITLE_WIDTH)) continue;
      const lineHeight = size * 1.16;
      const blockHeight = (lines.length - 1) * lineHeight;
      const start = Math.max(TOP_LIMIT + size, 292 - blockHeight / 2);
      const last = start + blockHeight;
      if (last > BOTTOM_LIMIT) continue;
      return { size, lines, start };
    }
    const size = 30;
    const lines = wrapText(spec.title, TITLE_WIDTH, size, "serif", 4, true);
    return { size, lines, start: TOP_LIMIT + size };
  })();
  const titleSize = layout.size;
  const titleLines = layout.lines;
  const titleStartY = layout.start;
  const titleSvg = titleLines
    .map(
      (line, i) =>
        `<text x="86" y="${(titleStartY + i * titleSize * 1.16).toFixed(1)}" font-family="${SERIF}" font-size="${titleSize}" font-weight="bold" fill="${CREAM}">${escapeXml(line)}</text>`,
    )
    .join("");

  const hashtags = spec.hashtags.slice(0, 3).join("  ");
  const provenance = isFactual
    ? "Cover: original SVG diagram drawn from the figures cited in the article."
    : "Cover: original SVG illustration. Not a photograph, not evidence.";
  const footerLeft = hashtags
    ? `<text x="86" y="512" font-family="${MONO}" font-size="16" fill="${accent}" opacity="0.9">${escapeXml(truncate(hashtags, 620, 16, "mono"))}</text>`
    : "";
  const footerLeft2 = `<text x="86" y="542" font-family="${SANS}" font-size="14" fill="${MUTED}">${escapeXml(`${provenance} · ${spec.wordCount} words`)}</text>`;

  const artCx = 1172;
  const artCy = 300;
  let art: string;
  if (isFactual) {
    art = buildDiagram(spec.data, accent);
  } else {
    const fn = REFLECTIVE_ART[spec.motif] ?? artLighthouse;
    art = fn({ cx: artCx, cy: artCy, accent, variant, seed });
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${COVER_WIDTH}" height="${COVER_HEIGHT}" viewBox="0 0 ${COVER_WIDTH} ${COVER_HEIGHT}" role="img" aria-label="${escapeXml(spec.title)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0.6" y2="1">
      <stop offset="0" stop-color="${INK_TOP}"/>
      <stop offset="1" stop-color="${INK_BOTTOM}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.78" cy="0.42" r="0.62">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.16"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="rule" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${accent}"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="${COVER_WIDTH}" height="${COVER_HEIGHT}" fill="url(#bg)"/>
  <rect width="${COVER_WIDTH}" height="${COVER_HEIGHT}" fill="url(#glow)"/>
  <g opacity="0.5">
    <line x1="0" y1="120" x2="${COVER_WIDTH}" y2="120" stroke="${CREAM}" stroke-width="1" opacity="0.04"/>
    <line x1="0" y1="480" x2="${COVER_WIDTH}" y2="480" stroke="${CREAM}" stroke-width="1" opacity="0.04"/>
    <line x1="868" y1="0" x2="868" y2="${COVER_HEIGHT}" stroke="${CREAM}" stroke-width="1" opacity="0.06"/>
  </g>
  <rect x="898" y="46" width="556" height="508" rx="18" fill="${CREAM}" opacity="0.022" stroke="${CREAM}" stroke-opacity="0.07"/>
  <text x="86" y="106" font-family="${MONO}" font-size="17" fill="${accent}" letter-spacing="4" opacity="0.95">${escapeXml(eyebrow)}</text>
  <rect x="86" y="126" width="180" height="4" rx="2" fill="${accent}"/>
  ${titleSvg}
  <rect x="86" y="452" width="620" height="1.5" fill="url(#rule)" opacity="0.6"/>
  ${footerLeft}
  ${footerLeft2}
  ${art}
</svg>`;
}

/**
 * Typographic layer for covers whose artwork comes from a generated image in
 * src/assets/covers/<slug>.png. The left scrim keeps the title legible while
 * the generated illustration shows on the right.
 */
export function buildCoverOverlaySvg(spec: CoverSpec): string {
  const meta = categoryMeta(spec.category);
  const accent = meta.accent;
  const isFactual = spec.kind === "factual";
  const eyebrow = `SQUARE ILMIAH  ·  ${meta.label.toUpperCase()}  ·  ${isFactual ? "FACTUAL" : "REFLECTIVE"}`;

  const TITLE_WIDTH = 748;
  const TOP_LIMIT = 182;
  const BOTTOM_LIMIT = 428;
  const layout = (() => {
    for (const size of [62, 56, 50, 46, 42, 38, 34, 30]) {
      const lines = wrapText(spec.title, TITLE_WIDTH, size, "serif", 4, true);
      if (lines.length > 4) continue;
      if (!lines.every((l) => measureText(l, size, "serif", true) <= TITLE_WIDTH)) continue;
      const lineHeight = size * 1.16;
      const blockHeight = (lines.length - 1) * lineHeight;
      const start = Math.max(TOP_LIMIT + size, 292 - blockHeight / 2);
      if (start + blockHeight > BOTTOM_LIMIT) continue;
      return { size, lines, start };
    }
    const size = 30;
    return { size, lines: wrapText(spec.title, TITLE_WIDTH, size, "serif", 4, true), start: TOP_LIMIT + size };
  })();

  const titleSvg = layout.lines
    .map(
      (line, i) =>
        `<text x="86" y="${(layout.start + i * layout.size * 1.16).toFixed(1)}" font-family="${SERIF}" font-size="${layout.size}" font-weight="bold" fill="${CREAM}">${escapeXml(line)}</text>`,
    )
    .join("");

  const hashtags = spec.hashtags.slice(0, 3).join("  ");
  const provenance =
    "Cover: AI-generated illustration, not a photograph or evidence. Figures and sources are cited in the article.";
  const footerLeft = hashtags
    ? `<text x="86" y="512" font-family="${MONO}" font-size="16" fill="${accent}" opacity="0.95">${escapeXml(truncate(hashtags, 620, 16, "mono"))}</text>`
    : "";
  const footerLeft2 = `<text x="86" y="542" font-family="${SANS}" font-size="13.5" fill="${MUTED}">${escapeXml(`${provenance} · ${spec.wordCount} words`)}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${COVER_WIDTH}" height="${COVER_HEIGHT}" viewBox="0 0 ${COVER_WIDTH} ${COVER_HEIGHT}">
  <defs>
    <linearGradient id="scrim" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#0B1422" stop-opacity="0.94"/>
      <stop offset="0.52" stop-color="#0B1422" stop-opacity="0.82"/>
      <stop offset="0.68" stop-color="#0B1422" stop-opacity="0.18"/>
      <stop offset="1" stop-color="#0B1422" stop-opacity="0.08"/>
    </linearGradient>
    <linearGradient id="rule" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${accent}"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="${COVER_WIDTH}" height="${COVER_HEIGHT}" fill="url(#scrim)"/>
  <text x="86" y="106" font-family="${MONO}" font-size="17" fill="${accent}" letter-spacing="4" opacity="0.95">${escapeXml(eyebrow)}</text>
  <rect x="86" y="126" width="180" height="4" rx="2" fill="${accent}"/>
  ${titleSvg}
  <rect x="86" y="452" width="620" height="1.5" fill="url(#rule)" opacity="0.6"/>
  ${footerLeft}
  ${footerLeft2}
</svg>`;
}
