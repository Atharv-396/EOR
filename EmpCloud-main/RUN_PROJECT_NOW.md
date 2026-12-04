# Run EmpCloud Project — Quickest Path

## Current Situation

- ✅ Email service: Fully tested and ready
- ✅ Backend code: Ready to run
- ✅ Frontend code: Ready to run
- ❌ MySQL: Not running
- ❌ Redis: Not running
- ❌ Docker: Not available

---

## Fastest Option: Use Online Database (5 minutes total)

This requires NO local installation.

### Step 1: Create Free Online MySQL (2 minutes)

**Option A: db4free.net (Recommended - Easiest)**
```
1. Go to: https://www.db4free.net/
2. Click "Register" (or sign in)
3. Create new database:
   - Database name: empcloud
   - Confirm
4. You get:
   - Host: db4free.net
   - User: your_username
   - Password: your_password
   - Database: empcloud
```

**Option B: Heroku (Alternative)**
```
1. Go to: https://www.heroku.com/
2. Sign up free
3. Create PostgreSQL database
4. Get connection string
```

### Step 2: Get/Create Redis (1 minute)

**Option A: Free Redis (Recommended)**
```
1. Go to: https://redis.com/try-free/
2. Click "Get Started"
3. Choose "Redis Cloud"
4. Create free database
5. Get connection details
```

**Option B: Use No-Redis (Alternative)**
```
Redis is optional for local dev.
Can configure app to work without it for testing.
```

### Step 3: Update .env (1 minute)

```env
# Replace with your db4free credentials
DB_HOST=db4free.net
DB_PORT=3306
DB_USER=your_db4free_username
DB_PASSWORD=your_db4free_password
DB_NAME=empcloud
DB_SSL=false

# Redis (optional - can skip for local dev)
REDIS_HOST=your_redis_host
REDIS_PORT=your_redis_port
REDIS_PASSWORD=your_redis_password
```

### Step 4: Start Backend (1 minute)

```powershell
cd c:\Users\user\Downloads\EmpCloud-main\EmpCloud-main\packages\server
pnpm dev
```

Expected output:
```
✓ Server listening on http://localhost:3000
✓ Database connected
✓ Ready to accept requests
```

### Step 5: Start Frontend (1 minute, new terminal)

```powershell
cd c:\Users\user\Downloads\EmpCloud-main\EmpCloud-main\packages\client
npm run dev
```

Expected output:
```
  VITE v6.0.0  ready in 234 ms

  ➜  Local:   http://localhost:5173/
```

### Step 6: Open in Browser

```
Frontend: http://localhost:5173
Backend API: http://localhost:3000
```

---

## Alternative: Use PostgreSQL Instead

If MySQL doesn't work, use PostgreSQL:

```env
# ElephantSQL (free PostgreSQL)
DB_HOST=your_elephantsql_server
DB_PORT=5432
DB_USER=your_user
DB_PASSWORD=your_password
DB_NAME=your_db
```

Then update backend config to use PostgreSQL driver.

---

## Alternative: Skip Database for Email Testing

Just test the email service (which we already verified works):

```bash
cd packages/server

# No database needed for these:
pnpm tsx src/email-service-test.ts
pnpm tsx src/verify-sendgrid-setup.ts
pnpm tsx src/test-email-send.ts your@email.com password-reset
```

---

## Troubleshooting

### "Cannot connect to database"
- Verify credentials are correct
- Verify database exists
- Verify host is accessible
- Try MySQL Workbench to test connection manually

### "Redis connection failed"
- Redis is optional for local dev
- Can proceed without it initially
- Configure later if needed

### "Port 3000 already in use"
```bash
# Change port in .env
PORT=3001

# Or kill existing process on port 3000
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process
```

### "Port 5173 already in use"
```bash
# Frontend will auto-increment to 5174
# Or manually change in package.json
```

---

## What to Expect

After both are running:

```
Frontend: http://localhost:5173
  - Login page
  - Dashboard
  - All UI functional

Backend: http://localhost:3000
  - API endpoints
  - Email service (ready)
  - Database connected
```

---

## Summary: Fastest Path

1. **Create free database** (db4free.net) — 2 min
2. **Update .env** with credentials — 1 min
3. **Start backend** (`pnpm dev`) — 1 min
4. **Start frontend** (`npm run dev`) — 1 min
5. **Open browser** — instant

**Total: ~5 minutes**

---

## Commands Cheat Sheet

**Setup:**
```bash
# Navigate to backend
cd packages/server

# Install (if needed)
pnpm install

# Run backend
pnpm dev
```

**In another terminal:**
```bash
# Navigate to frontend
cd packages/client

# Install (if needed)
npm install

# Run frontend
npm run dev
```

**Test Email:**
```bash
pnpm tsx src/test-email-send.ts your@email.com password-reset
```

---

## Which Option Should You Choose?

**Easiest (Recommended):**
→ Use db4free.net for MySQL + online Redis

**Fastest:**
→ Just test email service (no DB needed)

**Most Control:**
→ Install local MySQL + Redis (more complex)

---

## Ready?

**Step 1:** Get free database credentials
**Step 2:** Update .env
**Step 3:** Run `pnpm dev` in packages/server
**Step 4:** Run `npm run dev` in packages/client
**Step 5:** Open http://localhost:5173

That's it! 🚀

---

**Questions about the process?** Check the documentation in the project root.
