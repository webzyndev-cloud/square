import { ALL_ARTICLES } from "../src/content";

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const issues: string[] = [];
const byCat: Record<string, number> = {};
const slugs = new Set<string>();
const openings = new Map<string, string>();
const short: { slug: string; n: number }[] = [];
const long: { slug: string; n: number }[] = [];

for (const a of ALL_ARTICLES) {
  const n = words(a.body);
  byCat[a.category] = (byCat[a.category] ?? 0) + 1;
  if (slugs.has(a.slug)) issues.push(`duplicate slug ${a.slug}`);
  slugs.add(a.slug);
  if (n < 400) short.push({ slug: a.slug, n });
  if (n > 600) long.push({ slug: a.slug, n });
  const first = a.body.trim().split(/\n{2,}/)[0];
  const key = first.split(/[.,;:]/)[0].trim().toLowerCase().slice(0, 42);
  if (openings.has(key)) issues.push(`repeated opening "${key}" in ${a.slug} and ${openings.get(key)}`);
  else openings.set(key, a.slug);
  if (a.hashtags.length > 3) issues.push(`too many hashtags ${a.slug}`);
  for (const t of a.hashtags) if (!/^[#$][A-Za-z0-9_]+$/.test(t)) issues.push(`bad tag ${t} in ${a.slug}`);
  if (a.sources.length === 0) issues.push(`no sources ${a.slug}`);
  for (const s of a.sources) if (!s.checked) issues.push(`unchecked source in ${a.slug}`);
  if (a.kind === "factual" && !a.coverData) issues.push(`factual without coverData ${a.slug}`);
  if (a.kind === "reflective" && !a.coverMotif) issues.push(`reflective without motif ${a.slug}`);
}

console.log("total:", ALL_ARTICLES.length);
console.log("by category:", JSON.stringify(byCat));
console.log("reflective:", ALL_ARTICLES.filter(a => a.kind === "reflective").length, "factual:", ALL_ARTICLES.filter(a => a.kind === "factual").length);
console.log("under 400:", short.map(s => `${s.slug}=${s.n}`).join(", ") || "none");
console.log("over 600:", long.map(s => `${s.slug}=${s.n}`).join(", ") || "none");
console.log("other issues:", issues.length ? "\n  " + issues.join("\n  ") : "none");
