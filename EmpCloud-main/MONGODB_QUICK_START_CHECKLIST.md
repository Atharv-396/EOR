# MongoDB Conversion - Quick Start Checklist

**Copy and paste this checklist as you complete each step.**

---

## Pre-Flight (Before Starting)

- [ ] Read `MONGODB_CONVERSION_START_HERE.md` (10 min)
- [ ] Understand the 2 approaches: Phased vs. Comprehensive (5 min)
- [ ] Decide: Full conversion or just core services? (Recommend: Core first)
- [ ] Decide: Local, installed, or cloud MongoDB? (Recommend: Docker)

---

## Setup (1 hour total)

### Install MongoDB
- [ ] **Docker**: `docker run -d -p 27017:27017 mongo:7`
  - OR
- [ ] **Local**: Download from https://www.mongodb.com/try/download/community
  - OR  
- [ ] **Cloud**: Create MongoDB Atlas account, get connection string

### Verify MongoDB is Running
```bash
mongosh mongodb://localhost:27017/empcloud
> show collections  # Should work, may show nothing yet
> exit
```
- [ ] MongoDB responds to connection

### Update Environment
- [ ] Edit `.env` file in project root
- [ ] Set `DB_TYPE=mongodb`
- [ ] Set `MONGODB_URI=mongodb://localhost:27017/empcloud`
- [ ] Save `.env` file

### Install Driver
```bash
cd packages/server
pnpm install mongodb
```
- [ ] Command succeeds

---

## Data Migration (15 minutes)

### Run Migration Tool
```bash
cd packages/server
tsx src/db/migrate-mysql-to-mongo.ts
```
- [ ] Migration starts
- [ ] Shows "Connected to MongoDB"
- [ ] Migrates 30+ tables
- [ ] Shows "MIGRATION COMPLETE"
- [ ] Prints summary table

### Verify Migration
```bash
mongosh mongodb://localhost:27017/empcloud
```
- [ ] `db.users.countDocuments()` returns number > 0
- [ ] `db.organizations.countDocuments()` returns number > 0
- [ ] `db.users.findOne()` shows a user document with `_id` field

---

## Test Auth Service (30 minutes)

### Start Server
```bash
pnpm dev
```
- [ ] Server starts on port 3000
- [ ] No connection errors
- [ ] No TypeScript errors

### Test Registration (Manual)
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "orgName": "Test Company",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "password": "TestPassword123!"
  }'
```
- [ ] Returns 200 or 201
- [ ] Response includes `tokens` object
- [ ] Response includes `user` object
- [ ] Response includes `org` object

### Test Login (Manual)
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "TestPassword123!"
  }'
```
- [ ] Returns 200
- [ ] Response includes `access_token`
- [ ] Response includes `refresh_token`

### Run E2E Tests
```bash
npx playwright test e2e/e2e-auth.spec.ts
```
- [ ] Tests run
- [ ] Auth tests pass (or mostly pass)
- [ ] No connection errors

---

## Decision: Proceed or Adjust?

If all checks above passed: ✅ **PROCEED** (see "Next Phase")

If some failed: 🔴 **TROUBLESHOOT**
- [ ] Check `MONGODB_CONVERSION_START_HERE.md` troubleshooting section
- [ ] Review server logs for errors
- [ ] Verify `.env` is correct
- [ ] Verify MongoDB is running: `docker ps`

---

## Next Phase: Convert More Services (Choose One)

### Option A: Continue Converting (Recommended if All Tests Passed)
1. [ ] Copy this checklist
2. [ ] Read `MONGODB_SERVICE_CONVERSION_GUIDE.md`
3. [ ] Convert next service (user.service.ts)
4. [ ] Go to "Service Conversion Cycle" below

### Option B: Stop & Gather Requirements
1. [ ] Document any issues encountered
2. [ ] Decide on full vs. partial conversion
3. [ ] Plan resource allocation
4. [ ] Schedule next conversion session

### Option C: Rollback to MySQL (If Issues Found)
```bash
# Edit .env
DB_TYPE=mysql

# Restart server
pnpm dev
```
- [ ] Server restarts
- [ ] MySQL connection works
- [ ] Auth service works again

---

## Service Conversion Cycle (Repeat for Each Service)

### 1. Create MongoDB Version (2 hours)
- [ ] Read original service file (e.g., `user.service.ts`)
- [ ] Copy `auth.service.mongo.ts` as template
- [ ] Create new file: `[service].service.mongo.ts`
- [ ] Convert all db() calls to table()
- [ ] Convert .where() filters to query objects
- [ ] Convert ID handling (id → _id)
- [ ] Save file

### 2. Update Routes (30 minutes)
- [ ] Find routes file: `api/routes/[service].routes.ts`
- [ ] Find import statement for service
- [ ] Replace with dynamic loader:
  ```typescript
  import { getService } from "../../db/service-loader.js";
  const service = await getService('[service]');
  const { func1, func2, ... } = service;
  ```
- [ ] Save routes file

### 3. Build & Test (1 hour)
```bash
pnpm build
```
- [ ] Build succeeds with no errors
- [ ] No TypeScript type errors

```bash
pnpm dev
```
- [ ] Server starts
- [ ] No connection errors

### 4. API Test (30 minutes)
- [ ] Test main endpoints manually with curl
- [ ] Verify data appears in MongoDB: `mongosh` → check collections

### 5. E2E Test (30 minutes)
```bash
npx playwright test e2e/e2e-[service].spec.ts
```
- [ ] Tests pass or mostly pass
- [ ] No auth errors
- [ ] No database errors

### 6. Mark Complete
- [ ] Add service name to completed list
- [ ] Move to next service

---

## Completed Services Checklist

Track your progress here:

