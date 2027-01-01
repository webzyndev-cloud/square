import { runSlot } from "@/lib/posting";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function authorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const header = request.headers.get("authorization") ?? "";
  const bearer = header.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : "";
  const alt = (request.headers.get("x-cron-secret") ?? "").trim();
  const query = new URL(request.url).searchParams.get("secret") ?? "";
  return [bearer, alt, query].some((candidate) => candidate.length > 0 && candidate === secret);
}

async function handle(request: Request): Promise<Response> {
  if (!authorized(request)) {
    return Response.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }
  try {
    const result = await runSlot();
    return Response.json({ ...result, ok: result.ok });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        outcome: "error",
        message: error instanceof Error ? error.message : "Unknown error while running the slot.",
      },
      { status: 500 },
    );
  }
}

export async function GET(request: Request) {
  return handle(request);
}

export async function POST(request: Request) {
  return handle(request);
}
