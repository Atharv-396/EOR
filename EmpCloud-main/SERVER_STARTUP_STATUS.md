# Server Startup Status Report

## Issue

Backend server failed to start with database connection error.

```
error: Failed to start server Connection lost: The server closed the connection.
Code: PROTOCOL_CONNECTION_LOST
```

---

## Root Cause Analysis

### Database Configuration
```
DB_HOST=hayabusa.proxy.rlwy.net
DB_PORT=43586
DB_USER=root
DB_PASSWORD=aXYRKndoXPcXBqBXLVcNkjFqjSrELJyN
DB_NAME=railway
DB_SSL=true
```

**Problem:** The MySQL server at `hayabusa.proxy.rlwy.net:43586` is **not reachable** from this machine.

**Reason:** Railway MySQL instance is likely:
- Behind firewall/not accepting external connections
- Temporarily offline
- IP whitelist doesn't include this machine's IP

### Redis Configuration
```
REDIS_HOST=localhost
REDIS_PORT=6379
```

**Problem:** Redis is not running on localhost.

**Status:** Redis service not detected

---

## What's Needed to Run the Project

### Option 1: Local Development (Recommended)

**Install local services:**

#### MySQL (Windows)
```bash
# Using Chocolatey
choco install mysql

# Or download from: https://dev.mysql.com/downloads/mysql/

# Start MySQL
mysql.server start

# Create database
mysql -u root -p
> CREATE DATABASE empcloud;
```

**Update .env:**
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=empcloud
DB_SSL=false
```

#### Redis (Windows)
```bash
# Using Chocolatey
choco install redis

# Or using Docker
docker run -d -p 6379:6379 redis:latest

# Start Redis
redis-server
```

### Option 2: Docker Compose

**Run services in Docker:**

```bash
# Start all services
docker-compose up -d

# This will start:
# - MySQL (port 3306)
# - Redis (port 6379)
# - Any other required services
```

**Update .env:**
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=docker_password
DB_NAME=empcloud
REDIS_HOST=localhost
REDIS_PORT=6379
DB_SSL=false
```

### Option 3: Use Railway/Remote (Current Setup)

**Keep current .env but verify:**

```bash
# Test database connectivity
telnet hayabusa.proxy.rlwy.net 43586

# If this fails, the Railway MySQL is unreachable
# Contact the devops team to:
# 1. Whitelist your IP address
# 2. Restart the MySQL service
# 3. Provide new credentials
```

---

## Steps to Get Server Running

### Step 1: Decide Which Setup

Choose one option above. For local development, **Option 1 (Local MySQL + Redis)** is easiest.

### Step 2: Set Up Services

**For local MySQL + Redis:**

```bash
# Install MySQL
choco install mysql

# Install Redis
choco install redis

# Start MySQL
mysql.server start

# Start Redis (new terminal)
redis-server
```

### Step 3: Create Database

```bash
# Connect to MySQL
mysql -u root -p

# Create database
CREATE DATABASE empcloud;
GRANT ALL PRIVILEGES ON empcloud.* TO 'root'@'localhost' IDENTIFIED BY 'your_password';
FLUSH PRIVILEGES;
EXIT;
```

### Step 4: Update .env

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=empcloud
DB_SSL=false
REDIS_HOST=localhost
REDIS_PORT=6379
```

### Step 5: Start Backend

```bash
cd packages/server
pnpm dev
```

### Step 6: Start Frontend (New Terminal)

```bash
cd packages/client
npm run dev
```

**Expected Output:**
```
✓ Server listening on http://localhost:3000
✓ Client running on http://localhost:5173
```

---

## Troubleshooting

### "Cannot connect to MySQL"

**Symptoms:**
```
Error: connect ECONNREFUSED 127.0.0.1:3306
```

**Solution:**
```bash
# Check if MySQL is running
mysql -u root -p

# If not installed
choco install mysql

