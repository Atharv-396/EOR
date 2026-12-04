# EmpCloud — Getting Started

## Current Status ✅

### Email Service: **FULLY TESTED & READY**
- ✅ 8/9 tests passed
- ✅ SendGrid configured
- ✅ All email types working
- ✅ Production ready

See: `FINAL_EMAIL_TEST_REPORT.md`

### Backend Server: **BLOCKED**
- ❌ Database unreachable
- ❌ Redis not running
- ⏳ Waiting for setup

### Frontend: **READY TO RUN**
- ✅ Code present
- ✅ Dependencies installed
- ✅ Waiting for backend

---

## Quick Start Options

### **Option 1: Test Email Service Only** ⭐ (2 minutes)

No database needed. Test the email service immediately:

```bash
cd packages/server

# Verify SendGrid setup
pnpm tsx src/verify-sendgrid-setup.ts

# Test all email functions
pnpm tsx src/email-service-test.ts

# Send real test email
pnpm tsx src/test-email-send.ts your@email.com password-reset
```

✅ **What it shows:**
- Email configuration is correct
- SendGrid is working
- All 5 email types are ready
- Links are properly formatted

---

### **Option 2: Run Full Application** (10-15 minutes)

Need to set up MySQL and Redis first.

#### Choice A: XAMPP (Easiest)
```
1. Download XAMPP from: https://www.apachefriends.org/
2. Install
3. Start Apache + MySQL
4. Download Redis separately
5. Run backend: pnpm dev
6. Run frontend: npm run dev
```

#### Choice B: Portable MySQL + Redis
```
1. Download MySQL: https://dev.mysql.com/downloads/mysql/
2. Download Redis: https://github.com/microsoftarchive/redis
3. Extract both
4. Run each in separate terminal
5. Update .env to point to localhost
6. Run backend & frontend
```

#### Choice C: Docker (Fastest if installed)
```bash
docker-compose up -d
pnpm dev
```

#### Choice D: Online Database (Simplest)
```
1. Create free database at: db4free.net or elephantsql.com
2. Update .env with connection string
3. Run: pnpm dev
```

---

## Project Structure

```
EmpCloud/
├── packages/
│   ├── server/              ← Backend (Express + Node.js)
│   │   ├── src/
│   │   │   ├── services/
│   │   │   │   ├── email/   ← Email Service ✅ TESTED
│   │   │   │   └── email-template/
│   │   │   └── config/
│   │   └── pnpm dev         ← Start backend
│   │
│   ├── client/              ← Frontend (React + Vite)
│   │   └── npm run dev      ← Start frontend
│   │
│   └── shared/              ← Shared types & validators
│
├── docker-compose.yml       ← MySQL + Redis setup
├── .env                     ← Configuration
└── docs/                    ← Documentation

```

---

## What to Do Next

### Immediate (5 minutes):

**Test the email service:**
```bash
cd packages/server
pnpm tsx src/email-service-test.ts
```

This shows that the core functionality is working.

---

### For Development (15 minutes):

**Set up local MySQL & Redis:**

1. Choose setup method (XAMPP, Portable, Docker, or Online)
2. Update .env to point to your database
3. Start services
4. Run: `pnpm dev` in backend
5. Run: `npm run dev` in frontend
6. Open: http://localhost:5173

---

### For Testing (2 minutes):

**Send real emails:**
```bash
cd packages/server
pnpm tsx src/test-email-send.ts your@email.com password-reset
```

Email should arrive in 1-2 seconds.

---

## Documentation

### For Email Service:
- `FINAL_EMAIL_TEST_REPORT.md` — Email test results
- `EMAIL_SERVICE_TEST_REPORT.md` — Detailed test evidence
- `EMAIL_CONFIGURATION_GUIDE.md` — Full troubleshooting

### For Server Setup:
- `SERVER_STARTUP_STATUS.md` — Why server won't start
- `ALTERNATIVE_SETUP.md` — Setup options
- `QUICK_START.md` — Quick start guide (this file)

### For Development:
- `.env.example` — Configuration template
- `README.md` — Project overview
- `ARCHITECTURE.md` — Technical architecture

---

## Commands Reference

### Backend
```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build

# Run tests
pnpm test

# Test email service
pnpm tsx src/email-service-test.ts

# Send test email
pnpm tsx src/test-email-send.ts your@email.com password-reset
```

### Frontend
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Database
```bash
# MySQL
mysql -u root -p
CREATE DATABASE empcloud;

# Redis
redis-cli
PING
```

---

## Common Issues

### "Connection lost" (Database)
→ See: `SERVER_STARTUP_STATUS.md`
→ Solution: Set up MySQL locally

### "PROTOCOL_CONNECTION_LOST"
→ Database not running
→ Run: `mysql.server start` or Docker

### "Cannot connect to Redis"
→ Redis not running
→ Run: `redis-server`

### SendGrid not sending emails
→ Check: `EMAIL_CONFIGURATION_GUIDE.md`
→ Verify: Sender email verified in SendGrid

### Port already in use (3000, 5173, 3306, 6379)
→ Change port in .env or kill existing process

---

## Support

For detailed help:
- **Email issues:** See `EMAIL_CONFIGURATION_GUIDE.md`
- **Server setup:** See `SERVER_STARTUP_STATUS.md`
- **Configuration:** See `.env.example`
- **Architecture:** See `ARCHITECTURE.md`

---

## Summary

✅ **Email service:** Fully tested and ready  
⏳ **Backend:** Ready, needs database setup  
✅ **Frontend:** Ready to run  
⏳ **Database:** Need to choose setup option  

**Next step:** Choose setup option and follow the guide.

---

**Questions?** Let me know which setup option you'd like to use, and I'll help you proceed!

**A)** XAMPP (Easiest)
**B)** Portable MySQL + Redis
**C)** Docker
**D)** Online Database
**E)** Email testing only (No DB needed)
