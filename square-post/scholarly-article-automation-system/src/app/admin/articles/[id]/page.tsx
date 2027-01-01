import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { EditorForm, type EditorArticle } from "@/components/admin/EditorForm";
import { getArticleById, listCoverMeta } from "@/lib/articles";
import { isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) redirect("/admin/login");

  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const article = await getArticleById(id);
  if (!article) notFound();

  const covers = await listCoverMeta([article.id]);
  const cover = covers.get(article.id);

  const editorArticle: EditorArticle = {
    id: article.id,
    slug: article.slug,
    title: article.title,
    body: article.body,
    category: article.category,
    kind: article.kind,
    hashtags: article.hashtags ?? [],
    sources: (article.sources ?? []).map((source) => ({
      title: source.title,
      url: source.url ?? "",
      note: source.note ?? "",
      checked: source.checked,
    })),
    coverMotif: article.coverMotif,
    coverVersion: cover?.version ?? null,
    coverSource: cover?.source ?? null,
    status: article.status,
    posted: Boolean(article.postedAt || article.postId || article.status === "posted"),
    lastError: article.lastError,
  };

  return (
    <main className="mx-auto max-w-7xl px-5 pb-16 pt-10 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-amber-200/80">Editor</p>
          <h1 className="serif mt-2 text-3xl text-cream">Manuscript #{article.id}</h1>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <Link href="/admin" className="text-muted underline hover:text-cream">
            ← dashboard
          </Link>
          <Link href={`/articles/${article.slug}`} className="text-muted underline hover:text-cream">
            preview
          </Link>
        </div>
      </div>
      <div className="mt-8">
        <EditorForm article={editorArticle} />
      </div>
    </main>
  );
}
