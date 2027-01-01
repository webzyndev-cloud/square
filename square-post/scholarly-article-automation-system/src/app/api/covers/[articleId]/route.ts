import { eq } from "drizzle-orm";
import { db } from "@/db";
import { articles } from "@/db/schema";
import { ensureCover } from "@/lib/cover";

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
  // Render on demand, and refresh stored SVG covers once generated artwork
  // becomes available for an article.
  const found = await db.select().from(articles).where(eq(articles.id, id)).limit(1);
  if (!found[0]) return new Response("No cover", { status: 404 });
  const cover = await ensureCover(found[0]);

  const bytes = Buffer.from(cover.imageBase64, "base64");
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": cover.mimeType,
      "Content-Length": String(bytes.byteLength),
      "Cache-Control": "public, max-age=600, stale-while-revalidate=86400",
    },
  });
}
