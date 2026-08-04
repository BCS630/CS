import { NextRequest, NextResponse } from "next/server";
import {
  createSession,
  ensureDefaultAdmin,
  type StoredUser,
  serializeUser,
  SESSION_COOKIE,
  verifyPassword,
} from "@/lib/auth";
import { getCollections } from "@/lib/mongodb";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  await ensureDefaultAdmin();

  let body: { username?: string; password?: string } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const username = body.username?.trim();
  const password = body.password ?? "";

  if (!username || !password) {
    return NextResponse.json(
      { error: "Username and password are required." },
      { status: 400 },
    );
  }

  const { users } = await getCollections();
  const user = (await users.findOne({ username })) as StoredUser | null;

  if (!user) {
    return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
  }

  const passwordOk = await verifyPassword(password, user.passwordHash);

  if (!passwordOk) {
    return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
  }

  const { token, expiresAt } = await createSession(user._id);
  const response = NextResponse.json({ user: serializeUser(user) });

  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  return response;
}
