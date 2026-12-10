// =============================================================================
// EMP CLOUD — MongoDB Connection
// =============================================================================

import { MongoClient, Db } from "mongodb";
import { config } from "../config/index.js";
import { logger } from "../utils/logger.js";

let client: MongoClient | null = null;
let db: Db | null = null;

export async function initMongoDB(): Promise<Db> {
  if (db) return db;

  // Priority: MONGODB_URI env var (must be set in Render/Railway dashboard)
  // → DB_MONGO_URL env var → localhost fallback (dev only)
  const mongoUrl = process.env.MONGODB_URI || process.env.DB_MONGO_URL || config.db.mongoUrl;

  logger.info(`MongoDB URI source: ${
    process.env.MONGODB_URI ? "MONGODB_URI env var" :
    process.env.DB_MONGO_URL ? "DB_MONGO_URL env var" :
    "config default (localhost)"
  }`);

  if (!mongoUrl || mongoUrl.includes("localhost")) {
    if (!process.env.MONGODB_URI && !process.env.DB_MONGO_URL) {
      logger.error(
        "MONGODB_URI environment variable is not set. " +
        "Set it in your hosting dashboard (Render/Railway) to your Atlas connection string. " +
        "Example: mongodb+srv://user:pass@cluster.mongodb.net/empcloud"
      );
    }
  }

  // Try the configured URI first, then fall back to local only in dev
  const urisToTry: string[] = [mongoUrl];
  const isDev = process.env.NODE_ENV !== "production";
  if (!mongoUrl.includes("localhost") && !mongoUrl.includes("127.0.0.1") && isDev) {
    urisToTry.push("mongodb://localhost:27017/empcloud");
  }

  let lastError: Error | null = null;
  for (const uri of urisToTry) {
    try {
      const redactedUri = uri.replace(/\/\/[^@]+@/, "//<credentials>@");
      logger.info(`Attempting MongoDB connection: ${redactedUri.substring(0, 70)}`);

      client = new MongoClient(uri, {
        maxPoolSize: process.env.VERCEL ? 1 : 20,
        minPoolSize: process.env.VERCEL ? 0 : 2,
        connectTimeoutMS: 10000,
        socketTimeoutMS: 45000,
        serverSelectionTimeoutMS: 10000,
      });

      await client.connect();
      // Prefer the database name from the URI path
      const uriDbName = uri.match(/\/([^/?]+)(\?|$)/)?.[1];
      const dbName = uriDbName && uriDbName !== "" ? uriDbName : (config.db.name !== "railway" ? config.db.name : "empcloud");
      db = client.db(dbName);
      await db.admin().ping();
      logger.info(`MongoDB connected → ${dbName} (${redactedUri.substring(0, 60)})`);
      logger.info(`MongoDB database name: "${dbName}" (from URI path: "${uriDbName || 'not set'}")`);
      await createIndexes(db);
      return db;
    } catch (err: any) {
      lastError = err;
      logger.warn(`MongoDB connection attempt failed: ${err.message.substring(0, 100)}`);
      try { await client?.close(); } catch {}
      client = null;
      db = null;
    }
  }

  throw lastError ?? new Error("MongoDB: all connection attempts failed. Set MONGODB_URI in your environment.");
}

export function getMongoDB(): Db {
  if (!db) throw new Error("MongoDB not initialised. Call initMongoDB() first.");
  return db;
}

export function getMongoClient(): MongoClient {
  if (!client) throw new Error("MongoDB client not initialised.");
  return client;
}

export async function closeMongoDB(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    db = null;
    logger.info("MongoDB connection closed");
  }
}

// ---------------------------------------------------------------------------
// Indexes
// ---------------------------------------------------------------------------

async function createIndexes(db: Db): Promise<void> {
  try {
    await db.collection("organizations").createIndex({ domain: 1 }, { unique: true, sparse: true });
    await db.collection("organizations").createIndex({ created_at: 1 });

    await db.collection("users").createIndex({ organization_id: 1 });
    await db.collection("users").createIndex({ email: 1 }, { unique: true, sparse: true });
    await db.collection("users").createIndex({ emp_code: 1 }, { unique: true, sparse: true });
    await db.collection("users").createIndex({ status: 1 });

    await db.collection("organization_departments").createIndex({ organization_id: 1 });
    await db.collection("organization_locations").createIndex({ organization_id: 1 });

    await db.collection("attendance").createIndex({ user_id: 1 });
    await db.collection("attendance").createIndex({ organization_id: 1, date: 1 });

    await db.collection("leave_applications").createIndex({ user_id: 1 });
    await db.collection("leave_applications").createIndex({ organization_id: 1, status: 1 });

    await db.collection("email_templates").createIndex(
      { organization_id: 1, template_key: 1 },
      { unique: true, sparse: true }
    );

    await db.collection("audit_logs").createIndex({ organization_id: 1, created_at: -1 });
    await db.collection("notifications").createIndex({ user_id: 1, is_read: 1 });
    await db.collection("oauth_tokens").createIndex({ token_hash: 1 }, { unique: true, sparse: true });
    await db.collection("oauth_refresh_tokens").createIndex({ token_hash: 1 }, { unique: true, sparse: true });
    await db.collection("oauth_authorization_codes").createIndex({ code_hash: 1 }, { unique: true, sparse: true });
    await db.collection("password_reset_tokens").createIndex({ token_hash: 1 });
    await db.collection("password_reset_tokens").createIndex({ expires_at: 1 }, { expireAfterSeconds: 0 });

    logger.info("MongoDB indexes created");
  } catch (err: any) {
    if (err.code !== 48 && err.code !== 85) {
      logger.warn("MongoDB index creation warning", { error: err.message });
    }
  }
}

// ---------------------------------------------------------------------------
// Low-level helpers (used by knex-mongo-adapter and migration script)
// ---------------------------------------------------------------------------

export async function findById(collection: string, id: any): Promise<any> {
  return getMongoDB().collection(collection).findOne({ _id: id });
}

export async function findOne(collection: string, query: any): Promise<any> {
  return getMongoDB().collection(collection).findOne(query);
}

export async function findMany(collection: string, query: any = {}): Promise<any[]> {
  return getMongoDB().collection(collection).find(query).toArray();
}

export async function insertOne(collection: string, doc: any): Promise<any> {
  const r = await getMongoDB().collection(collection).insertOne(doc);
  return { ...doc, _id: r.insertedId };
}

export async function updateOne(collection: string, query: any, update: any): Promise<any> {
  return getMongoDB().collection(collection).updateOne(query, { $set: update });
}

export async function deleteOne(collection: string, query: any): Promise<any> {
  return getMongoDB().collection(collection).deleteOne(query);
}

export async function countDocuments(collection: string, query: any = {}): Promise<number> {
  return getMongoDB().collection(collection).countDocuments(query);
}

export async function aggregate(collection: string, pipeline: any[]): Promise<any[]> {
  return getMongoDB().collection(collection).aggregate(pipeline).toArray();
}
