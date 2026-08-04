import { NextResponse } from "next/server";
import { ensureDefaultAdmin } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST() {
  await ensureDefaultAdmin();
  return NextResponse.json({ ok: true });
}
