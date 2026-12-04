# MongoDB Conversion - START HERE

**Last Updated**: December 4, 2024  
**Status**: Infrastructure Complete, Ready for Service Conversion  
**Estimated Duration**: 6-8 weeks (full conversion) or 2-3 weeks (core services)

---

## What's Been Done ✅

### Infrastructure (Ready to Use)
1. **MongoDB Connection Module** (`packages/server/src/db/mongo-connection.ts`)
   - Connection pooling
   - Index creation
   - Helper functions

2. **Database Adapter Layer** (`packages/server/src/db/db-adapter.ts`)
   - Unified `table()` interface
   - Transaction support
   - Routes to MySQL or MongoDB based on `DB_TYPE` env var

3. **Query Builder** (`packages/server/src/db/mongo-query-builder.ts`)
   - Knex-like API for MongoDB
   - Insert, update, delete, find, count operations
   - Aggregation pipeline support

4. **Data Migration Tool** (`packages/server/src/db/migrate-mysql-to-mongo.ts`)
   - Reads from MySQL
   - Writes to MongoDB
   - Handles ID conversion
   - Creates indexes
   - Ready to run

5. **Service Loader** (`packages/server/src/db/service-loader.ts`)
   - Dynamic service loading
   - `.service.ts` or `.service.mongo.ts` based on DB_TYPE
   - Service caching

6. **Sample Service** (`packages/server/src/services/auth/auth.service.mongo.ts`)
   - Full MongoDB version of auth service
   - Shows conversion patterns
   - Ready for testing

7. **Documentation** (5 comprehensive guides)
   - `MONGODB_CONVERSION_GUIDE.md` — Pattern reference
   - `MONGODB_CONVERSION_PROGRESS.md` — Detailed roadmap
   - `MONGODB_CONVERSION_STRATEGY.md` — Implementation strategies
   - Plus connection guide & migration guide

### Dependencies Added ✅
- `mongodb@^7.9.1` (installed via pnpm)

---

## What's NOT Done (Your Work)

The following 50+ services still need conversion:
- **Phase 1 (20 hrs)**: auth, user, org, oauth, module, subscription, audit, permissions
- **Phase 2 (30 hrs)**: employee, attendance, leave, probation, email-template, announcement, policy, document, notification
- **Phase 3 (30 hrs)**: chat, billing, +35 more services
- **Phase 4+ (140 hrs)**: Remaining services

---

## To Get Started (5 Steps)

### Step 1: Install MongoDB (Choose One)

**Option A: Docker (Easiest)**
```bash
docker run -d \
  --name mongodb \
  -p 27017:27017 \
  mongo:7
```

**Option B: Local Installation**
- Download from https://www.mongodb.com/try/download/community
- Follow platform-specific installation steps

**Option C: Cloud (MongoDB Atlas)**
- Create free account at https://www.mongodb.com/cloud/atlas
- Get connection string
- Use in `MONGODB_URI` env var

### Step 2: Configure Environment

**Edit** `.env` file in project root:
```
# Change DB type
DB_TYPE=mongodb

# Set MongoDB URI
MONGODB_URI=mongodb://localhost:27017/empcloud
```

### Step 3: Migrate Data

```bash
cd packages/server

# Run migration tool
tsx src/db/migrate-mysql-to-mongo.ts

# This will:
# ✓ Read from MySQL (uses DB_HOST, DB_USER, etc. from .env)
# ✓ Write to MongoDB (uses MONGODB_URI)
# ✓ Convert table→collection, id→_id
# ✓ Create indexes
# ✓ Print summary report
```

### Step 4: Start Server

```bash
# From project root
pnpm dev

# Server starts on http://localhost:3000
```

### Step 5: Test Auth Service

```bash
# Test registration
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "orgName": "Test Org",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "SecurePass123!"
  }'

# Or run Playwright tests
npx playwright test e2e/e2e-auth.spec.ts
```

