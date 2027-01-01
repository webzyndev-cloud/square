import { eq } from "drizzle-orm";
import { db } from "@/db";
import { articles } from "@/db/schema";
import { ensureCover, getCover } from "@/lib/cover";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ articleId: string }> },
) {
  const { articleId } = await params;
  const id = Number(articleId);
  if (!Number.isInteger(id) || id <= 0) {
    return new Response("Bad request", { status: 400 });
  }
  // Covers are rendered on demand when the database was bootstrapped from
  // bundled content, so no pre-seeding step is required on a fresh deploy.
  let cover = await getCover(id);
  if (!cover) {
    const found = await db.select().from(articles).where(eq(articles.id, id)).limit(1);
    if (!found[0]) return new Response("No cover", { status: 404 });
    cover = await ensureCover(found[0]);
  }

  const bytes = Buffer.from(cover.imageBase64, "base64");
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": cover.mimeType,
      "Content-Length": String(bytes.byteLength),
      "Cache-Control": "public, max-age=600, stale-while-revalidate=86400",
    },
  });
}
