import { getCover } from "@/lib/cover";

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
  const cover = await getCover(id);
  if (!cover) return new Response("No cover", { status: 404 });

  const bytes = Buffer.from(cover.imageBase64, "base64");
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": cover.mimeType,
      "Content-Length": String(bytes.byteLength),
      "Cache-Control": "public, max-age=600, stale-while-revalidate=86400",
    },
  });
}