---

## File Map

### Core Files You'll Edit
```
packages/server/src/
├── api/routes/
│   ├── auth.routes.ts           ← Update imports
│   ├── user.routes.ts           ← Update imports
│   ├── org.routes.ts            ← Update imports
│   └── [other routes].ts
└── services/
    ├── auth/
    │   ├── auth.service.ts      ← Keep as-is for reference
    │   └── auth.service.mongo.ts ← NEW version (almost ready)
    ├── user/
    │   ├── user.service.ts      ← Convert next
    │   └── user.service.mongo.ts ← Create
    └── [other services]/
```

### Infrastructure Files (Already Created)
```
packages/server/src/db/
├── connection.ts                ← Updated to route MongoDB/MySQL
├── mongo-connection.ts          ← NEW MongoDB driver wrapper
├── mongo-query-builder.ts       ← NEW Query builder
├── db-adapter.ts                ← NEW Unified interface
├── service-loader.ts            ← NEW Dynamic service loader
└── migrate-mysql-to-mongo.ts    ← NEW Migration tool

Root project/
├── MONGODB_CONVERSION_GUIDE.md           ← Reference patterns
├── MONGODB_CONVERSION_PROGRESS.md        ← Detailed roadmap
├── MONGODB_CONVERSION_STRATEGY.md        ← Implementation strategies
└── MONGODB_CONVERSION_START_HERE.md      ← This file
```

---

## Conversion Pattern (For Each Service)

### 1. Create MongoDB Version
Copy the service template and convert queries:

```typescript
// File: packages/server/src/services/[service]/[service].service.mongo.ts

// BEFORE (MySQL/Knex)
import { getDB } from "../../db/connection.js";
const db = getDB();
await db('users').where({ email }).first();

// AFTER (MongoDB)
import { table } from "../../db/db-adapter.js";
await table('users').first({ email });
```

### 2. Update Routes
```typescript
// Before
import { func1, func2 } from "../services/auth/auth.service.js";

// After
import { getService } from "../db/service-loader.js";
const authService = await getService('auth');
const { func1, func2 } = authService;
```

### 3. Test
```bash
pnpm dev
npm run playwright test e2e/e2e-*.spec.ts
```

### 4. Verify
```bash
mongosh mongodb://localhost:27017/empcloud
> db.users.countDocuments()
> db.organizations.countDocuments()
```

---

## Key Conversion Rules

| Item | MySQL | MongoDB |
|------|-------|---------|
| **Connection** | `const db = getDB()` | `const db = getDB()` (auto-routes) |
| **Query builder** | `db('table')` | `table('table')` |
| **Find first** | `db('t').where(f).first()` | `table('t').first(f)` |
| **Find all** | `db('t').select('*')` | `table('t').all()` |
| **Insert** | `await db('t').insert(d)` returns `[id]` | `await table('t').insert(d)` returns `{_id, ...d}` |
| **Update** | `db('t').where(f).update(d)` | `table('t').update(f, d)` |
| **Delete** | `db('t').where(f).delete()` | `table('t').delete(f)` |
| **Transaction** | `db.transaction(cb)` | `transaction(cb)` |

---

## Troubleshooting

### "Cannot find module 'mongodb'"
```bash
cd packages/server
pnpm install mongodb
```

### "MongoDB connection refused"
```bash
# Check if MongoDB is running
docker ps | grep mongodb

# Or start it
docker run -d -p 27017:27017 mongo:7
```

### "getDB() returns wrong type"
```bash
# Check DB_TYPE in .env
echo $DB_TYPE  # Should be "mongodb"

# Check MONGODB_URI
echo $MONGODB_URI  # Should be "mongodb://localhost:27017/empcloud"
```

### Migration fails with "Cannot read properties of undefined"
- MySQL connection failed — verify DB_HOST, DB_USER, DB_PASSWORD
- MongoDB connection failed — verify MONGODB_URI
- Check error logs for details

