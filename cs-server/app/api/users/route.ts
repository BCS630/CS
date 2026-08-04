import { hash } from "bcryptjs";
import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import {
  getStoredUserFromRequest,
  type StoredUser,
  serializeUser,
  type UserRole,
} from "@/lib/auth";
import { getCollections } from "@/lib/mongodb";

export const runtime = "nodejs";

function normalizeLevel(level: unknown) {
  const parsed = Number(level);
  if (Number.isNaN(parsed)) {
    return 1;
  }

  return Math.min(10, Math.max(1, parsed));
}

export async function GET(request: NextRequest) {
  const currentUser = await getStoredUserFromRequest(request);

  if (!currentUser || currentUser.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { users } = await getCollections();
  const records = (await users.find({}).sort({ createdAt: 1 }).toArray()) as StoredUser[];

  return NextResponse.json({
    users: records.map((record) => serializeUser(record)),
  });
}

export async function POST(request: NextRequest) {
  const currentUser = await getStoredUserFromRequest(request);

  if (!currentUser || currentUser.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: {
    username?: string;
    password?: string;
    role?: UserRole;
    accessLevel?: number;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const username = body.username?.trim();
  const password = body.password ?? "";
  const role = body.role === "admin" ? "admin" : "user";
  const accessLevel = normalizeLevel(body.accessLevel);

  if (!username || !password) {
    return NextResponse.json(
      { error: "Username and password are required." },
      { status: 400 },
    );
  }

  if (password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters long." },
      { status: 400 },
    );
  }

  const passwordHash = await hash(password, 10);
  const { users } = await getCollections();

  try {
    const result = await users.insertOne({
      username,
      passwordHash,
      role,
      accessLevel,
      mustChangePassword: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const createdUser = (await users.findOne({ _id: new ObjectId(result.insertedId) })) as StoredUser | null;

    return NextResponse.json(
      { user: serializeUser(createdUser as StoredUser) },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof Error && error.message.includes("duplicate key")) {
      return NextResponse.json(
        { error: "A user with that username already exists." },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: "Unable to create user." },
      { status: 500 },
    );
  }
}
