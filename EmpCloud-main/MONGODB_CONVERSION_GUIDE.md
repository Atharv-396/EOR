# Converting EmpCloud from MySQL to MongoDB

## ⚠️ Important Notice

**This is a MAJOR architectural change.** The project currently uses:
- **108 database migrations** (MySQL/Knex.js)
- **Complex relational schemas** (users, orgs, permissions, etc.)
- **Transactions and referential integrity** (MySQL features)
- **Join operations** across multiple tables

Converting to MongoDB would require:
- Rewriting all 108 migrations
- Converting relational schema to document model
- Rewriting all Knex.js queries to MongoDB
- Updating 50+ service files
- Extensive testing

---

## Effort Estimate

| Task | Effort | Time |
|------|--------|------|
| Schema conversion | Very High | 40-60 hours |
| Migration rewrite | Very High | 40-60 hours |
| Query rewriting | Very High | 60-80 hours |
| Testing & fixing | Very High | 40-60 hours |
| **TOTAL** | **Extreme** | **~200 hours (5+ weeks)** |

---

## Why This Would Be Difficult

### 1. **108 Database Migrations**
Current migrations:
```
001_identity_schema.ts           ← Organizations, users, roles
002_modules_subscriptions.ts     ← Subscription management
003_oauth2.ts                    ← OAuth tokens and clients
...
108_oauth_nullable_org.ts        ← Latest migration
```

Each migration would need to be:
- Converted from SQL to MongoDB schema
- Tested to ensure data consistency
- Validated against business logic

### 2. **Relational Complexity**
Current structure:
```
Organizations (1) ──→ (N) Users
         ↓
      (N) Departments
         ↓
      (N) Locations
         ↓
      (N) Roles
         ↓
   (N) Permissions
```

MongoDB requires restructuring this:
- Embedding related documents
- Managing references between collections
- Handling denormalization tradeoffs

### 3. **Service Layer Rewrite**
50+ services use Knex.js queries:
```
packages/server/src/services/
  ├── auth/
  ├── org/
  ├── user/
  ├── employee/
  ├── attendance/
  ├── leave/
  ├── document/
  ├── announcement/
  ├── policy/
  ├── email/
  ├── email-template/
  ├── billing/
  ├── probation/
  ├── chat/
  ├── ... (and 35+ more)
```

Each needs:
- MySQL query → MongoDB query conversion
- Aggregation pipeline rewriting
- Testing

### 4. **Transactions & Data Integrity**
Current relational features:
```sql
-- Atomic transactions
BEGIN;
INSERT INTO organizations ...
INSERT INTO users ...
INSERT INTO roles ...
COMMIT;
```

MongoDB equivalent:
- Multi-document transactions (less reliable)
- More complex rollback logic
- Data consistency concerns

---

## Recommended Alternatives

### Option 1: Keep MySQL, Use Free Tier (Best)
```bash
# Use db4free.net (Free MySQL hosting)
1. Go to: https://www.db4free.net/
2. Create account
3. Create database: empcloud
4. Zero code changes needed
5. Project runs immediately
```

**Pros:**
- ✅ Zero effort
- ✅ No code changes
- ✅ All features work
- ✅ 5 minutes to setup

**Cons:**
- Needs internet connection

### Option 2: Run MongoDB Locally (Easier than conversion)
```bash
# If you want MongoDB for learning
# But keep codebase on MySQL

# Download MongoDB Community Edition
# Run locally: mongod

# For this project, still use MySQL
# This keeps compatibility
```

**Pros:**
- ✅ Learn MongoDB
- ✅ Project still works
- ✅ Can experiment separately

**Cons:**
- Requires local installation

### Option 3: Hybrid Approach (Advanced)
```
Keep MySQL for:
  - Core data (users, orgs, permissions)
  - Relational integrity
  
Use MongoDB for:
  - Chat messages (documents)
  - Activity logs (documents)
  - File attachments (documents)
  - Analytics (timeseries)
```

**Pros:**
- ✅ Best of both worlds
- ✅ Minimal code changes
- ✅ No massive rewrite

**Cons:**
- Requires careful planning

---

## If You Still Want to Convert...

Here's what you'd need to do:

### Phase 1: Schema Conversion (40-60 hours)

**1. Create MongoDB Collections**

Replace Knex migrations with MongoDB schema:

```javascript
// Old (MySQL/Knex)
knex.schema.createTable('organizations', (t) => {
  t.bigIncrements('id');
  t.string('name', 150);
  t.string('domain', 100);
  t.timestamps();
});

// New (MongoDB)
db.createCollection('organizations', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['_id', 'name'],
      properties: {
        _id: { bsonType: 'objectId' },
        name: { bsonType: 'string' },
        domain: { bsonType: 'string' },
        created_at: { bsonType: 'date' },
        updated_at: { bsonType: 'date' }
      }
    }
  }
});
```

