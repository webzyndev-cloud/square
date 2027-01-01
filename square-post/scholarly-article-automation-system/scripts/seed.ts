import "dotenv/config";
import { sql } from "drizzle-orm";
import { db } from "../src/db";
import { ALL_ARTICLES } from "../src/content";
import { syncBundledContent } from "../src/lib/sync";

async function main() {
  const args = process.argv.slice(2);
  const updateExisting = args.includes("--update");
  const withCovers = !args.includes("--no-covers");

  console.log(`Bundled articles: ${ALL_ARTICLES.length}`);

  const result = await syncBundledContent({ updateExisting, withCovers });
  console.log(
    `Inserted ${result.inserted}, already present ${result.existing}, updated ${result.updated}, covers rendered ${result.coversRendered}`,
  );
  if (result.problems.length) {
    console.log(`\n${result.problems.length} problem(s):`);
    for (const problem of result.problems) console.log(`  - ${problem}`);
  }

  const rows = await db.execute(sql`
    select status, count(*)::int as n from articles group by status order by status
  `);
  const statuses = (rows as unknown as { rows?: { status: string; n: number }[] }).rows ?? [];
  console.log("\nStatus:", statuses.map((r) => `${r.status}=${r.n}`).join("  ") || "(empty)");

  const coverRows = await db.execute(sql`select count(*)::int as n from cover_images`);
  const covers = (coverRows as unknown as { rows?: { n: number }[] }).rows ?? [];
  console.log("Cover rows:", covers[0]?.n ?? 0);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
