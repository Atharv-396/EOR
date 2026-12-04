// =============================================================================
// EMP CLOUD — Database Connection
// Routes to MySQL (Knex) or MongoDB (via KnexMongoAdapter) based on DB_TYPE.
// All service code calls getDB()("table").where(...) unchanged — the adapter
// implements the full Knex chainable API on top of MongoDB.
// =============================================================================

import knex, { Knex } from "knex";
import { config } from "../config/index.js";
import { logger } from "../utils/logger.js";
import { initMongoDB } from "./mongo-connection.js";
import { createKnexMongoAdapter } from "./knex-mongo-adapter.js";

type DBHandle = Knex | ReturnType<typeof createKnexMongoAdapter>;

let db: DBHandle | null = null;
let _dbType: "mysql" | "mongodb" = "mysql";

export async function initDB(): Promise<DBHandle> {
  if (db) return db;

  _dbType = config.db.type;
  logger.info(`Database initialising: ${_dbType.toUpperCase()}`);

  // ── MongoDB path ──────────────────────────────────────────────────────────
  if (_dbType === "mongodb") {
    const mongoDb = await initMongoDB();
    db = createKnexMongoAdapter(mongoDb);
    logger.info("MongoDB adapter ready — all getDB() calls routed to MongoDB");
    return db;
  }

  // ── MySQL / Knex path ─────────────────────────────────────────────────────
  const sslConfig = config.db.ssl
    ? { ssl: { rejectUnauthorized: false } }
    : {};

  const knexInstance = knex({
    client: "mysql2",
    connection: {
      host: config.db.host,
      port: config.db.port,
      user: config.db.user,
      password: config.db.password,
      database: config.db.name,
      dateStrings: ["DATE"] as unknown as boolean,
      timezone: "Z",
      ...sslConfig,
    },
    pool: process.env.VERCEL
      ? { min: 0, max: 1, acquireTimeoutMillis: 10_000, idleTimeoutMillis: 10_000 }
      : { min: 2, max: 20 },
    migrations: {
      directory: "./src/db/migrations",
      extension: "ts",
    },
  });

  knexInstance.on("query", (q: any) => { q._startTime = Date.now(); });
  knexInstance.on("query-response", (_r: any, q: any) => {
    const ms = Date.now() - (q._startTime || Date.now());
    if (ms > 1000) logger.warn("Slow query", { sql: q.sql?.substring(0, 200), duration_ms: ms });
  });
  knexInstance.on("query-error", (err: any, q: any) => {
    logger.error("Query error", { sql: q.sql?.substring(0, 200), error: err.message });
  });

  await knexInstance.raw("SELECT 1");
  logger.info(`MySQL connected (${config.db.host}:${config.db.port}/${config.db.name})`);

  db = knexInstance;
  return db;
}

/** Returns the active database handle — Knex for MySQL, KnexMongoAdapter for MongoDB. */
export function getDB(): DBHandle {
  if (!db) throw new Error("Database not initialised. Call initDB() first.");
  return db;
}

export function getDBType(): "mysql" | "mongodb" {
  return _dbType;
}

export async function closeDB(): Promise<void> {
  if (!db) return;
  if (_dbType === "mysql") {
    await (db as Knex).destroy();
  }
  // MongoDB connection is managed by mongo-connection.ts
  db = null;
  logger.info("Database connection closed");
}