# If installed but not running
mysql.server start
```

### "Cannot connect to Redis"

**Symptoms:**
```
Error: connect ECONNREFUSED 127.0.0.1:6379
```

**Solution:**
```bash
# Check if Redis is running
redis-cli ping

# If not installed
choco install redis

# If installed but not running
redis-server
```

### "Cannot connect to Railway MySQL"

**Symptoms:**
```
Error: connect ETIMEDOUT / ECONNREFUSED
```

**Solution:**
```bash
# 1. Check if Railway MySQL is online
telnet hayabusa.proxy.rlwy.net 43586

# 2. If not reachable:
#    - Use local MySQL instead
#    - Or contact devops to check Railway status
#    - Or ask to whitelist your IP

# 3. For now, use local MySQL:
# Update .env to use localhost
```

---

## Quick Setup Guide (Fastest Path)

### For Windows with Chocolatey:

```bash
# 1. Install MySQL and Redis
choco install mysql redis

# 2. Start services
mysql.server start
# In another terminal:
redis-server

# 3. Create database
mysql -u root -p
# Password: (press enter if no password)
# Or use your password if you set one

# In MySQL prompt:
CREATE DATABASE empcloud;
EXIT;

# 4. Update .env
# Edit .env and change:
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=        (leave empty if no password)
DB_NAME=empcloud
DB_SSL=false

# 5. Start backend
cd packages/server
pnpm dev

# 6. In new terminal, start frontend
cd packages/client
npm run dev

# 7. Open browser
# Frontend: http://localhost:5173
# Backend API: http://localhost:3000
```

---

## Current Environment Status

| Service | Configured | Reachable | Status |
|---------|-----------|-----------|--------|
| MySQL (Railway) | ✓ Yes | ✗ No | UNREACHABLE |
| Redis (localhost) | ✓ Yes | ✗ No | NOT RUNNING |
| Backend API | - | ✗ No | FAILED START |
| Frontend | - | ? | NOT STARTED |

**Result:** Server cannot start due to missing services

---

## What to Do Next

### Option A: Use Local Services (Recommended)

1. Install MySQL and Redis locally
2. Update .env to use localhost
3. Start both services
4. Run `pnpm dev` in packages/server

### Option B: Fix Railway Connection

1. Contact devops about Railway MySQL connectivity
2. Whitelist your machine's IP
3. Test connection with: `telnet hayabusa.proxy.rlwy.net 43586`
4. Run `pnpm dev`

### Option C: Use Docker Compose

1. Ensure Docker is installed
2. Run: `docker-compose up -d`
3. Update .env if needed
4. Run `pnpm dev`

---

## Server Architecture

```
┌─────────────────────────────────────────────────┐
│          Frontend (React + Vite)                │
│         http://localhost:5173                   │
└────────────────┬────────────────────────────────┘
                 │
                 │ HTTP/REST API
                 │
┌────────────────▼────────────────────────────────┐
│       Backend (Express + Node.js)               │
│         http://localhost:3000                   │
└────┬────────────────────┬──────────────────┬────┘
     │                    │                  │
     │                    │                  │
┌────▼────┐  ┌───────────▼────────┐  ┌────▼──────┐
│  MySQL   │  │      Redis         │  │   Auth    │
│Database  │  │      Cache         │  │  OAuth2   │
│localhost │  │   localhost        │  │  RS256    │
│:3306     │  │   :6379            │  │  Tokens   │
└──────────┘  └────────────────────┘  └───────────┘
```

---

## Conclusion

**To run the project, you need:**

1. ✗ MySQL database (currently unreachable)
2. ✗ Redis cache (not running)
3. ✗ Both configured and running
4. ✓ Backend code (ready)
5. ✓ Frontend code (ready)
6. ✓ Email service (tested and ready)

**Next Step:** Set up local MySQL and Redis, then run `pnpm dev` in packages/server.

---

**Report Generated:** Current session  
**Status:** Startup failed - missing services  
**Action Required:** Install and start MySQL + Redis locally
