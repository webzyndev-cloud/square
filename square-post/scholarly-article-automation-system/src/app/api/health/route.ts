import { sql } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/lib/bootstrap";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureDatabaseReady();
    await db.execute(sql`select 1`);
    const rows = await db.execute<{ n: number }>(
      sql`select (select count(*)::int from articles) as articles, (select count(*)::int from cover_images) as covers`,
    );
    const row = (rows as unknown as { rows?: { articles: number; covers: number }[] }).rows?.[0];
    return Response.json({
      ok: true,
      articles: row?.articles ?? null,
      covers: row?.covers ?? null,
      dryRun: process.env.DRY_RUN !== "false",
      squareKeyConfigured: Boolean(process.env.SQUARE_API),
      adminConfigured: Boolean(process.env.ADMIN_PASSWORD),
    });
  } catch (error) {
    return Response.json(
      { ok: false, error: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    );
  }
}
