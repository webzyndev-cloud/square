import { isAdmin, unauthorized } from "@/lib/auth";
import { syncBundledContent } from "@/lib/sync";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(request: Request) {
  if (!(await isAdmin())) return unauthorized();

  let body: { updateExisting?: boolean; withCovers?: boolean } = {};
  try {
    body = (await request.json()) as { updateExisting?: boolean; withCovers?: boolean };
  } catch {
    body = {};
  }

  try {
    const result = await syncBundledContent({
      updateExisting: Boolean(body.updateExisting),
      withCovers: body.withCovers !== false,
    });
    return Response.json({ ok: true, ...result });
  } catch (error) {
    return Response.json(
      { ok: false, error: error instanceof Error ? error.message : "Sync failed." },
      { status: 500 },
    );
  }
}
