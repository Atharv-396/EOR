# MongoDB Conversion Progress Tracker

**Start Date**: December 4, 2024  
**Goal**: Full MySQL → MongoDB conversion for EmpCloud  
**Estimated Duration**: 260+ hours (6-8 weeks full-time)  
**Current Phase**: Phase 1 - Infrastructure Setup

---

## Completed Tasks

### Infrastructure (20 hrs) - Phase 1
- [x] MongoDB driver installed (`mongodb` ^7.9.1)
- [x] MongoDB connection module created (`packages/server/src/db/mongo-connection.ts`)
  - Connection pooling (20 max connections)
  - Index creation on startup
  - Helper functions (findById, findOne, findMany, insertOne, updateOne, etc.)
  - Proper error handling and logging
- [x] Database adapter layer created (`packages/server/src/db/db-adapter.ts`)
  - Unified interface for MySQL (Knex) and MongoDB
  - `table()` function routes to correct backend
  - `transaction()` helper with session support
  - Backward-compatible API
- [x] MongoDB query builder created (`packages/server/src/db/mongo-query-builder.ts`)
  - Knex-like interface for MongoDB queries
  - Support for insert, update, delete, find, count, increment, push, pull
  - Aggregation pipeline support
  - Transaction support with sessions
- [x] Database connection router updated (`packages/server/src/db/connection.ts`)
  - Routes to MongoDB or MySQL based on `DB_TYPE` env var
  - Maintains backward compatibility with Knex
  - `getDBType()` helper function
- [x] Data migration script created (`packages/server/src/db/migrate-mysql-to-mongo.ts`)
  - Reads from MySQL, writes to MongoDB
  - Handles ID conversion (id → _id)
  - Creates indexes
  - Progress tracking and error reporting
- [x] Service loader created (`packages/server/src/db/service-loader.ts`)
  - Dynamic service loading based on DB_TYPE
  - Service caching
  - Clean error handling
- [x] Documentation
  - MongoDB Service Conversion Guide (500+ lines)
  - Conversion patterns and examples
  - Testing guidelines

### Services (30 hrs) - Phase 2 (In Progress)
- [x] Auth Service MongoDB version started (`auth.service.mongo.ts`)
  - Register function converted
  - Login function converted
  - Password management converted
  - Forgot/Reset password converted
  - Ready for testing

---

## Pending Tasks

### Phase 2: Core Services (30 hrs) - NEXT PRIORITY
1. **Finish Auth Service** (2 hrs)
   - Test auth.service.mongo.ts
   - Replace imports in auth routes
   - Verify with Playwright e2e tests

2. **User Service** (4 hrs)
   - Convert user.service.ts
   - User CRUD operations
   - User invitations
   - User status updates

3. **Organization Service** (4 hrs)
   - Convert org.service.ts
   - Organization CRUD
   - Subscription management
   - Organization settings

4. **OAuth Service** (8 hrs)
   - Convert oauth.service.ts (most complex)
   - OAuth2 token management
   - JWT signing/verification
   - Authorization code handling
   - Client authentication

5. **Remaining Tier 1** (12 hrs)
   - Module service
   - Subscription service
   - Audit service
   - Permission service

### Phase 3: HRMS Services (30 hrs)
6. **Employee Service** (6 hrs)
7. **Attendance Service** (8 hrs)
8. **Leave Service** (10 hrs)
9. **Probation Service** (6 hrs)

### Phase 4: Feature Services (30 hrs)
10. **Email Template Service** (4 hrs)
11. **Announcement Service** (4 hrs)
12. **Policy Service** (4 hrs)
13. **Document Service** (4 hrs)
14. **Notification Service** (4 hrs)
15. **Chat Service** (6 hrs)

### Phase 5: Remaining Services (140 hrs)
- Billing service integration
- Helpdesk service
- Survey service
- Asset service
- Position service
- Feedback service
- Event service
- Whistleblowing service
- Chatbot service
- Forum service
- Wellness service
- Manager service
- Custom field service
- AI config service
- Log service
- Role service
- API key service
- +35 more services

---

## Setup Instructions

### 1. Install MongoDB (Local Development)

**Docker (Recommended):**
```bash
docker run -d \
  --name mongodb \
  -p 27017:27017 \
  -e MONGO_INITDB_DATABASE=empcloud \
  mongo:7
```

**Or MongoDB Community Edition:**
- Download from https://www.mongodb.com/try/download/community
- Follow platform-specific installation

**Or MongoDB Atlas (Cloud):**
- Create free cluster at https://www.mongodb.com/cloud/atlas
- Get connection string
- Set `MONGODB_URI` in `.env`

### 2. Configure Environment

```bash
# .env file
DB_TYPE=mongodb
MONGODB_URI=mongodb://localhost:27017/empcloud

# Or for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/empcloud?retryWrites=true&w=majority
```

### 3. Run Data Migration

```bash
# From packages/server directory
tsx src/db/migrate-mysql-to-mongo.ts

# This will:
# 1. Connect to MySQL (uses DB_HOST, DB_USER, etc.)
# 2. Connect to MongoDB (uses MONGODB_URI)
# 3. Migrate all tables to collections
# 4. Convert id → _id
# 5. Create indexes
# 6. Print summary
```

