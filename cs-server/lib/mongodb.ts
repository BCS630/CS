import { GridFSBucket, MongoClient } from "mongodb";

const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_DB = process.env.MONGODB_DB ?? "cs_server";

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
  var _mongoIndexesPromise: Promise<void> | undefined;
}

function getClientPromise() {
  if (!MONGODB_URI) {
    throw new Error("Missing MONGODB_URI environment variable.");
  }

  if (!globalThis._mongoClientPromise) {
    globalThis._mongoClientPromise = new MongoClient(MONGODB_URI).connect();
  }

  return globalThis._mongoClientPromise;
}

export async function getDb() {
  const connectedClient = await getClientPromise();
  return connectedClient.db(MONGODB_DB);
}

export async function ensureMongoIndexes() {
  if (!globalThis._mongoIndexesPromise) {
    globalThis._mongoIndexesPromise = (async () => {
      const db = await getDb();

      await Promise.all([
        db.collection("users").createIndex({ username: 1 }, { unique: true }),
        db.collection("sessions").createIndex(
          { tokenHash: 1 },
          { unique: true },
        ),
        db.collection("sessions").createIndex(
          { expiresAt: 1 },
          { expireAfterSeconds: 0 },
        ),
        db.collection("documents").createIndex({ createdAt: -1 }),
      ]);
    })();
  }

  return globalThis._mongoIndexesPromise;
}

export async function getCollections() {
  const db = await getDb();
  await ensureMongoIndexes();

  return {
    db,
    users: db.collection("users"),
    sessions: db.collection("sessions"),
    documents: db.collection("documents"),
  };
}

export async function getPdfBucket() {
  const db = await getDb();
  return new GridFSBucket(db, { bucketName: "pdfs" });
}
