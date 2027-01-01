import { isAdmin, unauthorized } from "@/lib/auth";
import { runSlot } from "@/lib/posting";
import { dryRunEnabled, squareKeyConfigured } from "@/lib/square";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Runs the next queue item through the posting logic without sending anything. */
export async function POST() {
  if (!(await isAdmin())) return unauthorized();
  try {
    const result = await runSlot({ forceDryRun: true, ignoreSlotWindow: true });
    return Response.json({
      ok: true,
      result,
      dryRunFlag: dryRunEnabled(),
      squareKeyConfigured: squareKeyConfigured(),
    });
  } catch (error) {
    return Response.json(
      { ok: false, error: error instanceof Error ? error.message : "Dry run failed." },
      { status: 500 },
    );
  }
}
