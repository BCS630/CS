import crypto from "crypto";
import { compare, hash } from "bcryptjs";
import { ObjectId } from "mongodb";
import type { NextRequest } from "next/server";
import { getCollections } from "./mongodb";

export const SESSION_COOKIE = "cs_session";
export const DEFAULT_ADMIN_USERNAME = "AdminUser";
export const DEFAULT_ADMIN_PASSWORD = "AdminPassWord";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;

export type UserRole = "admin" | "user";

export type AuthUser = {
  id: string;
  username: string;
  role: UserRole;
  accessLevel: number;
  mustChangePassword: boolean;
};

export type StoredUser = {
  _id: ObjectId;
  username: string;
  passwordHash: string;
  role: UserRole;
  accessLevel: number;
  mustChangePassword: boolean;
  createdAt: Date;
  updatedAt: Date;
};

function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function serializeUser(user: StoredUser): AuthUser {
  return {
    id: user._id.toString(),
    username: user.username,
    role: user.role,
    accessLevel: user.accessLevel,
    mustChangePassword: Boolean(user.mustChangePassword),
  };
}

export async function ensureDefaultAdmin() {
  const { users } = await getCollections();
  const existingAdmin = await users.findOne({ username: DEFAULT_ADMIN_USERNAME });

  if (existingAdmin) {
    return existingAdmin as StoredUser;
  }

  const adminPasswordHash = await hash(DEFAULT_ADMIN_PASSWORD, 10);
  const now = new Date();

  const result = await users.insertOne({
    username: DEFAULT_ADMIN_USERNAME,
    passwordHash: adminPasswordHash,
    role: "admin",
    accessLevel: 10,
    mustChangePassword: true,
    createdAt: now,
    updatedAt: now,
  });

  return {
    _id: result.insertedId,
    username: DEFAULT_ADMIN_USERNAME,
    passwordHash: adminPasswordHash,
    role: "admin",
    accessLevel: 10,
    mustChangePassword: true,
    createdAt: now,
    updatedAt: now,
  } satisfies StoredUser;
}

export async function createSession(userId: ObjectId) {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  const { sessions } = await getCollections();

  await sessions.insertOne({
    tokenHash: hashToken(token),
    userId,
    expiresAt,
    createdAt: new Date(),
  });

  return { token, expiresAt };
}

export async function getUserFromRequest(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  if (!token) {
    return null;
  }

  const { sessions, users } = await getCollections();
  const session = await sessions.findOne({
    tokenHash: hashToken(token),
    expiresAt: { $gt: new Date() },
  });

  if (!session) {
    return null;
  }

  const user = (await users.findOne({ _id: session.userId })) as StoredUser | null;

  return user ? serializeUser(user) : null;
}

export async function getStoredUserFromRequest(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  if (!token) {
    return null;
  }

  const { sessions, users } = await getCollections();
  const session = await sessions.findOne({
    tokenHash: hashToken(token),
    expiresAt: { $gt: new Date() },
  });

  if (!session) {
    return null;
  }

  const user = (await users.findOne({ _id: session.userId })) as StoredUser | null;
  return user;
}

export async function clearSession(token: string) {
  const { sessions } = await getCollections();
  await sessions.deleteOne({ tokenHash: hashToken(token) });
}

export async function verifyPassword(password: string, passwordHash: string) {
  return compare(password, passwordHash);
}

export async function updatePassword(userId: string, newPassword: string) {
  const { users } = await getCollections();
  const passwordHash = await hash(newPassword, 10);

  await users.updateOne(
    { _id: new ObjectId(userId) },
    {
      $set: {
        passwordHash,
        mustChangePassword: false,
        updatedAt: new Date(),
      },
    },
  );
}

export async function validatePasswordPolicy(password: string) {
  const issues: string[] = [];

  if (password.length < 8) {
    issues.push("Password must be at least 8 characters long.");
  }

  if (!/[A-Z]/.test(password)) {
    issues.push("Password must include one uppercase letter.");
  }

  if (!/[a-z]/.test(password)) {
    issues.push("Password must include one lowercase letter.");
  }

  return issues;
}
