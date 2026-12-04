# MongoDB Conversion Strategy - Detailed Implementation Plan

## Current Status

✅ **Completed:**
- MongoDB driver installed
- Connection module created
- Query builder implemented
- Database adapter layer designed
- Data migration script ready
- Service loader pattern designed
- auth.service.mongo.ts template created
- Comprehensive documentation written

❌ **Issue**: Existing codebase heavily uses `getDB()` and assumes Knex API throughout all 50+ service files and routes. Direct replacement will require systematic conversion of each service.

---

## Two Recommended Approaches

### Approach A: Phased Service Conversion (Recommended - What We've Started)

**Timeline**: 6-8 weeks, systematic service-by-service conversion

**Steps**:
1. Convert ONE service at a time (auth → user → org → etc.)
2. Create `.mongo.ts` version alongside `.service.ts`
3. Update routes to use service loader `getService()`
4. Test thoroughly with Playwright
5. Move to next service
6. Gradually replace all services

**Advantages**:
- Minimal risk - each service isolated
- Can test incrementally
- Easy rollback if issues
- Keep MySQL as fallback during transition
- Can deploy to prod gradually (canary deployment)

**Disadvantages**:
- More manual work (50+ service files)
- Takes longer (6-8 weeks)
- Need to maintain dual code paths temporarily

### Approach B: Comprehensive DB Adapter (Alternative)

**Timeline**: 2-3 weeks initial setup, then faster service conversion

**Steps**:
1. Create a universal adapter that wraps MongoDB to look like Knex
2. Monkey-patch `getDB()` to return this adapter
3. All existing code works unchanged with MongoDB
4. Services don't need conversion, just migrate data

**Advantages**:
- Minimal code changes
- All services work immediately
- Faster rollout (days not weeks)
- No need for `.mongo.ts` files

**Disadvantages**:
- Complex adapter layer needed
- Performance may be suboptimal (wrapper overhead)
- Harder to debug issues
- Less flexibility for MongoDB-specific optimizations
- Risk of adapter bugs affecting all code paths

---

## Recommended Path Forward: Hybrid Approach

**Phase 1 (TODAY - 1 week)**: Convert 4 core services
- auth.service
- user.service
- org.service
- oauth.service

**Phase 2 (Week 2-3)**: Convert HRMS services
- employee.service
- attendance.service
- leave.service
- probation.service

**Phase 3 (Week 4-5)**: Convert feature services
- email-template.service
- announcement.service
- policy.service
- document.service
- notification.service
- chat.service

**Phase 4 (Week 6-8)**: Remaining services using faster pattern-matching

---

## Implementation for Auth Service (TODAY)

### Step 1: Create MongoDB Version ✅
Already done: `auth.service.mongo.ts`

### Step 2: Update Auth Routes

**File**: `packages/server/src/api/routes/auth.routes.ts`

Replace:
```typescript
import { register, login, changePassword } from "../../services/auth/auth.service.js";
```

With:
```typescript
import { getService } from "../../db/service-loader.js";

// At route handler start:
const authService = await getService('auth');
const { register, login, changePassword } = authService;
```

### Step 3: Add Environment Variable

**File**: `.env`
```
DB_TYPE=mongodb
MONGODB_URI=mongodb://localhost:27017/empcloud
```

### Step 4: Test

```bash
# Install MongoDB locally
docker run -d -p 27017:27017 mongo:7

# Set env var
export DB_TYPE=mongodb

# Run migration
tsx packages/server/src/db/migrate-mysql-to-mongo.ts

# Start server
pnpm dev

# Test
npm run playwright test e2e/e2e-auth.spec.ts
```

---

## Quick Reference: Service Conversion Checklist

For each service, follow this template:

### 1. Create `.mongo.ts` Version
```typescript
// packages/server/src/services/[service]/[service].service.mongo.ts

import { table, transaction } from "../../db/db-adapter.js";
// Copy function signatures from .service.ts
// Replace all db() calls with table()
// Test thoroughly
```

### 2. Update Imports in Routes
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

### 4. Verify Data
```bash
mongosh mongodb://localhost:27017/empcloud
```

---

## Query Pattern Quick Reference

