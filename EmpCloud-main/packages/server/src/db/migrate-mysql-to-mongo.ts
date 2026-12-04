// =============================================================================
// MySQL to MongoDB Data Migration
// Script to migrate all data from MySQL to MongoDB
// Run after MongoDB is ready: tsx src/db/migrate-mysql-to-mongo.ts
// =============================================================================

import knex, { Knex } from "knex";
import { MongoClient, Db as MongoDb } from "mongodb";
import { config } from "../config/index.js";
import { logger } from "../utils/logger.js";

interface MigrationStats {
  collection: string;
  sourceCount: number;
  migratedCount: number;
  errors: number;
  duration: number;
}

async function main() {
  logger.info("Starting MySQL to MongoDB migration...");

  // Initialize MySQL connection
  const mysqlDb = knex({
    client: "mysql2",
    connection: {
      host: config.db.host,
      port: config.db.port,
      user: config.db.user,
      password: config.db.password,
      database: config.db.name,
      timezone: "Z",
    },
  });

  // Initialize MongoDB connection
  const mongoClient = new MongoClient(config.db.mongoUrl);
  let mongoDb: MongoDb;

  const stats: MigrationStats[] = [];

  try {
    await mongoClient.connect();
    mongoDb = mongoClient.db(config.db.name || "empcloud");
    logger.info("Connected to MongoDB");

    // List of tables to migrate (in dependency order)
    const tablesToMigrate = [
      "organizations",
      "users",
      "roles",
      "permissions",
      "organization_departments",
      "organization_locations",
      "departments",
      "locations",
      "employees",
      "attendance",
      "attendance_regularization",
      "shift_groups",
      "shifts",
      "leaves",
      "leave_applications",
      "leave_approvals",
      "leave_balances",
      "email_templates",
      "announcements",
      "policies",
      "documents",
      "document_categories",
      "oauth_clients",
      "oauth_tokens",
      "oauth_authorization_codes",
      "oauth_refresh_tokens",
      "oauth_signing_keys",
      "subscriptions",
      "org_subscriptions",
      "audit_logs",
      "notifications",
      "chat_messages",
      "chat_groups",
      "user_invitations",
      "api_keys",
    ];

    for (const tableName of tablesToMigrate) {
      try {
        const startTime = Date.now();

        // Check if table exists
        const tableExists = await mysqlDb.schema.hasTable(tableName);
        if (!tableExists) {
          logger.warn(`Table ${tableName} does not exist, skipping`);
          continue;
        }

        // Drop existing collection if any
        const collections = await mongoDb.listCollections().toArray();
        const collectionExists = collections.some((c) => c.name === tableName);
        if (collectionExists) {
          await mongoDb.collection(tableName).deleteMany({});
          logger.info(`Cleared existing collection: ${tableName}`);
        }

        // Read all rows from MySQL
        const rows = await mysqlDb(tableName).select("*");
        const sourceCount = rows.length;

        logger.info(`Migrating ${tableName}: ${sourceCount} rows...`);

        // Insert into MongoDB
        if (rows.length > 0) {
          // Convert MySQL IDs to MongoDB _id
          const mongoRows = rows.map((row: any) => {
            const doc = { ...row };
            if (doc.id) {
              doc._id = doc.id;
              delete doc.id;
            }
            return doc;
          });

          const result = await mongoDb.collection(tableName).insertMany(mongoRows);
          const migratedCount = result.insertedCount;

          const duration = Date.now() - startTime;
          stats.push({
            collection: tableName,
            sourceCount,
            migratedCount,
            errors: 0,
            duration,
          });

          logger.info(`✓ ${tableName}: ${migratedCount}/${sourceCount} migrated (${duration}ms)`);
        } else {
          stats.push({
            collection: tableName,
            sourceCount: 0,
            migratedCount: 0,
            errors: 0,
            duration: 0,
          });
          logger.info(`✓ ${tableName}: Empty table`);
        }
      } catch (error: any) {
        logger.error(`✗ Failed to migrate ${tableName}`, {
          error: error.message,
          stack: error.stack,
        });

        stats.push({
          collection: tableName,
          sourceCount: 0,
          migratedCount: 0,
          errors: 1,
          duration: 0,
        });
      }
    }

    // Create indexes
    logger.info("Creating MongoDB indexes...");
    await createIndexes(mongoDb);

    // Print summary
    console.log("\n========================================");
    console.log("MIGRATION COMPLETE");
    console.log("========================================");
    console.table(stats);
    console.log(
      "\nTotal collections:",
      stats.length,
      "| Errors:",
      stats.filter((s) => s.errors > 0).length
    );
  } finally {
    await mysqlDb.destroy();
    await mongoClient.close();
    logger.info("Migration completed");
  }
}

async function createIndexes(db: MongoDb): Promise<void> {
  try {
    // Organizations
    await db.collection("organizations").createIndex({ domain: 1 }, { unique: true, sparse: true });
    await db.collection("organizations").createIndex({ created_at: 1 });

    // Users
    await db.collection("users").createIndex({ organization_id: 1 });
    await db.collection("users").createIndex({ email: 1 }, { unique: true, sparse: true });
    await db.collection("users").createIndex({ status: 1 });

    // Attendance
    await db
      .collection("attendance")
      .createIndex({ organization_id: 1, date: 1 });

    // Leave
    await db.collection("leave_applications").createIndex({ user_id: 1 });
    await db.collection("leave_applications").createIndex({ status: 1 });

    // Audit
    await db
      .collection("audit_logs")
      .createIndex({ organization_id: 1, created_at: -1 });

    logger.info("MongoDB indexes created successfully");
  } catch (error: any) {
    logger.warn("Error creating indexes (may already exist)", {
      error: error.message,
    });
  }
}

// Run migration
main().catch((error) => {
  logger.error("Migration failed", { error: error.message, stack: error.stack });
  process.exit(1);
});
