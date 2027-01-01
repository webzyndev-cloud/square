/**
 * Runs once on each Node.js server instance (including Vercel serverless cold
 * starts). Provisioning the schema and importing the bundled manuscript here
 * means a fresh deployment with Neon's DATABASE_URL becomes usable on its own,
 * with no manual `drizzle-kit push` / `seed.ts` step.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || !process.env.DATABASE_URL) return;
  const { ensureDatabaseReady } = await import("./lib/bootstrap");
  try {
    await ensureDatabaseReady();
  } catch (error) {
    console.error("[bootstrap] database initialization failed:", error);
  }
}
