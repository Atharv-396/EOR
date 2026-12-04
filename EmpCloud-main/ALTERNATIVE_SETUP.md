# Alternative Setup Options for EmpCloud

Since installing MySQL and Redis via package managers is taking too long, here are faster alternatives:

---

## Option 1: Use Portable/Standalone MySQL (Fastest - 5 minutes)

### Download & Setup MySQL (Portable)

1. **Download MySQL 8.0 Portable:**
   - Go to: https://dev.mysql.com/downloads/mysql/
   - Select: "Windows (x86, 64-bit), ZIP Archive"
   - Extract to: `C:\tools\mysql-8.0`

2. **Initialize MySQL:**
   ```powershell
   cd C:\tools\mysql-8.0\bin
   
   # Create data directory
   mkdir ..\data
   
   # Initialize database
   .\mysqld --initialize-insecure --datadir=..\data
   
   # Start MySQL server
   .\mysqld --datadir=..\data
   ```

3. **In another terminal, create database:**
   ```powershell
   cd C:\tools\mysql-8.0\bin
   
   # Connect to MySQL (no password)
   .\mysql -u root
   
   # Create database
   CREATE DATABASE empcloud;
   GRANT ALL PRIVILEGES ON empcloud.* TO 'root'@'localhost' IDENTIFIED BY '';
   FLUSH PRIVILEGES;
   EXIT;
   ```

---

## Option 2: Use Redis Portable (Fastest)

### Download & Setup Redis

1. **Download Redis for Windows:**
   - Go to: https://github.com/microsoftarchive/redis/releases
   - Download: `Redis-x64-3.2.100.msi` or latest
   - Extract MSI contents to: `C:\tools\redis`

2. **Start Redis:**
   ```powershell
   cd C:\tools\redis
   .\redis-server.exe
   ```

---

## Option 3: Use WSL 2 Docker (Alternative)

If Docker Desktop is not running:

1. **Install WSL 2:**
   ```powershell
   wsl --install
   ```

2. **In WSL, start services:**
   ```bash
   # Install Docker in WSL
   curl -fsSL https://get.docker.com -o get-docker.sh
   sh get-docker.sh
   
   # Start services
   docker-compose up -d
   ```

---

## Option 4: Skip Local Installation - Use Test Database

For testing the email service without full setup:

```bash
# Just test email (no database needed)
cd packages/server
pnpm tsx src/email-service-test.ts
pnpm tsx src/test-email-send.ts your@email.com password-reset
```

---

## Option 5: Use Cloud Database Temporarily

If Railway MySQL issue is temporary:

```env
# Keep existing Railway config and just wait for it to come back online
# Or contact devops for IP whitelist
```

---

## Recommended: Option 1 + Option 2 (Portable MySQL + Redis)

This is the fastest and cleanest approach:

### Complete Setup (10 minutes):

**Step 1: Download MySQL Portable**
```powershell
# Create tools directory
mkdir C:\tools

# Download and extract MySQL
# From: https://dev.mysql.com/downloads/mysql/
# Download "Windows (x86, 64-bit), ZIP Archive"
# Extract to: C:\tools\mysql-8.0
```

**Step 2: Download Redis Portable**
```powershell
# Download Redis portable from GitHub
# From: https://github.com/microsoftarchive/redis/releases
# Extract to: C:\tools\redis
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

**Step 4: Start MySQL (Terminal 1)**
```powershell
cd C:\tools\mysql-8.0\bin
.\mysqld --datadir=..\data --port=3306
```

**Step 5: Initialize Database (Terminal 2)**
```powershell
cd C:\tools\mysql-8.0\bin
.\mysql -u root -e "CREATE DATABASE empcloud;"
```

**Step 6: Start Redis (Terminal 3)**
```powershell
cd C:\tools\redis
.\redis-server.exe
```

**Step 7: Start Backend (Terminal 4)**
```powershell
cd c:\Users\user\Downloads\EmpCloud-main\EmpCloud-main\packages\server
pnpm dev
```

**Step 8: Start Frontend (Terminal 5)**
```powershell
cd c:\Users\user\Downloads\EmpCloud-main\EmpCloud-main\packages\client
npm run dev
```

---

## Expected Result

```
✓ MySQL running on localhost:3306
✓ Redis running on localhost:6379
✓ Backend API: http://localhost:3000
✓ Frontend: http://localhost:5173
✓ Mailpit (SMTP testing): http://localhost:8025 (if docker-compose works)
```

---

## Troubleshooting Alternative Setups

### MySQL Port Already in Use
```powershell
# Change port in startup command
.\mysqld --datadir=..\data --port=3307

# Update .env
DB_PORT=3307
```

### Redis Port Already in Use
```powershell
# Change port
.\redis-server.exe --port 6380

# Update .env
REDIS_PORT=6380
```

### "Cannot initialize database"
```powershell
# Remove old data directory and try again
rm -r C:\tools\mysql-8.0\data
mkdir C:\tools\mysql-8.0\data
.\mysqld --initialize-insecure --datadir=..\data
```

---

## After Setup

Once services are running, proceed with the full project setup.

---

## Status

**Current Issue:**
- winget MySQL installation timing out (taking too long)

**Solution:**
- Use portable versions instead (faster, cleaner)
- No installation needed, just download and run

**Recommended Path:**
1. Download MySQL portable
2. Download Redis portable
3. Update .env
4. Start services in separate terminals
5. Run `pnpm dev` in backend
6. Run `npm run dev` in frontend

---

## Questions?

If you need help with any step, let me know:
- Which step to start with
- If downloads aren't working
- If ports are already in use
- Any error messages during startup

Recommended: Use Option 1 + Option 2 (Portable MySQL + Redis)
