import {
  adminConfigured,
  isAdmin,
  passwordMatches,
  signIn,
  signOut,
  unauthorized,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({ authenticated: await isAdmin(), adminConfigured: adminConfigured() });
}

export async function POST(request: Request) {
  if (!adminConfigured()) {
    return Response.json(
      { ok: false, error: "ADMIN_PASSWORD is not set on the server." },
      { status: 503 },
    );
  }
  let password = "";
  try {
    const body = (await request.json()) as { password?: string };
    password = typeof body.password === "string" ? body.password : "";
  } catch {
    return Response.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }
  if (!password || !passwordMatches(password)) {
    return Response.json({ ok: false, error: "Wrong password." }, { status: 401 });
  }
  await signIn();
  return Response.json({ ok: true });
}

export async function DELETE() {
  if (!(await isAdmin())) return unauthorized();
  await signOut();
  return Response.json({ ok: true });
}
