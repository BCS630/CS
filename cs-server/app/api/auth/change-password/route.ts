import { compare } from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import {
  getStoredUserFromRequest,
  type StoredUser,
  serializeUser,
  updatePassword,
  validatePasswordPolicy,
} from "@/lib/auth";
import { getCollections } from "@/lib/mongodb";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const storedUser = await getStoredUserFromRequest(request);

  if (!storedUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: {
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const currentPassword = body.currentPassword ?? "";
  const newPassword = body.newPassword ?? "";
  const confirmPassword = body.confirmPassword ?? "";

  if (!currentPassword || !newPassword || !confirmPassword) {
    return NextResponse.json(
      { error: "All password fields are required." },
      { status: 400 },
    );
  }

  if (newPassword !== confirmPassword) {
    return NextResponse.json(
      { error: "The new password confirmation does not match." },
      { status: 400 },
    );
  }

  const passwordIssues = await validatePasswordPolicy(newPassword);
  if (passwordIssues.length > 0) {
    return NextResponse.json(
      { error: passwordIssues[0] },
      { status: 400 },
    );
  }

  const { users } = await getCollections();
  const userRecord = await users.findOne({ _id: storedUser._id });

  if (!userRecord) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  const currentPasswordOk = await compare(currentPassword, userRecord.passwordHash);

  if (!currentPasswordOk) {
    return NextResponse.json({ error: "Current password is incorrect." }, { status: 401 });
  }

  await updatePassword(storedUser._id.toString(), newPassword);
  const updatedUser = await users.findOne({ _id: storedUser._id });

  return NextResponse.json({ user: serializeUser(updatedUser as StoredUser) });
}
