import { isAdmin, unauthorized } from "@/lib/auth";
import {
  approvalBlockers,
  getArticleById,
  setArticleStatus,
  updateArticleFields,
  type ArticlePatch,
} from "@/lib/articles";
import { generateCover } from "@/lib/cover";
import { isCategory, isKind, REFLECTIVE_MOTIFS } from "@/lib/presentation";
import { runSlot } from "@/lib/posting";
import type { SourceRef } from "@/db/schema";
import { countWords } from "@/lib/schedule";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin())) return unauthorized();
  const id = Number((await params).id);
  const article = await getArticleById(id);
  if (!article) return Response.json({ ok: false, error: "Article not found." }, { status: 404 });
  if (article.status === "posted" || article.postedAt) {
    return Response.json({ ok: false, error: "Posted articles are locked." }, { status: 409 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }

  const patch: ArticlePatch = {};
  if (typeof body.title === "string") {
    if (!body.title.trim()) return Response.json({ ok: false, error: "Title is empty." }, { status: 400 });
    patch.title = body.title.trim().slice(0, 220);
  }
  if (typeof body.body === "string") {
    const words = countWords(body.body);
    if (words < 400 || words > 600) {
      return Response.json(
        { ok: false, error: `Body is ${words} words. Keep it between 400 and 600.` },
        { status: 400 },
      );
    }
    patch.body = body.body.replace(/\r\n/g, "\n").trim();
  }
  if (typeof body.category === "string") {
    if (!isCategory(body.category)) {
      return Response.json({ ok: false, error: "Unknown category." }, { status: 400 });
    }
    patch.category = body.category;
  }
  if (typeof body.kind === "string") {
    if (!isKind(body.kind)) return Response.json({ ok: false, error: "Unknown type." }, { status: 400 });
    patch.kind = body.kind;
  }
  if (Array.isArray(body.hashtags)) {
    const tags = (body.hashtags as unknown[])
      .map((tag) => String(tag).trim())
      .filter(Boolean)
      .map((tag) => (tag.startsWith("#") || tag.startsWith("$") ? tag : `#${tag}`));
    if (tags.length > 3) {
      return Response.json({ ok: false, error: "Maximum 3 hashtags/cashtags." }, { status: 400 });
    }
    const invalid = tags.find((tag) => !/^[#$][A-Za-z0-9_]+$/.test(tag));
    if (invalid) {
      return Response.json({ ok: false, error: `"${invalid}" is not a valid #hashtag or $cashtag.` }, { status: 400 });
    }
    patch.hashtags = tags;
  }
  if (Array.isArray(body.sources)) {
    const sources: SourceRef[] = (body.sources as unknown[])
      .map((raw) => {
        const s = (raw ?? {}) as Record<string, unknown>;
        return {
          title: String(s.title ?? "").trim(),
          url: String(s.url ?? "").trim() || undefined,
          note: String(s.note ?? "").trim() || undefined,
          checked: Boolean(s.checked),
        } satisfies SourceRef;
      })
      .filter((s) => s.title.length > 0);
    patch.sources = sources;
  }
  if (typeof body.coverMotif === "string") {
    if (!(REFLECTIVE_MOTIFS as readonly string[]).includes(body.coverMotif)) {
      return Response.json({ ok: false, error: "Unknown cover motif." }, { status: 400 });
    }
    patch.coverMotif = body.coverMotif;
  }
  if (typeof body.editorNote === "string" || body.editorNote === null) {
    patch.editorNote = (body.editorNote as string | null) || null;
  }

  const updated = await updateArticleFields(id, patch);
  if (!updated) return Response.json({ ok: false, error: "Update failed." }, { status: 500 });

  // Keep the artwork in step with the text (regenerates only if the SVG changed).
  const cover = await generateCover(updated, { bumpVariant: false });
  return Response.json({ ok: true, article: { id: updated.id, wordCount: updated.wordCount }, coverVersion: cover.version });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin())) return unauthorized();
  const id = Number((await params).id);
  const article = await getArticleById(id);
  if (!article) return Response.json({ ok: false, error: "Article not found." }, { status: 404 });

  let payload: Record<string, unknown> = {};
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    payload = {};
  }
  const action = String(payload.action ?? "");

  if (action === "regenerate-cover") {
    const cover = await generateCover(article, { bumpVariant: true });
    return Response.json({ ok: true, coverVersion: cover.version, source: cover.source });
  }

  if (action === "approve") {
    if (article.status === "posted" || article.postedAt) {
      return Response.json({ ok: false, error: "Already posted." }, { status: 409 });
    }
    await generateCover(article, { bumpVariant: false });
    const fresh = (await getArticleById(id)) ?? article;
    const blockers = await approvalBlockers(fresh);
    if (blockers.length > 0) {
      return Response.json({ ok: false, error: "Not ready to approve.", blockers }, { status: 409 });
    }
    await setArticleStatus(id, "approved", { lastError: null });
    return Response.json({ ok: true, status: "approved" });
  }

  if (action === "pause" || action === "draft") {
    if (article.status === "posted" || article.postedAt) {
      return Response.json({ ok: false, error: "Posted articles are locked." }, { status: 409 });
    }
    await setArticleStatus(id, "draft", { lastError: null });
    return Response.json({ ok: true, status: "draft" });
  }

  if (action === "release") {
    if (article.status === "posted" || article.postedAt) {
      return Response.json({ ok: false, error: "Posted articles are locked." }, { status: 409 });
    }
    await setArticleStatus(id, "draft", { lastError: null });
    return Response.json({ ok: true, status: "draft" });
  }

  if (action === "needs-check") {
    await setArticleStatus(id, "needs-check", {
      lastError: "Marked needs-check by the editor.",
    });
    return Response.json({ ok: true, status: "needs-check" });
  }

  if (action === "mark-posted") {
    await setArticleStatus(id, "posted", {
      postedAt: article.postedAt ?? new Date(),
      postId: typeof payload.postId === "string" && payload.postId.trim() ? payload.postId.trim() : article.postId,
      postLink:
        typeof payload.postLink === "string" && payload.postLink.trim() ? payload.postLink.trim() : article.postLink,
      lastError: null,
    });
    return Response.json({ ok: true, status: "posted" });
  }

  if (action === "dry-run") {
    const result = await runSlot({ forceDryRun: true, ignoreSlotWindow: true });
    return Response.json({ ok: true, result });
  }

  if (action === "post") {
    if (payload.confirm !== "PUBLISH") {
      return Response.json(
        { ok: false, error: 'Live publishing requires confirm: "PUBLISH".' },
        { status: 400 },
      );
    }
    if (article.status === "posted" || article.postedAt || article.postId) {
      return Response.json({ ok: false, error: "This article has already been posted." }, { status: 409 });
    }
    if (process.env.DRY_RUN !== "false") {
      return Response.json(
        { ok: false, error: "DRY_RUN is on. Set DRY_RUN=false to publish for real." },
        { status: 409 },
      );
    }
    if (!process.env.SQUARE_API) {
      return Response.json({ ok: false, error: "SQUARE_API is not configured." }, { status: 409 });
    }
    const blockers = await approvalBlockers(article);
    if (blockers.length > 0) {
      return Response.json({ ok: false, error: "Not ready to publish.", blockers }, { status: 409 });
    }
    const { postArticle } = await import("@/lib/posting");
    const result = await postArticle(article, { mode: "live", slot: "manual" });
    return Response.json({ ok: result.ok, result });
  }

  return Response.json({ ok: false, error: `Unknown action "${action}".` }, { status: 400 });
}
