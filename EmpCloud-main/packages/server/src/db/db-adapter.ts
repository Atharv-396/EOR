// =============================================================================
// Database Adapter (thin wrapper — primary adapter is knex-mongo-adapter.ts)
// Kept for backward compatibility with any code importing from db-adapter.ts
// =============================================================================

export { getDB, getDBType } from "./connection.js";
