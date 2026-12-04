# MongoDB Setup (If You Really Want It)

## ⚠️ READ FIRST

**This project is built for MySQL.** Converting to MongoDB requires 200+ hours of work.

**Better options:**
1. ✅ Use free MySQL (db4free.net) - 5 minutes
2. ✅ Learn MongoDB separately - 2 hours
3. ✅ Use MongoDB for new features - 40 hours

**Converting EmpCloud to MongoDB:**
- ❌ Requires rewriting 50+ files
- ❌ 108 migrations to convert
- ❌ 200+ hours of work
- ❌ High risk of bugs
- ❌ Not recommended

---

## If You Still Want MongoDB...

### Option 1: MongoDB Atlas (Cloud) - Recommended

**Step 1: Create MongoDB Atlas Account**
```
1. Go to: https://www.mongodb.com/cloud/atlas
2. Click "Register"
3. Create account (email + password)
4. Verify email
5. Create organization
```

**Step 2: Create Cluster**
```
1. Click "Create a Deployment"
2. Choose "M0 Free" (free tier)
3. Choose region (closest to you)
4. Create Cluster
```

**Step 3: Get Connection String**
```
1. Click "Database" → "Connect"
2. Choose "Drivers"
3. Select "Node.js"
4. Version 4.0 or later
5. Copy connection string:
   mongodb+srv://user:password@cluster.mongodb.net/database...
```

**Step 4: Create .env.mongodb File**
```env
# MongoDB instead of MySQL
DB_TYPE=mongodb
DB_URL=mongodb+srv://user:password@cluster.mongodb.net/empcloud?retryWrites=true&w=majority
```

### ❌ STOP HERE

You still need to:
1. Install MongoDB driver: `npm install mongodb mongoose`
2. Remove MySQL driver: `npm uninstall knex mysql2`
3. Rewrite 50+ service files
4. Convert 108 migrations
5. Rewrite 200+ queries
6. Test everything
7. Fix bugs

**Time: 200+ hours**
**Complexity: Extreme**
**Success rate: Low**

---

## Option 2: Local MongoDB

**Step 1: Download MongoDB**
```
1. Go to: https://www.mongodb.com/try/download/community
2. Download Community Edition
3. Install
4. Start MongoDB service
```

**Step 2: Configure**
```bash
# Create data directory
mkdir C:\MongoDB\data

# Start MongoDB
mongod --dbpath "C:\MongoDB\data"
```

**Step 3: Verify Connection**
```bash
# In new terminal
mongo

# Should show: > 
# (MongoDB shell)
```

### ❌ STILL NEED TO CONVERT

Same 200+ hours of conversion work.

---

## Why Not to Convert EmpCloud

### Current Architecture (MySQL/Knex)

```typescript
// Email templates table
table.bigIncrements('id');
table.bigInteger('organization_id');
table.string('template_key', 100);
table.string('subject', 255);
table.text('body');
table.timestamps();
table.unique(['organization_id', 'template_key']);
```

### MongoDB Equivalent

```typescript
db.createCollection('email_templates', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['_id', 'organization_id', 'template_key'],
      properties: {
        _id: { bsonType: 'objectId' },
        organization_id: { bsonType: 'long' },
        template_key: { bsonType: 'string' },
        subject: { bsonType: 'string' },
        body: { bsonType: 'string' },
        created_at: { bsonType: 'date' },
        updated_at: { bsonType: 'date' }
      }
    }
  }
});

// Create indexes
db.email_templates.createIndex(
  { organization_id: 1, template_key: 1 }, 
  { unique: true }
);
```

### Then Rewrite All Queries

```typescript
// OLD (Knex/MySQL)
const template = await db('email_templates')
  .where('organization_id', orgId)
  .where('template_key', key)
  .first();

// NEW (MongoDB)
const template = await db.collection('email_templates').findOne({
  organization_id: orgId,
  template_key: key
});
```

**Multiply this by 1000+ queries across 50+ files.**

---

## What You'd Need to Do

### 1. Install MongoDB Drivers (~2 hours)
```bash
npm install mongodb mongoose dotenv
npm uninstall knex mysql2
```

### 2. Create MongoDB Schemas (~40 hours)
- Convert 108 SQL migrations to MongoDB collections
- Create validators for each collection
- Set up indexes
- Handle relationships differently

