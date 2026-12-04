# MongoDB Conversion — Complete Roadmap

## Status: Conversion Infrastructure Started (3% Complete)

**What's done:**
- ✅ MongoDB connection module created
- ✅ Configuration updated for MongoDB support
- ✅ Index creation script ready

**What remains:**
- ❌ 50+ service files need conversion (100+ hours)
- ❌ 200+ queries need rewriting (60+ hours)
- ❌ Testing and bug fixes (60+ hours)
- ❌ Deployment setup (20+ hours)

---

## Phase-by-Phase Roadmap

### PHASE 1: Setup Infrastructure (20 hours) — IN PROGRESS

**What's needed:**

1. **Update main connection wrapper**
```typescript
// packages/server/src/db/connection.ts
// Needs to decide between Knex or MongoDB based on config
```

2. **Create MongoDB schema module**
```typescript
// packages/server/src/db/schemas/
// Define validators and collection structure
```

3. **Install MongoDB driver**
```bash
npm install mongodb
npm uninstall knex  # Optional, can keep for backward compat
```

4. **Update package.json scripts**
```json
{
  "dev": "DB_TYPE=mongodb tsx watch src/index.ts",
  "start": "DB_TYPE=mongodb node dist/index.js"
}
```

5. **Environment setup**
```env
DB_TYPE=mongodb
MONGODB_URI=mongodb://localhost:27017/empcloud
```

**Effort:** 20 hours

---

### PHASE 2: Core Services Conversion (100 hours) — NOT STARTED

Convert these services in priority order:

**Tier 1: Authentication & Identity (20 hours)**
- [ ] `auth.service.ts` — Login, tokens, JWT
- [ ] `user.service.ts` — User CRUD
- [ ] `org.service.ts` — Organization management
- [ ] `oauth.service.ts` — OAuth2/OIDC flows

**Tier 2: HRMS Core (30 hours)**
- [ ] `employee.service.ts` — Employee profiles
- [ ] `attendance.service.ts` — Attendance tracking
- [ ] `leave.service.ts` — Leave management
- [ ] `probation.service.ts` — Probation tracking

**Tier 3: Business Features (25 hours)**
- [ ] `email-template.service.ts` — Email templates
- [ ] `announcement.service.ts` — Announcements
- [ ] `policy.service.ts` — Company policies
- [ ] `document.service.ts` — Document management
- [ ] `notification.service.ts` — Notifications

**Tier 4: Advanced Features (25 hours)**
- [ ] `chat.service.ts` — Employee chat
- [ ] `billing.service.ts` — Billing integration
- [ ] `audit.service.ts` — Audit logging
- [ ] `permission.service.ts` — RBAC
- [ ] ... and 35 more services

**Effort:** 100 hours

---

### PHASE 3: Query & Aggregation Pipeline Conversion (60 hours) — NOT STARTED

**Common patterns to convert:**

#### Pattern 1: Simple SELECT
```typescript
// MySQL (Knex)
const user = await db('users').where({email, organization_id: orgId}).first();

// MongoDB
const user = await collection('users').findOne({email, organization_id: orgId});
```

#### Pattern 2: JOIN Operations
```typescript
// MySQL (Knex)
const data = await db('users')
  .join('roles', 'users.role_id', 'roles.id')
  .select('users.*', 'roles.name')
  .where({organization_id: orgId});

// MongoDB (Aggregation Pipeline)
const data = await collection('users').aggregate([
  {$match: {organization_id: orgId}},
  {$lookup: {
    from: 'roles',
    localField: 'role_id',
    foreignField: '_id',
    as: 'role'
  }},
  {$unwind: '$role'},
  {$project: {'role._id': 0}}
]).toArray();
```

#### Pattern 3: Pagination
```typescript
// MySQL (Knex)
const data = await db('users')
  .limit(10)
  .offset((page - 1) * 10)
  .orderBy('created_at', 'desc');

// MongoDB
const data = await collection('users')
  .find({})
  .sort({created_at: -1})
  .skip((page - 1) * 10)
  .limit(10)
  .toArray();
```

#### Pattern 4: Aggregation
```typescript
// MySQL (Knex)
const stats = await db('attendance')
  .where({organization_id: orgId})
  .select(db.raw('COUNT(*) as total, AVG(hours_worked) as avg_hours'))
  .groupBy('date');

// MongoDB
const stats = await collection('attendance').aggregate([
  {$match: {organization_id: orgId}},
  {$group: {
    _id: '$date',
    total: {$sum: 1},
    avg_hours: {$avg: '$hours_worked'}
  }}
]).toArray();
```

**Effort:** 60 hours (systematically convert 200+ queries)

---

### PHASE 4: Testing & Bug Fixes (60 hours) — NOT STARTED

**What needs testing:**

1. **Unit tests** (20 hours)
   - Each service function
   - Error cases
   - Edge cases

2. **Integration tests** (20 hours)
   - API endpoints
   - Database interactions
   - Transactions

3. **E2E tests** (15 hours)
   - Playwright tests
   - User workflows
   - Full scenarios

4. **Performance testing** (5 hours)
   - Query performance
   - Index effectiveness
   - Bulk operations

**Effort:** 60 hours

---

### PHASE 5: Deployment & Migration (20 hours) — NOT STARTED

**What's needed:**

1. **MongoDB setup** (5 hours)
   - Local development
   - Docker configuration
   - MongoDB Atlas setup

2. **Data migration** (10 hours)
   - If migrating from MySQL
   - Data validation
   - Rollback plan