### 4. Test Auth Service

```bash
# Build project
pnpm build

# Start server
pnpm dev

# Run Playwright tests
npx playwright test e2e/e2e-auth.spec.ts

# Or test manually:
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "orgName": "Test Org",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "SecurePass123!"
  }'
```

---

## Implementation Guidelines

### When Converting a Service

1. **Read the original service** (MySQL/Knex version)
2. **Understand the patterns** (which queries, transactions, etc.)
3. **Create `.mongo.ts` version** with same exports and function signatures
4. **Replace Knex calls:**
   - `db('table')` → `table('table')`
   - `where(filter)` → `first(filter)` or `all(filter)`
   - `.where(...).update(data)` → `.update(filter, data)`
   - `.transaction(callback)` → `transaction(callback)`
5. **Replace ID handling:**
   - `id` column → `_id` field
   - Array returns `[id]` → Single object with `._id`
6. **Test thoroughly** before moving to next service
7. **Update routes** to use dynamic service loader

### Key Conversion Checklist

```typescript
// BEFORE (Knex)
import { getDB } from "../../db/connection.js";
const db = getDB();
await db('users').where({ email }).first();

// AFTER (MongoDB)
import { table } from "../../db/db-adapter.js";
await table('users').first({ email });

// BEFORE (ID handling)
const [userId] = await db('users').insert(data);

// AFTER (ID handling)
const result = await table('users').insert(data);
const userId = result._id;

// BEFORE (Transaction)
await db.transaction(async (trx) => { ... });

// AFTER (Transaction)
import { transaction } from "../../db/db-adapter.js";
await transaction(async (trx) => { ... });
```

---

## Testing Strategy

### For Each Converted Service

1. **Unit Tests** (if they exist)
   ```bash
   pnpm test src/services/auth/auth.service.test.ts
   ```

2. **API Integration** via routes
   ```bash
   # Start server with MongoDB
   pnpm dev
   
   # Test endpoint manually
   curl -X POST http://localhost:3000/api/v1/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"user@example.com","password":"pass"}'
   ```

3. **E2E Tests** via Playwright
   ```bash
   npx playwright test e2e/e2e-*.spec.ts
   ```

4. **Data Verification**
   ```bash
   # Check MongoDB directly
   mongosh mongodb://localhost:27017/empcloud
   > db.users.findOne({ email: "user@example.com" })
   ```

---

## Rollback Plan

If issues occur with MongoDB:

1. **Revert to MySQL:**
   ```bash
   # In .env
   DB_TYPE=mysql
   
   # Restart server
   pnpm dev
   ```

2. **Restore from backup:**
   ```bash
   # MySQL backup (if available)
   mysql -u root -p empcloud < backup.sql
   ```

3. **Inspect migration errors:**
   - Check `MONGODB_CONVERSION_PROGRESS.md` logs
   - Review MongoDB connection logs
   - Verify data integrity

---

## Performance Optimization (Phase 6)

After all services are converted:

1. **Index audit** — Analyze slow queries and add indexes
2. **Query optimization** — Use aggregation pipelines for complex queries
3. **Connection pooling** — Tune `minPoolSize` and `maxPoolSize`
4. **Caching layer** — Redis for frequently accessed data
5. **Sharding** — If data grows beyond single server capacity

---

## Success Criteria

- [x] Infrastructure complete (connection, adapter, migration)
- [ ] All 50+ services converted to MongoDB
- [ ] Playwright test suite passes (307+ tests)
- [ ] Data integrity verified (record counts, checksums)
- [ ] Performance meets or exceeds MySQL (sub-200ms latency for core queries)
- [ ] Production deployment successful
- [ ] Zero data loss during migration
- [ ] MySQL completely decommissioned

---

## Questions & Troubleshooting

### Q: What if a service uses raw SQL?
A: Check if it's a one-off. If so, convert to aggregation pipeline. If complex, consider keeping that query on MySQL via hybrid approach.

### Q: What about transactions spanning multiple services?
A: Use MongoDB session-based transactions (3.6+). They work across collections.

### Q: How do I handle schema migrations in MongoDB?
A: MongoDB is schema-less. Create new fields as needed. For breaking changes, use code-based migration scripts.

### Q: Performance concerns?
A: Benchmark each service. If queries are slow, optimize indexes or rewrite aggregation pipelines.

### Q: Can I run MySQL and MongoDB side-by-side?
A: Yes, temporarily. Use `DB_TYPE` to route. Eventually migrate all services.

---

## Next Steps (TODAY)

1. ✅ Verify MongoDB connection and migration script work
2. ✅ Create auth.service.mongo.ts (ready for testing)
3. 🔄 **TEST auth service** with MongoDB
4. 📝 Update auth routes to use service loader
5. 🧪 Run Playwright auth tests
6. 📋 Verify data migrated correctly
7. ➡️ Move to User Service conversion

---

**Last Updated**: December 4, 2024  
**Next Phase Start**: Upon Auth Service completion  
**Expected Timeline**: 1 week to Phase 2 completion
