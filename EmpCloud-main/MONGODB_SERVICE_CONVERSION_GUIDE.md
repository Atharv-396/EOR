# MongoDB Service Conversion Guide

This guide helps convert EmpCloud services from Knex.js (MySQL) to MongoDB.

## Pattern Conversion Reference

### 1. Basic Queries

#### MySQL (Knex)
```typescript
// Select all
await db('users').select('*');

// Select with filter
await db('users').where({ email: 'test@example.com' }).first();

// Select by ID
await db('users').where({ id: userId }).first();
```

#### MongoDB
```typescript
// Select all
await table('users').all();

// Select with filter
await table('users').first({ email: 'test@example.com' });

// Select by ID
await table('users').byId(userId);
```

### 2. Insert Operations

#### MySQL
```typescript
const [userId] = await db('users').insert({
  email: 'test@example.com',
  name: 'Test User',
  created_at: new Date(),
});
```

#### MongoDB
```typescript
const result = await table('users').insert({
  email: 'test@example.com',
  name: 'Test User',
  created_at: new Date(),
});
const userId = result._id; // ObjectId
```

### 3. Update Operations

#### MySQL
```typescript
await db('users').where({ id: userId }).update({
  name: 'Updated Name',
  updated_at: new Date(),
});
```

#### MongoDB
```typescript
await table('users').update(
  { _id: userId },
  { name: 'Updated Name', updated_at: new Date() }
);
```

### 4. Delete Operations

#### MySQL
```typescript
await db('users').where({ id: userId }).delete();
```

#### MongoDB
```typescript
await table('users').delete({ _id: userId });
```

### 5. Transactions

#### MySQL
```typescript
await db.transaction(async (trx) => {
  const [orgId] = await trx('organizations').insert({ name: 'Org' });
  await trx('users').insert({ organization_id: orgId, ... });
  return { orgId };
});
```

#### MongoDB
```typescript
await transaction(async (trx) => {
  const org = await trx.table('organizations').insert({ name: 'Org' });
  const orgId = org._id;
  await trx.table('users').insert({ organization_id: orgId, ... });
  return { orgId };
});
```

### 6. Joins & Lookups

#### MySQL
```typescript
await db('users')
  .leftJoin('organizations', 'users.organization_id', 'organizations.id')
  .where({ 'users.organization_id': orgId })
  .select('users.*', 'organizations.name as org_name');
```

#### MongoDB (Aggregation Pipeline)
```typescript
await table('users').aggregate([
  { $match: { organization_id: orgId } },
  {
    $lookup: {
      from: 'organizations',
      localField: 'organization_id',
      foreignField: '_id',
      as: 'organization',
    },
  },
  { $unwind: '$organization' },
  {
    $project: {
      'organization.name': 1,
      // ... other fields
    },
  },
]);
```

### 7. Filtering & Comparisons

#### MySQL
```typescript
await db('users')
  .where('created_at', '>=', startDate)
  .where('status', '!=', 0)
  .select('*');
```

#### MongoDB
```typescript
await table('users').all({
  created_at: { $gte: startDate },
  status: { $ne: 0 },
});
```

### 8. Count & Aggregation

#### MySQL
```typescript
const count = await db('attendance')
  .where({ organization_id: orgId, date: today })
  .count('*');

const grouped = await db('attendance')
  .where({ organization_id: orgId })
  .groupBy('user_id')
  .select('user_id')
  .count('* as total');
```

#### MongoDB
```typescript
const count = await table('attendance').count({
  organization_id: orgId,
  date: today,
});

const grouped = await table('attendance').aggregate([
  { $match: { organization_id: orgId } },
  { $group: { _id: '$user_id', total: { $sum: 1 } } },
]);
```

### 9. Sorting & Pagination

#### MySQL
```typescript
const results = await db('users')
  .where({ organization_id: orgId })
  .orderBy('created_at', 'desc')
  .limit(10)
  .offset(20);
```

#### MongoDB
```typescript
// Use aggregation for consistency
const results = await table('users').aggregate([
  { $match: { organization_id: orgId } },
  { $sort: { created_at: -1 } },
  { $skip: 20 },
  { $limit: 10 },
]);
```

### 10. Increment Fields

#### MySQL
```typescript
await db('organizations')
  .where({ id: orgId })
  .increment('current_user_count', 1);
```

#### MongoDB
```typescript
await table('organizations').increment(
  { _id: orgId },
  'current_user_count',
  1
);
```

## Service Conversion Checklist

For each service you convert:

- [ ] Replace `import { getDB } from "..."` with `import { table, transaction } from "..."`
- [ ] Convert all `db('table')` to `table('table')`
- [ ] Replace `.where()` filters with MongoDB query objects
- [ ] Convert `.first()` to `.first(filter)` or `.byId(id)`
- [ ] Update `.insert()` to handle returned `_id` instead of array
- [ ] Replace `.update()` with two-argument form: `.update(filter, data)`
- [ ] Replace `.delete()` with `.delete(filter)`
- [ ] Convert transactions from Knex to `transaction()` helper
- [ ] Replace JOINs with `$lookup` aggregation
- [ ] Replace GROUP BY with `$group` aggregation
- [ ] Update any raw SQL with aggregation pipelines
- [ ] Test thoroughly with MongoDB

## Important Notes

1. **ID Handling**: MongoDB uses `_id` (ObjectId) instead of numeric IDs. The migration script converts `id` → `_id`.

2. **Organization Filtering**: All queries MUST filter by `organization_id` for multi-tenancy. This is non-negotiable.

3. **Transactions**: MongoDB transactions are session-based. The `transaction()` helper handles this.

4. **Aggregation**: Complex queries should use aggregation pipelines for performance.

5. **Indexes**: Make sure indexes are created for frequently queried fields (see `mongo-connection.ts`).

## Conversion Priority

**Phase 1 (20 hrs)** - Core services:
1. auth.service.ts
2. user.service.ts
3. org.service.ts
4. oauth.service.ts

**Phase 2 (30 hrs)** - HRMS services:
5. employee.service.ts
6. attendance.service.ts
7. leave.service.ts
8. probation.service.ts

**Phase 3 (30 hrs)** - Feature services:
9. email-template.service.ts
10. announcement.service.ts
11. policy.service.ts
12. document.service.ts
13. notification.service.ts

**Phase 4 (30 hrs)** - Other services:
14. chat.service.ts
15. billing.service.ts
16. audit.service.ts
17. +35 more services

## Testing After Conversion

1. Build: `pnpm build`
2. Set `DB_TYPE=mongodb` in `.env`
3. Start MongoDB: `docker run -d -p 27017:27017 mongo:7`
4. Run migrations: `tsx src/db/migrate-mysql-to-mongo.ts`
5. Start server: `pnpm dev`
6. Run Playwright tests: `npx playwright test`