| Operation | Knex | MongoDB |
|-----------|------|---------|
| Select all | `db('users').select('*')` | `table('users').all()` |
| Find one | `db('users').where({email}).first()` | `table('users').first({email})` |
| Find by ID | `db('users').where({id}).first()` | `table('users').byId(id)` |
| Insert | `await db('users').insert(data)` returns `[id]` | `const r = await table('users').insert(data)` returns object with `._id` |
| Update | `db('users').where({id}).update(data)` | `table('users').update({_id: id}, data)` |
| Delete | `db('users').where({id}).delete()` | `table('users').delete({_id: id})` |
| Count | `db('users').count()` | `table('users').count()` |
| Transaction | `db.transaction(cb)` | `transaction(cb)` |
| Join | `db('users').leftJoin('orgs'...)` | Aggregation `$lookup` |

---

## Critical Data Integrity Checks

Before deploying to production:

```bash
# Check row counts match
mongosh << 'EOF'
db.users.countDocuments()      // Compare to MySQL count
db.organizations.countDocuments()
db.attendance.countDocuments()
db.leave_applications.countDocuments()
EOF

# Check sample records
mongosh << 'EOF'
db.users.findOne({email: "user@example.com"})
db.organizations.findOne({_id: 1})
EOF

# Check indexes created
mongosh << 'EOF'
db.users.getIndexes()
db.attendance.getIndexes()
EOF
```

---

## Rollback Procedure

If production deployment has issues:

1. **Immediate Rollback** (< 5 minutes)
   ```bash
   # In .env
   DB_TYPE=mysql
   
   # Restart server
   pm2 restart empcloud-server
   ```

2. **Data Recovery** (if needed)
   ```bash
   # MySQL backup restore
   mysql -u root -p empcloud < /backups/empcloud-latest.sql
   ```

3. **Root Cause Analysis**
   - Check server logs for errors
   - Verify MongoDB connection string
   - Review migration script output
   - Check data integrity in MongoDB

---

## Success Metrics

For each converted service, verify:

- [ ] All functions export with same signatures
- [ ] No type errors in routes
- [ ] Builds successfully: `pnpm build`
- [ ] Starts without connection errors: `pnpm dev`
- [ ] Can login: `curl -X POST /api/v1/auth/login`
- [ ] E2E tests pass: `npm run playwright test`
- [ ] Data in MongoDB matches MySQL (counts, checksums)
- [ ] No sensitive data in logs (passwords, tokens)
- [ ] Sub-200ms response times for core queries

---

## Resources

- **MongoDB Docs**: https://docs.mongodb.com/
- **MongoDB Aggregation**: https://docs.mongodb.com/manual/reference/operator/aggregation/
- **Migration Tool**: `src/db/migrate-mysql-to-mongo.ts`
- **Query Builder**: `src/db/mongo-query-builder.ts`
- **DB Adapter**: `src/db/db-adapter.ts`
- **Conversion Guide**: `MONGODB_SERVICE_CONVERSION_GUIDE.md`

---

## Next Steps (Execute in Order)

### TODAY
1. ✅ Verify MongoDB infrastructure files are correct
2. ✅ Confirm auth.service.mongo.ts is ready
3. 🔄 **Install MongoDB locally** (Docker recommended)
4. 🔄 **Run migration script** to verify data transfer
5. 🔄 **Update auth.routes.ts** to use service loader
6. 🔄 **Test auth endpoints** manually
7. 🔄 **Run Playwright auth tests**

### TOMORROW
8. Convert user.service.ts
9. Convert org.service.ts
10. Convert oauth.service.ts
11. Test full auth flow

### WEEK 2
12-18. Convert HRMS services
19-24. Convert feature services

### WEEK 3-8
25+. Remaining services at faster pace

---

## Questions to Answer Before Starting

1. **Are you going full MongoDB or hybrid?**
   - Full: All 50+ services
   - Hybrid: Keep MySQL for core, MongoDB for new features
   
2. **Target environment?**
   - Local dev first (easiest)
   - Then staging (pre-prod verification)
   - Then production (canary/gradual rollout)

3. **Data retention?**
   - Keep MySQL backup for 30 days?
   - Full backup before first migration?

4. **Performance baseline?**
   - Benchmark MySQL query times now?
   - Target equivalent or better MongoDB performance?

---

**Recommendation**: Start with Approach A (phased conversion) + local dev testing. Convert auth service today as proof-of-concept. If successful, continue with user, org, oauth services this week. This gives you confidence before moving to remaining 46 services.

Would you like to proceed with testing the auth service conversion right now?