**Phase 1 - Core (Target: 1 week)**
- [ ] auth.service (1/4)
- [ ] user.service (2/4)
- [ ] org.service (3/4)
- [ ] oauth.service (4/4)

**Phase 2 - HRMS (Target: 1 week)**
- [ ] employee.service (5/9)
- [ ] attendance.service (6/9)
- [ ] leave.service (7/9)
- [ ] probation.service (8/9)
- [ ] document.service (9/9)

**Phase 3 - Features (Target: 1 week)**
- [ ] email-template.service (10/14)
- [ ] announcement.service (11/14)
- [ ] policy.service (12/14)
- [ ] notification.service (13/14)
- [ ] chat.service (14/14)

**Phase 4+ - Remaining (Target: 4-5 weeks)**
- [ ] (Track remaining 36 services...)

---

## Verification Before Production Deploy

Before deploying any converted service to production:

### Data Integrity
```bash
# In mongosh
db.users.countDocuments()              # Compare to MySQL count
db.users.findOne()                     # Verify structure
db.getCollectionIndexes('users')       # Verify indexes exist
```
- [ ] Counts match MySQL
- [ ] Documents have _id fields
- [ ] Indexes are created
- [ ] No data corruption

### Performance
- [ ] API response times < 500ms
- [ ] No N+1 query problems
- [ ] MongoDB indexes being used (check explain)

### Security
- [ ] No passwords in logs
- [ ] No tokens in logs
- [ ] No PII in error messages
- [ ] Rate limiting enabled

### Testing
- [ ] All relevant E2E tests pass
- [ ] All manual tests successful
- [ ] No console errors
- [ ] No unhandled rejections

### Monitoring
- [ ] Error tracking configured (e.g., Sentry)
- [ ] Performance monitoring active (e.g., DataDog)
- [ ] Logs centralized (e.g., CloudWatch)

---

## Deployment Checklist

### Pre-Deployment
- [ ] All services converted and tested
- [ ] Data migration verified
- [ ] Backup of MySQL taken
- [ ] Rollback procedure documented
- [ ] Team notified

### Staging Deployment
- [ ] Deploy to staging environment
- [ ] Run full Playwright test suite
- [ ] Load test with realistic traffic
- [ ] Monitor for 24 hours
- [ ] Check error rates < baseline

### Production Deployment (Canary)
- [ ] Deploy to 10% of traffic
- [ ] Monitor error rates
- [ ] Monitor response times
- [ ] Gradually increase to 25%, 50%, 100%

### Post-Deployment
- [ ] Monitor error tracking
- [ ] Monitor performance metrics
- [ ] Monitor MongoDB resource usage
- [ ] Check user reports of issues
- [ ] Keep MySQL as warm standby for 7 days

---

## Rollback Procedure (If Needed)

### Immediate Rollback (< 5 minutes)
```bash
# Edit .env
DB_TYPE=mysql

# Restart
pm2 restart empcloud-server
# Or
pnpm dev  # for local testing
```
- [ ] Service reverted to MySQL
- [ ] Users can access system again
- [ ] Errors stop (or revert to MySQL errors)

### Data Recovery (If Needed)
```bash
# Restore from backup
mysql -u root -p empcloud < backup.sql
```
- [ ] MySQL data restored
- [ ] All services operational

### Post-Incident
- [ ] Root cause analysis
- [ ] Logs reviewed for errors
- [ ] MongoDB issue identified
- [ ] Fix implemented
- [ ] Retry conversion with fix

---

## Success Indicators

### After Core 4 Services
- [ ] Auth/User/Org/OAuth working on MongoDB
- [ ] E2E tests passing
- [ ] No data loss
- [ ] Performance acceptable
- [ ] Confidence to continue

### After Phase 1-2 (HRMS Services)
- [ ] 9 services on MongoDB
- [ ] Employees, attendance, leave working
- [ ] Still confident in approach
- [ ] Can consider 100% MongoDB migration

### After Full Conversion
- [ ] All 50+ services on MongoDB
- [ ] 300+ Playwright tests passing
- [ ] No MySQL dependency
- [ ] Performance equals or exceeds original
- [ ] MongoDB fully optimized

---

## Weekly Progress Template

**Copy this for each week of conversion:**

```
Week of: ________

Target: __ services
Completed: __ services

Completed This Week:
- [ ] Service 1
- [ ] Service 2
- [ ] Service 3

Issues Encountered:
- 

Resolved:
- 

Performance Metrics:
- Avg response time: __ms
- Error rate: __%
- MongoDB CPU: __%
- MongoDB memory: __MB

Next Week's Goals:
- 

Notes:
- 
```

---

## Final Sign-Off

When entire conversion is complete:

### Sign-Off Checklist
- [ ] All 50+ services converted
- [ ] All services tested and passing
- [ ] Data verified correct in MongoDB
- [ ] Performance acceptable
- [ ] Monitoring and alerting configured
- [ ] Team trained on MongoDB
- [ ] MySQL decommissioned (or archived)
- [ ] Documentation updated
- [ ] Lessons learned documented

### Project Status: ✅ COMPLETE

**Estimated Duration**: 6-8 weeks  
**Start Date**: December 4, 2024  
**Expected Completion**: January 29 - February 12, 2025

---

## Need Help?

Refer to these documents:
- Quick start: `MONGODB_CONVERSION_START_HERE.md`
- Patterns: `MONGODB_CONVERSION_GUIDE.md`
- Strategy: `MONGODB_CONVERSION_STRATEGY.md`
- Roadmap: `MONGODB_CONVERSION_PROGRESS.md`
- Summary: `MONGODB_DELIVERY_SUMMARY.md`

---

**You're ready to begin. Start checking off these boxes! 🚀**