### Tests fail after conversion
- Run `pnpm build` to check for TypeScript errors
- Verify `.mongo.ts` exports match `.service.ts` signatures
- Check route imports are updated
- Clear browser cache: `pnpm test -- --clear-cache`

---

## Verification Checklist (Before Declaring Service "Done")

For each converted service:

- [ ] `auth.service.mongo.ts` created and matches `auth.service.ts` function signatures
- [ ] Routes updated to use `getService('auth')`
- [ ] `pnpm build` succeeds with no errors
- [ ] Server starts: `pnpm dev` runs without crashes
- [ ] Can login/register: Manual curl test succeeds
- [ ] MongoDB has data: `mongosh` shows collections populated
- [ ] Playwright tests pass: `npm run playwright test e2e/e2e-auth.spec.ts` succeeds
- [ ] No sensitive data in logs (passwords, tokens, emails)
- [ ] Response times acceptable (< 500ms for most endpoints)

---

## Decision Points

### How Many Services to Convert?

**Option 1: Minimal** (1-2 weeks)
- Just core auth/user/org/oauth services
- Keep MongoDB for new features only
- Lower risk, faster time-to-value

**Option 2: Moderate** (3-4 weeks)
- Add HRMS services (employee, attendance, leave)
- Core + features working
- Most functionality on MongoDB

**Option 3: Full** (6-8 weeks)
- Convert all 50+ services
- 100% MongoDB adoption
- Complete system rewrite

**Recommendation**: Start with Option 1 (core 4 services), then decide based on results.

---

## Timeline (Recommended)

| Week | Task | Status |
|------|------|--------|
| **This Week** | ✅ Infrastructure complete, test auth service | IN PROGRESS |
| **Week 1** | Convert auth, user, org, oauth | NEXT |
| **Week 2** | Convert HRMS services | PLANNED |
| **Week 3** | Convert feature services | PLANNED |
| **Week 4-8** | Remaining services + optimization | FUTURE |

---

## Success = What You'll See

After completing full conversion:

1. **Environment** setup
   ```bash
   DB_TYPE=mongodb
   MONGODB_URI=mongodb://localhost:27017/empcloud
   ```

2. **Data** migrated
   ```bash
   mongosh localhost:27017/empcloud
   > db.users.countDocuments()  // Shows all users
   ```

3. **App** running on MongoDB
   ```bash
   curl http://localhost:3000/api/v1/auth/login  # Works
   ```

4. **Tests** passing
   ```bash
   npm run playwright test  # 300+ tests pass
   ```

5. **Performance** comparable or better
   ```bash
   # Monitor response times in logs
   # Target: < 200ms for most queries
   ```

---

## Next Actions

**RIGHT NOW**:
1. Install MongoDB (choose Docker if unsure)
2. Update `.env` with `DB_TYPE=mongodb` and `MONGODB_URI`
3. Run migration: `tsx packages/server/src/db/migrate-mysql-to-mongo.ts`
4. Start server: `pnpm dev`
5. Test auth: `curl -X POST http://localhost:3000/api/v1/auth/login`

**THIS WEEK**:
6. Update auth.routes.ts to use service loader
7. Run Playwright auth tests
8. Convert user.service.ts
9. Convert org.service.ts
10. Convert oauth.service.ts

**NEXT WEEK**:
11. Test full auth flow end-to-end
12. Deploy to staging
13. Begin HRMS services

---

## Questions?

Refer to:
- **"How do I convert a service?"** → `MONGODB_SERVICE_CONVERSION_GUIDE.md`
- **"What's the roadmap?"** → `MONGODB_CONVERSION_PROGRESS.md`
- **"What approach should I use?"** → `MONGODB_CONVERSION_STRATEGY.md`
- **"How do I query MongoDB?"** → See `mongo-query-builder.ts` comments

---

**You're ready to begin. Start with Step 1 above. Good luck!** 🚀