### 3. Rewrite Service Layer (~100 hours)
Services to rewrite:
```
├── auth.service.ts
├── user.service.ts
├── employee.service.ts
├── attendance.service.ts
├── leave.service.ts
├── document.service.ts
├── announcement.service.ts
├── policy.service.ts
├── probation.service.ts
├── email-template.service.ts
├── chat.service.ts
├── ... (40+ more files)
```

### 4. Test Everything (~60 hours)
- Unit tests
- Integration tests
- E2E tests
- Bug fixes
- Performance optimization

### 5. Fix Bugs Discovered in Testing (~60 hours)
- Data consistency issues
- Missing transactions
- Relationship problems
- Query performance issues

**Total: 200+ hours (5+ weeks of full-time work)**

---

## The Reality

### Converting EmpCloud to MongoDB

```
Effort:    ████████████████████ (200+ hours)
Complexity: ███████████████████████ (Extreme)
Risk:       ███████████████████ (High)
Bugs:       ████████ (Many)
Time:       5-8 weeks
Cost:       ~$10,000 in developer time
```

### Using MongoDB Separately

```
Effort:    █ (2 hours)
Complexity: ██ (Simple)
Risk:       (None)
Bugs:       (None)
Time:       1-2 hours
Cost:       $0
```

---

## Recommended Path

### If You Want MongoDB

**Don't convert EmpCloud.** Instead:

```
1. Create new MongoDB project
2. Use as learning project
3. Keep EmpCloud on MySQL
4. Run both together if needed
5. Use MongoDB for new experiments
```

### Sample New MongoDB Project
```bash
# Create new project
mkdir my-mongodb-project
cd my-mongodb-project
npm init -y
npm install express mongoose dotenv

# Create server.js with MongoDB
# Add routes, controllers, models
# Learn MongoDB without risk
```

---

## Summary

| Option | Time | Effort | Risk | Recommendation |
|--------|------|--------|------|-----------------|
| **MySQL (db4free)** | 5 min | ⭐ | None | ✅ USE THIS |
| **Learn MongoDB (separate)** | 2 hrs | ⭐⭐ | None | ✅ GOOD FOR LEARNING |
| **MongoDB (hybrid)** | 40 hrs | ⭐⭐⭐ | Low | ⚠️ ADVANCED |
| **Convert EmpCloud** | 200 hrs | ⭐⭐⭐⭐⭐ | High | ❌ DON'T DO THIS |

---

## My Recommendation

### Right Now:
```
✅ Use free MySQL at db4free.net (5 minutes)
✅ Get EmpCloud running immediately
✅ All features working
```

### For Learning MongoDB:
```
✅ Create new Node.js + MongoDB project
✅ Learn in isolated environment
✅ No risk to EmpCloud
✅ 2-3 hours to learn basics
```

### For Production:
```
✅ Use PostgreSQL or MySQL
✅ Both are proven, reliable
✅ MongoDB adds complexity
```

---

## If You Insist on Converting...

You'll need:
1. ✅ MongoDB knowledge
2. ✅ Knex.js experience
3. ✅ 200+ hours
4. ✅ Patience for bugs
5. ✅ Extensive testing

**I don't recommend it, but here's what to do:**

```
1. Install MongoDB locally
2. Create mongod process
3. For each of 108 migrations:
   - Convert SQL to MongoDB schema
   - Create collection
   - Add indexes
4. For each of 50 services:
   - Replace Knex queries
   - Convert to aggregation pipelines
   - Test thoroughly
5. Rewrite all tests
6. Fix bugs found in production
```

---

## Final Answer

**Can MongoDB work with EmpCloud?** Yes, technically.

**Should you convert?** No, absolutely not.

**What should you do?**
1. Use free MySQL (db4free.net) ← 5 minutes
2. Get app running
3. Learn MongoDB separately if interested
4. Convert only if you have 200+ hours

**Recommended:** Use db4free.net MySQL. Get started in 5 minutes.

---

## Questions?

- **For MySQL setup:** See `QUICK_DATABASE_SETUP.md`
- **For learning MongoDB:** See online tutorials
- **For EmpCloud help:** See `README_GETTING_STARTED.md`