3. **Performance optimization** (5 hours)
   - Index tuning
   - Query optimization
   - Caching strategy

**Effort:** 20 hours

---

## Total Effort Breakdown

| Phase | Hours | Status |
|-------|-------|--------|
| Phase 1: Infrastructure | 20 | In progress |
| Phase 2: Services | 100 | Not started |
| Phase 3: Queries | 60 | Not started |
| Phase 4: Testing | 60 | Not started |
| Phase 5: Deployment | 20 | Not started |
| **TOTAL** | **260** | **~3% complete** |

---

## Implementation Order

### Week 1: Infrastructure & Core
1. Finish Phase 1 setup (20 hours)
2. Convert Tier 1 services (auth, user, org) (20 hours)
3. Test basic functionality

### Week 2-3: HRMS Features
1. Convert Tier 2 services (employee, attendance, leave) (30 hours)
2. Convert Tier 3 services (email, announcement, policy) (25 hours)
3. Test HRMS workflows

### Week 4: Advanced Features
1. Convert Tier 4 services (chat, billing, audit) (25 hours)
2. Convert remaining services (25 hours)

### Week 5: Queries & Optimization
1. Convert all aggregation pipelines (60 hours)
2. Optimize MongoDB queries

### Week 6: Testing
1. Unit tests (20 hours)
2. Integration tests (20 hours)
3. E2E tests (15 hours)
4. Bug fixes (5 hours)

### Week 7: Deployment
1. MongoDB setup (5 hours)
2. Data migration (10 hours)
3. Performance optimization (5 hours)

---

## Per-Service Conversion Template

Here's how to convert each service:

### 1. Find the service file
```
packages/server/src/services/[name]/[name].service.ts
```

### 2. Identify all queries
```typescript
// Look for db.table(...) or db.select(...) patterns
```

### 3. Create new MongoDB version
```typescript
// Replace Knex with MongoDB syntax
```

### 4. Test thoroughly
```typescript
// Write tests
// Run tests
// Verify results match MySQL
```

### 5. Update callers
```typescript
// Update routes and other services
// Ensure no Knex references remain
```

---

## MongoDB vs Knex Query Cheat Sheet

### CRUD Operations
```typescript
// CREATE
// Knex
db('users').insert({name, email});
// MongoDB
collection('users').insertOne({name, email});

// READ
// Knex
db('users').where({id: 1}).first();
// MongoDB
collection('users').findOne({_id: 1});

// UPDATE
// Knex
db('users').where({id: 1}).update({name: 'new'});
// MongoDB
collection('users').updateOne({_id: 1}, {$set: {name: 'new'}});

// DELETE
// Knex
db('users').where({id: 1}).delete();
// MongoDB
collection('users').deleteOne({_id: 1});
```

### Complex Queries
```typescript
// FILTERING
// Knex
db('users').where('status', 1).whereIn('role', [1, 2]).where('created_at', '>', date);
// MongoDB
collection('users').find({status: 1, role: {$in: [1, 2]}, created_at: {$gt: date}});

// SORTING & PAGINATION
// Knex
db('users').orderBy('created_at', 'desc').limit(10).offset(20);
// MongoDB
collection('users').find({}).sort({created_at: -1}).limit(10).skip(20);

// COUNTING
// Knex
db('users').count('id');
// MongoDB
collection('users').countDocuments({});

// AGGREGATION
// Knex
db('attendance').groupBy('user_id').select('user_id', db.raw('COUNT(*) as count'));
// MongoDB
collection('attendance').aggregate([
  {$group: {_id: '$user_id', count: {$sum: 1}}}
]);
```

---

## Critical Decisions Made

1. **Keep MySQL driver compatibility** — Can support both simultaneously during transition
2. **Use MongoDB 4.4+ aggregation pipelines** — More powerful than joins
3. **No schema migrations** — Use validators for schema enforcement
4. **Index-first approach** — Create indexes upfront for performance

---

## Risks & Mitigations

| Risk | Severity | Mitigation |
|------|----------|-----------|
| Data loss during migration | High | Backup MySQL, validate data |
| Performance degradation | High | Test queries, tune indexes |
| Bug introduction | High | Comprehensive testing |
| Team onboarding | Medium | MongoDB training |
| Rollback difficulty | High | Keep MySQL as fallback |

---

## Success Criteria

- [ ] All 50+ services converted
- [ ] All 200+ queries working
- [ ] 95%+ test coverage
- [ ] Performance within 10% of MySQL
- [ ] Zero production issues
- [ ] Team trained on MongoDB

---

## Recommended Approach

**Given the massive scope (260 hours):**

### Option 1: Full Conversion (Recommended if committed)
- 6-8 weeks of full-time development
- Systematic phase-by-phase approach
- Comprehensive testing
- Production-ready result

### Option 2: Hybrid Approach (Recommended if limited time)
- Keep MySQL for core (users, org, permissions, attendance, leave)
- Use MongoDB for new features (chat, logs, analytics)
- 40-60 hours of work
- Lower risk
- Can add MongoDB gradually

### Option 3: Standalone MongoDB Project (Recommended for learning)
- Create new Node.js + MongoDB project
- Keep EmpCloud on MySQL
- Learn MongoDB without risk
- 2-3 hours
- Safe experimentation

---

## Conclusion

**The MongoDB conversion is achievable but requires:**
- 260+ hours of development
- 6-8 weeks of full-time work
- Comprehensive testing
- Careful planning

**Start with Phase 1 infrastructure, then systematically convert services using the template provided.**

Would you like to proceed with Phase 1, or use the Hybrid Approach instead?
