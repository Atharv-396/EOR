# EmpCloud — Quick Start Guide

## Status

Your email service is **fully tested and ready** ✅

However, the backend server needs:
- MySQL database
- Redis cache

## Fastest Way to Get Running (Choose One)

---

## **OPTION A: Use Online Database** ⭐ Fastest

Skip local installation. Use an online database service:

### Setup (5 minutes)

1. **Create free MySQL database:**
   - Go to: https://www.elephantsql.com/ (PostgreSQL) OR
   - Go to: https://www.db4free.net/ (MySQL) OR  
   - Go to: https://www.heroku.com/ (Free tier)

2. **Or use Railway MySQL:**
   - Contact your DevOps team to whitelist your IP
   - Current .env already has Railway credentials

3. **Or use the existing Railway instance:**
   - Current .env points to: `hayabusa.proxy.rlwy.net:43586`
   - Ask DevOps to fix connectivity

### Cost: FREE
### Time: 5 minutes

---

## **OPTION B: Run on Local Machine**

### Method 1: Portable MySQL + Redis (10 minutes)

**Step 1: Download MySQL Portable**
```
1. Go to: https://dev.mysql.com/downloads/mysql/
2. Select: "Windows (x86, 64-bit), ZIP Archive"
3. Download and extract to: C:\tools\mysql-8.0
```

**Step 2: Download Redis Portable**
```
1. Go to: https://github.com/microsoftarchive/redis/releases
2. Download latest Windows release
3. Extract to: C:\tools\redis
```

**Step 3: Update .env**
```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=empcloud
DB_SSL=false
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
```

**Step 4: Start Services (open 3 terminals)**

Terminal 1 - MySQL:
```powershell
cd C:\tools\mysql-8.0\bin
.\mysqld --datadir=..\data --port=3306
```

Terminal 2 - Create Database:
```powershell
cd C:\tools\mysql-8.0\bin
.\mysql -u root -e "CREATE DATABASE empcloud;"
```

Terminal 3 - Redis:
```powershell
cd C:\tools\redis
.\redis-server.exe
```

**Step 5: Start Backend (Terminal 4)**
```powershell
cd c:\Users\user\Downloads\EmpCloud-main\EmpCloud-main\packages\server
pnpm dev
```

**Step 6: Start Frontend (Terminal 5)**
```powershell
cd c:\Users\user\Downloads\EmpCloud-main\EmpCloud-main\packages\client
npm run dev
```

### Cost: FREE (download only)
### Time: 10 minutes
### Complexity: Medium

---

## **OPTION C: Use XAMPP** (Windows All-in-One)

XAMPP includes MySQL, Apache, and other tools in one installer.

**Step 1: Download XAMPP**
```
1. Go to: https://www.apachefriends.org/
2. Download XAMPP for Windows
3. Install to: C:\xampp
```

**Step 2: Start Apache & MySQL**
```
1. Run C:\xampp\xampp-control.exe
2. Click "Start" for Apache and MySQL
```

**Step 3: Create Database**
```powershell
cd C:\xampp\mysql\bin
.\mysql -u root -e "CREATE DATABASE empcloud;"
```

**Step 4: Install & Start Redis (separate)**
```
Follow "Method 1 Step 2" to download Redis
Then follow "Method 1 Step 4 Terminal 3"
```

**Step 5-6: Start Backend & Frontend**
```
Same as "Method 1 Steps 5-6"
```

### Cost: FREE
### Time: 10 minutes
### Complexity: Easy

---

## **OPTION D: Use Docker** (If Docker Desktop is running)

```powershell
# From project root
docker-compose up -d

# Then start backend
cd packages\server
pnpm dev
```

### Cost: FREE (if Docker already installed)
### Time: 2 minutes
### Complexity: Easy (requires Docker)

---

## **OPTION E: Test Email Only** (No Database Needed)

The email service is **fully tested and ready**. You can test it without running the full server:

```powershell
cd packages/server

# Test configuration
pnpm tsx src/verify-sendgrid-setup.ts

# Test all functions
pnpm tsx src/email-service-test.ts

# Send real test email
pnpm tsx src/test-email-send.ts your@email.com password-reset
```

### Cost: FREE
### Time: 2 minutes
### Complexity: Very Easy

---

## Recommendation

**For immediate testing:** 
→ **Option E** (Email testing, no server needed)

**For full app development:**
→ **Option C** (XAMPP - easiest)
→ **Option B Method 1** (Portable - most control)

**For production-like setup:**
→ **Option A** (Online database)

---

## What You Get

After setup:

```
Frontend: http://localhost:5173
Backend API: http://localhost:3000
Database: MySQL running locally
Cache: Redis running locally
Email: Fully tested and ready ✅
```

---

## Next Steps

1. **Choose an option** (A, B, C, D, or E)
2. **Follow the steps**
3. **Let me know if you get stuck**

---

## Need Help?

If you choose **Option E** (Email testing), you can start immediately.

Which option would you like to use?

**A)** Online Database (Fastest for testing)
**B)** Portable MySQL + Redis (Most control)
**C)** XAMPP (Easiest GUI)
**D)** Docker (If available)
**E)** Email testing only (Fastest, no DB needed)

Just let me know and I'll help you proceed!