**2. Create Indexes**

```javascript
db.organizations.createIndex({ domain: 1 }, { unique: true });
db.organizations.createIndex({ created_at: 1 });
```

### Phase 2: Driver Changes (20 hours)

Replace Knex.js with MongoDB driver:

```bash
# Remove
npm uninstall knex mysql2

# Add MongoDB driver
npm install mongodb mongoose
# OR
npm install @mongodb/client
```

### Phase 3: Query Rewriting (60-80 hours)

Convert all queries:

```javascript
// Old (Knex/MySQL)
const users = await db('users')
  .where('organization_id', orgId)
  .whereIn('status', [0, 1])
  .join('roles', 'users.role_id', 'roles.id')
  .select('users.*', 'roles.name')
  .limit(10);

// New (MongoDB)
const users = await db.collection('users').aggregate([
  { $match: { organization_id: orgId, status: { $in: [0, 1] } } },
  { $lookup: { 
      from: 'roles',
      localField: 'role_id',
      foreignField: '_id',
      as: 'role'
    }
  },
  { $unwind: '$role' },
  { $limit: 10 }
]).toArray();
```

### Phase 4: Service Updates (40-60 hours)

Rewrite 50+ service files:
- `auth.service.ts`
- `user.service.ts`
- `employee.service.ts`
- ... and 47 more

### Phase 5: Testing (40-60 hours)

- Unit tests (all services)
- Integration tests (APIs)
- E2E tests (Playwright)
- Stress testing
- Data migration validation

---

## MongoDB-First Alternatives

If you want to START with MongoDB instead of converting:

### Option A: Use MongoDB Atlas (Cloud)
```
1. Go to: https://www.mongodb.com/cloud/atlas
2. Create free cluster (500MB)
3. Get connection string
4. Use new MongoDB driver
5. Rewrite 50+ service files
```

Time: ~200 hours (conversion effort)

### Option B: Use Local MongoDB
```bash
# Install MongoDB Community Edition
# Run: mongod
# Create database: empcloud
# Same conversion effort: ~200 hours
```

---

## What I Recommend

### For the EmpCloud Project:

**✅ BEST OPTION: Keep MySQL, use free db4free.net**
- Time to setup: 5 minutes
- Code changes: 0
- Full functionality: Yes
- Cost: Free
- Effort: Minimal

```bash
1. Go to: db4free.net
2. Create database (2 min)
3. Update .env (1 min)
4. Run app (1 min)
```

**⚠️ NOT RECOMMENDED: Convert to MongoDB**
- Time to convert: 200+ hours
- Code changes: 50+ files
- Risk: Very high
- Testing needed: Extensive
- Bugs introduced: Many

---

## Summary

| Factor | MySQL | MongoDB |
|--------|-------|---------|
| Current Project Support | ✅ Yes | ❌ No |
| Effort to Setup | ⭐ 5 min | ⭐⭐⭐⭐⭐ 200 hrs |
| Code Changes | ✅ 0 | ❌ Massive |
| Reliability | ✅ Proven | ⚠️ Needs testing |
| Free Option | ✅ db4free | ✅ MongoDB Atlas |
| Recommendation | ✅ USE THIS | ❌ Not for this project |

---

## Conclusion

**DO NOT convert EmpCloud from MySQL to MongoDB.**

**Instead:**
1. Use free MySQL at db4free.net (5 minutes)
2. Project runs immediately
3. All features work
4. Zero effort

**If you want MongoDB:**
- Use it for a NEW project
- Not for converting existing one
- EmpCloud is optimized for MySQL/relational data

---

## Alternative: Use MongoDB for Specific Features

You could use MongoDB for new features while keeping MySQL for core:

```
MySQL (Core):
  ├── Organizations
  ├── Users
  ├── Permissions
  ├── Attendance
  └── Leave

MongoDB (Add-ons):
  ├── Chat messages
  ├── Activity logs
  ├── File attachments
  └── Analytics
```

This requires:
- **Time:** 40-60 hours (not 200)
- **Impact:** Minimal (not massive)
- **Risk:** Low (isolated)

---

## Questions?

If you want MongoDB:
- For learning: Set up local MongoDB separately
- For production: Use MongoDB Atlas (free tier)
- For this project: Keep MySQL

**Recommended:** Use free MySQL at db4free.net and get started in 5 minutes.
