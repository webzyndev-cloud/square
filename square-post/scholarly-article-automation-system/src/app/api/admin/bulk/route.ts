import { isAdmin, unauthorized } from "@/lib/auth";
import { approvalBlockers, getArticleById, setArticleStatus } from "@/lib/articles";
import { generateCover } from "@/lib/cover";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type RowResult = { id: number; ok: boolean; status?: string; error?: string; blockers?: string[] };

export async function POST(request: Request) {
  if (!(await isAdmin())) return unauthorized();

  let body: { ids?: unknown; action?: unknown };
  try {
    body = (await request.json()) as { ids?: unknown; action?: unknown };
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }

  const ids = Array.isArray(body.ids)
    ? (body.ids as unknown[]).map((v) => Number(v)).filter((v) => Number.isInteger(v) && v > 0)
    : [];
  const action = String(body.action ?? "");
  if (ids.length === 0) return Response.json({ ok: false, error: "No articles selected." }, { status: 400 });
  if (!["approve", "pause"].includes(action)) {
    return Response.json({ ok: false, error: `Unsupported bulk action "${action}".` }, { status: 400 });
  }

  const results: RowResult[] = [];
  for (const id of ids.slice(0, 60)) {
    const article = await getArticleById(id);
    if (!article) {
      results.push({ id, ok: false, error: "Not found." });
      continue;
    }
    if (article.status === "posted" || article.postedAt) {
      results.push({ id, ok: false, error: "Already posted." });
      continue;
    }
    if (action === "pause") {
      await setArticleStatus(id, "draft", { lastError: null });
      results.push({ id, ok: true, status: "draft" });
      continue;
    }

    await generateCover(article, { bumpVariant: false });
    const fresh = (await getArticleById(id)) ?? article;
    const blockers = await approvalBlockers(fresh);
    if (blockers.length > 0) {
      results.push({ id, ok: false, error: "Not ready.", blockers });
      continue;
    }
    await setArticleStatus(id, "approved", { lastError: null });
    results.push({ id, ok: true, status: "approved" });
  }

  return Response.json({
    ok: true,
    approved: results.filter((r) => r.ok).length,
    failed: results.filter((r) => !r.ok).length,
    results,
  });
}
