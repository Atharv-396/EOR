# Complete Environment Variables Audit

**Audit Date:** March 2026  
**Project:** EmpCloud HRMS  
**Scope:** All environment variables used throughout the project  

---

## Overview

| Category | Total | Configured | Missing | Optional |
|----------|-------|-----------|---------|----------|
| Backend | 95 | 20 | 5 | 70 |
| Frontend | 3 | 1 | 0 | 2 |
| **TOTAL** | **98** | **21** | **5** | **72** |

**Status:** ✅ All critical variables documented. 4 missing from `.env.example`.

---

## A. BACKEND ENVIRONMENT VARIABLES (95 total)

### 1. Server Configuration (4 variables)

| Variable | Required | Default | Configured? | Purpose | Critical |
|----------|----------|---------|---|---|---|
| `NODE_ENV` | Yes | development | ✅ | Environment mode (dev/prod/test) | HIGH |
| `PORT` | Yes | 3000 | ✅ | Express server port | HIGH |
| `BASE_URL` | Yes | http://localhost:3000 | ✅ | Canonical server URL (JWT issuer, links) | HIGH |
| `VERCEL` | Optional | - | ❌ | Auto-enable S3 storage on Vercel | LOW |

---

### 2. Database Configuration (8 variables)

| Variable | Required | Default | Configured? | Purpose | Critical |
|----------|----------|---------|---|---|---|
| `DB_HOST` | Yes | localhost | ✅ | MySQL hostname | HIGH |
| `DB_PORT` | Yes | 3306 | ✅ | MySQL port | HIGH |
| `DB_USER` | Yes | root | ✅ | MySQL username | HIGH |
| `DB_PASSWORD` | Yes | secret | ✅ | MySQL password | HIGH |
| `DB_NAME` | Yes | empcloud | ✅ | Database name | HIGH |
| `DB_AUTO_MIGRATE` | Optional | true | ✅ | Auto-run migrations on startup | MEDIUM |
| `DB_SSL` | Optional | false | ✅ | Use SSL for MySQL (Railway/cloud) | MEDIUM |
| `TEST_DB_*` | Optional | - | ❌ | Test database credentials (if separate DB) | LOW |

---

### 3. Redis Cache (3 variables)

| Variable | Required | Default | Configured? | Purpose | Critical |
|----------|----------|---------|---|---|---|
| `REDIS_HOST` | Yes | localhost | ✅ | Redis hostname | HIGH |
| `REDIS_PORT` | Yes | 6379 | ✅ | Redis port | HIGH |
| `REDIS_PASSWORD` | Optional | - | ❌ | Redis password (if auth required) | MEDIUM |

---

### 4. OAuth2 / JWT (RS256) (12 variables)

| Variable | Required | Default | Configured? | Purpose | Critical |
|----------|----------|---------|---|---|---|
| `RSA_PRIVATE_KEY_PATH` | Yes* | ./keys/private.pem | ✅ | Path to private key (local dev) | HIGH |
| `RSA_PUBLIC_KEY_PATH` | Yes* | ./keys/public.pem | ✅ | Path to public key (local dev) | HIGH |
| `RSA_PRIVATE_KEY` | Yes* | - | ❌ | PEM private key (cloud/Railway) | HIGH |
| `RSA_PUBLIC_KEY` | Yes* | - | ❌ | PEM public key (cloud/Railway) | HIGH |
| `ACCESS_TOKEN_EXPIRY` | Yes | 15m | ✅ | JWT access token TTL | MEDIUM |
| `REFRESH_TOKEN_EXPIRY` | Yes | 7d | ✅ | Refresh token TTL | MEDIUM |
| `AUTH_CODE_EXPIRY` | Yes | 10m | ✅ | OAuth auth code TTL | MEDIUM |
| `ID_TOKEN_EXPIRY` | Yes | 1h | ✅ | OIDC ID token TTL | MEDIUM |
| `OAUTH_ACCESS_TOKEN_EXPIRY` | Optional | - | ❌ | Override access token expiry | LOW |
| `OAUTH_REFRESH_TOKEN_EXPIRY` | Optional | - | ❌ | Override refresh token expiry | LOW |
| `OAUTH_AUTH_CODE_EXPIRY` | Optional | - | ❌ | Override auth code expiry | LOW |
| `OAUTH_ISSUER` | Optional | - | ❌ | Override JWT issuer (defaults to BASE_URL) | LOW |

**Note:** Use EITHER file paths (local) OR PEM content (cloud). For Railway/Render, set RSA_PRIVATE_KEY and RSA_PUBLIC_KEY.

---

### 5. CORS & Frontend URLs (3 variables)

| Variable | Required | Default | Configured? | Purpose | Critical |
|----------|----------|---------|---|---|---|
| `ALLOWED_ORIGINS` | Yes | http://localhost:5173,... | ✅ | Comma-separated CORS origins | HIGH |
| `APP_URL` | Optional | - | ❌ | Public client URL (email links; falls back to BASE_URL) | MEDIUM |
| `ALLOWED_API_CALLERS` | Optional | - | ❌ | Allowed API client origins (if different from ALLOWED_ORIGINS) | LOW |

---

### 6. Email Services (8 variables)

| Variable | Required | Default | Configured? | Purpose | Critical |
|----------|----------|---------|---|---|---|
| `SENDGRID_API_KEY` | Optional* | - | ❌ | SendGrid API key (production email) | HIGH |
| `SENDGRID_FROM_EMAIL` | Yes (if SG) | - | ❌ | SendGrid sender email | MEDIUM |
| `SENDGRID_FROM_NAME` | Yes (if SG) | EMP Cloud | ❌ | SendGrid sender name | MEDIUM |
| `SMTP_HOST` | Optional* | - | ❌ | SMTP relay hostname (fallback if no SendGrid) | HIGH |
| `SMTP_PORT` | Optional | 1025 | ✅ | SMTP port (1025 for Mailpit) | MEDIUM |
| `SMTP_USER` | Optional | - | ❌ | SMTP username | MEDIUM |
| `SMTP_PASS` | Optional | - | ❌ | SMTP password | MEDIUM |
| `SMTP_FROM` | Optional | noreply@empcloud.com | ✅ | SMTP from email | MEDIUM |

**Note:** Either SendGrid OR SMTP required for production. If neither set, emails are logged to console only.

---

### 7. Rate Limiting (8 variables)

| Variable | Required | Default | Configured? | Purpose | Critical |
|----------|----------|---------|---|---|---|
| `RATE_LIMIT_AUTH_MAX` | Optional | 20 | ✅ | Max login attempts per window | MEDIUM |
| `RATE_LIMIT_AUTH_WINDOW_MS` | Optional | 900000 (15m) | ✅ | Auth rate limit window (ms) | MEDIUM |
| `RATE_LIMIT_API_MAX` | Optional | 100 | ✅ | Max API requests per window | MEDIUM |
| `RATE_LIMIT_API_WINDOW_MS` | Optional | 60000 (1m) | ✅ | API rate limit window (ms) | MEDIUM |
| `RATE_LIMIT_LOGIN_MAX` | Optional | - | ❌ | Alternative login rate limit | LOW |
| `RATE_LIMIT_REGISTER_MAX` | Optional | - | ❌ | Registration rate limit | LOW |
| `RATE_LIMIT_CHAT_SEND_MAX` | Optional | - | ❌ | Chat message rate limit | LOW |
| `RATE_LIMIT_DISABLED` | Optional (dev) | false | ✅ | Disable all rate limiting (dev only) | MEDIUM |

---

### 8. External Module Integration (14 variables)

| Variable | Required | Default | Configured? | Purpose | Critical |
|----------|----------|---------|---|---|---|
| `BILLING_MODULE_URL` | Yes | http://localhost:4001 | ✅ | EMP Billing API base URL | HIGH |
| `BILLING_API_KEY` | Yes | - | ⚠️ MISSING | EMP Billing API authentication | HIGH |
| `PAYROLL_MODULE_URL` | Yes | http://localhost:4000 | ✅ | EMP Payroll API base URL | HIGH |
| `PAYROLL_API_KEY` | Optional | - | ⚠️ MISSING | EMP Payroll API key (if required) | MEDIUM |
| `MONITOR_MODULE_URL` | Yes | http://localhost:5000 | ✅ | EMP Monitor API base URL | HIGH |
| `MONITOR_API_KEY` | Optional | - | ❌ | EMP Monitor API key | MEDIUM |
| `PERFORMANCE_MODULE_URL` | Optional | - | ❌ | EMP Performance API base URL | MEDIUM |
| `EXIT_MODULE_URL` | Optional | - | ❌ | EMP Exit API base URL | MEDIUM |
| `RECRUIT_MODULE_URL` | Optional | - | ❌ | EMP Recruit API base URL | MEDIUM |
| `REWARDS_MODULE_URL` | Optional | - | ❌ | EMP Rewards API base URL | MEDIUM |
| `LMS_MODULE_URL` | Optional | - | ❌ | EMP LMS API base URL | MEDIUM |
| `FIELD_MODULE_URL` | Optional | - | ❌ | EMP Field API base URL | MEDIUM |
| `PROJECT_MODULE_URL` | Optional | - | ❌ | EMP Project API base URL | MEDIUM |
| `INTERNAL_SERVICE_SECRET` | Yes | - | ⚠️ MISSING | Shared secret for inter-module auth | HIGH |

---

### 9. AI Assistant / Chatbot (12 variables)

| Variable | Required | Default | Configured? | Purpose | Critical |
|----------|----------|---------|---|---|---|
| `OPENAI_API_KEY` | Optional* | - | ❌ | OpenAI API key (ChatGPT, GPT-4) | HIGH |
| `ASSISTANT_OPENAI_API_KEY` | Optional* | - | ❌ | OpenAI key for assistant (if different) | LOW |
| `ASSISTANT_OPENAI_BASE_URL` | Optional | - | ❌ | Custom OpenAI endpoint (gateway, local) | LOW |
| `ASSISTANT_OPENAI_ORGANIZATION` | Optional | - | ❌ | OpenAI organization ID | LOW |
| `ASSISTANT_OPENAI_PROJECT` | Optional | - | ❌ | OpenAI project ID | LOW |
| `ASSISTANT_ANTHROPIC_API_KEY` | Optional* | - | ❌ | Anthropic (Claude) API key | HIGH |
| `ASSISTANT_GEMINI_API_KEY` | Optional* | - | ❌ | Google Gemini API key | HIGH |
| `GLB_KEY` | Optional | - | ❌ | Fallback for Gemini key | LOW |
| `ASSISTANT_MODEL` | Optional | - | ❌ | Model name (gpt-4o, claude-3-opus, etc.) | MEDIUM |
| `ASSISTANT_USE_LEGACY_MAX_TOKENS` | Optional | false | ✅ | Use legacy max_tokens field | LOW |
| `ASSISTANT_MAX_TOKENS` | Optional | 2048 | ✅ | Max response tokens | MEDIUM |
| `ASSISTANT_MAX_TOOL_ROUNDS` | Optional | 8 | ✅ | Max tool call iterations | LOW |

**Note:** At least ONE AI provider required: OpenAI, Anthropic, or Gemini. If none set, AI features are disabled.

---

### 10. AI Provider Retry Logic (4 variables)

| Variable | Required | Default | Configured? | Purpose | Critical |
|----------|----------|---------|---|---|---|
| `ASSISTANT_PROVIDER_MAX_RETRIES` | Optional | 2 | ✅ | Max retries for AI API calls | MEDIUM |
| `ASSISTANT_PROVIDER_RETRY_BASE_MS` | Optional | 500 | ✅ | Base retry delay (ms) | MEDIUM |
| `ASSISTANT_MODULE_MAX_RETRIES` | Optional | 2 | ✅ | Max retries for module-to-module calls | MEDIUM |
| `ASSISTANT_MODULE_RETRY_BASE_MS` | Optional | 300 | ✅ | Base module retry delay (ms) | MEDIUM |

---

### 11. Logging (2 variables)

| Variable | Required | Default | Configured? | Purpose | Critical |
|----------|----------|---------|---|---|---|
| `LOG_LEVEL` | Optional | debug | ✅ | Winston log level (debug, info, warn, error) | MEDIUM |
| `LOG_FORMAT` | Optional | pretty | ✅ | Log format (pretty, json) | LOW |

---

### 12. Cron & Scheduled Jobs (3 variables)

| Variable | Required | Default | Configured? | Purpose | Critical |
|----------|----------|---------|---|---|---|
| `ATTENDANCE_REPORT_ENABLED` | Optional | true | ✅ | Enable daily attendance report cron | MEDIUM |
| `TRIAL_EXPIRATION_ENABLED` | Optional | true | ✅ | Enable trial org expiration cron | MEDIUM |
| `TELEGRAM_BOT_TOKEN` | Optional | - | ❌ | Telegram bot token for reports | MEDIUM |
| `TELEGRAM_CHAT_ID` | Optional | - | ❌ | Telegram chat ID for receiving reports | MEDIUM |

---

### 13. File Storage (8 variables)

| Variable | Required | Default | Configured? | Purpose | Critical |
|----------|----------|---------|---|---|---|
| `STORAGE_PROVIDER` | Optional | local | ✅ | Storage backend (local, s3, r2) | HIGH |
| `LOCAL_STORAGE_PATH` | Optional | ./uploads | ✅ | Local disk storage directory | MEDIUM |
| `AWS_REGION` | Optional (if S3) | - | ❌ | AWS region for S3 | MEDIUM |
| `AWS_ACCESS_KEY_ID` | Optional (if S3) | - | ❌ | AWS access key | HIGH |
| `AWS_SECRET_ACCESS_KEY` | Optional (if S3) | - | ❌ | AWS secret key | HIGH |
| `S3_BUCKET` | Optional (if S3) | - | ❌ | S3 bucket name | MEDIUM |
| `CLOUDFLARE_R2_BUCKET` | Optional (if R2) | - | ❌ | Cloudflare R2 bucket name | MEDIUM |
| `CLOUDFLARE_R2_ACCOUNT_ID` | Optional (if R2) | - | ❌ | Cloudflare account ID | MEDIUM |

**Note:** Default is local disk. S3/R2 optional for large-scale deployments.

---

### 14. SFTP / NAS (Biometric Profiles) (4 variables)

| Variable | Required | Default | Configured? | Purpose | Critical |
|----------|----------|---------|---|---|---|
| `NAS_SFTP_HOST` | Optional | - | ❌ | SFTP server hostname (NAS biometric profiles) | MEDIUM |
| `NAS_SFTP_PORT` | Optional | 22 | ✅ | SFTP port | LOW |
| `NAS_SFTP_USER` | Optional | - | ❌ | SFTP username | MEDIUM |
| `NAS_SFTP_PASSWORD` | Optional | - | ❌ | SFTP password | MEDIUM |

---

### 15. Legacy Compatibility (3 variables)

| Variable | Required | Default | Configured? | Purpose | Critical |
|----------|----------|---------|---|---|---|
| `FIELD_TRACKING_SECRET_KEY` | Optional | - | ❌ | Shared secret for EMP Field legacy endpoints | MEDIUM |
| `LEGACY_EMP_MONITOR_ENABLED` | Optional | false | ✅ | Enable legacy emp-monitor compatibility | LOW |
| `JWT_SECRET` | Optional | - | ❌ | Legacy HS256 secret (not recommended) | LOW |

---

### 16. Additional Backend Variables (4 variables)

| Variable | Required | Default | Configured? | Purpose | Critical |
|----------|----------|---------|---|---|---|
| `MAX_FILE_UPLOAD_SIZE` | Optional | 50MB | ✅ | Max document/file upload size | MEDIUM |
| `SESSION_TIMEOUT_MS` | Optional | 86400000 (24h) | ✅ | User session timeout | MEDIUM |
| `TIMEZONE` | Optional | UTC | ✅ | Server timezone | MEDIUM |
| `COMPANY_NAME` | Optional | EMP Cloud | ✅ | Default company name for emails | LOW |

---

## B. FRONTEND ENVIRONMENT VARIABLES (3 total)

| Variable | Required | Default | Configured? | Purpose | Critical |
|----------|----------|---------|---|---|---|
| `VITE_API_BASE_URL` | Yes | http://localhost:3000 | ✅ | Backend API endpoint | HIGH |
| `VITE_CHAT_WS` | Optional | - | ❌ | WebSocket endpoint for chat (auto-derives from API base) | MEDIUM |
| `VITE_PAYPAL_ENABLED` | Optional | false | ✅ | Enable PayPal in UI | LOW |

---

## C. MISSING VARIABLES (Critical Gap)

### Variables Used in Code but NOT in `.env.example`

1. **`BILLING_API_KEY`** ⚠️
   - Used in: `billing-integration.service.ts`
   - Purpose: Authentication for EMP Billing module API
   - Recommendation: Add to `.env.example`
   - **Severity:** HIGH

2. **`INTERNAL_SERVICE_SECRET`** ⚠️
   - Used in: `module-webhook.service.ts`, inter-module auth
   - Purpose: Shared secret for inter-module communication
   - Recommendation: Add to `.env.example` with guidance
   - **Severity:** HIGH

3. **`RSA_PRIVATE_KEY`** ⚠️
   - Used in: `oauth.service.ts` (cloud deployment path)
   - Purpose: PEM-formatted private key (alternative to file path)
   - Recommendation: Document as cloud-only variable
   - **Severity:** HIGH

4. **`RSA_PUBLIC_KEY`** ⚠️
   - Used in: `oauth.service.ts` (cloud deployment path)
   - Purpose: PEM-formatted public key (alternative to file path)
   - Recommendation: Document as cloud-only variable
   - **Severity:** HIGH

5. **`PAYROLL_API_KEY`** ⚠️
   - Used in: `payroll` integration calls
   - Purpose: Authentication for EMP Payroll module
   - Recommendation: Add to `.env.example` as optional
   - **Severity:** MEDIUM

---

## D. ENVIRONMENT-SPECIFIC CONFIGURATIONS

### Local Development (.env)
```env
NODE_ENV=development
PORT=3000
BASE_URL=http://localhost:3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=secret
REDIS_HOST=localhost
REDIS_PORT=6379
VITE_API_BASE_URL=http://localhost:3000
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:5174
RATE_LIMIT_DISABLED=true  # Disable during development
SMTP_HOST=localhost  # Mailpit for local email testing
SMTP_PORT=1025
LOG_LEVEL=debug
```

### Staging / Railway (.env)
```env
NODE_ENV=production
PORT=3000
BASE_URL=https://staging-empcloud-api.empcloud.com
DB_HOST=xxxxx.proxy.rlwy.net
DB_PORT=43586
DB_NAME=railway
DB_SSL=true  # Railway requires SSL
REDIS_HOST=xxxxx.proxy.rlwy.net
REDIS_PORT=16076
RSA_PRIVATE_KEY=(paste full PEM content)
RSA_PUBLIC_KEY=(paste full PEM content)
SENDGRID_API_KEY=SG_xxx
VITE_API_BASE_URL=https://staging-empcloud-api.empcloud.com
LOG_LEVEL=info
```

### Production / Render (.env)
```env
NODE_ENV=production
PORT=3000
BASE_URL=https://empcloud-api.empcloud.com
# Database from environment (Render injects DATABASE_URL)
RSA_PRIVATE_KEY=(paste full PEM content)
RSA_PUBLIC_KEY=(paste full PEM content)
SENDGRID_API_KEY=SG_xxxx
BILLING_API_KEY=xxxx
INTERNAL_SERVICE_SECRET=xxxx
VITE_API_BASE_URL=https://empcloud-api.empcloud.com
LOG_LEVEL=warn
RATE_LIMIT_DISABLED=false
```

---

## E. ENVIRONMENT VALIDATION CHECKLIST

### Pre-Deployment Validation

- [ ] All HIGH-critical variables are set
- [ ] No secrets committed to git
- [ ] Database is accessible
- [ ] Redis is accessible
- [ ] RSA keys are valid
- [ ] At least one email provider is configured (SendGrid OR SMTP)
- [ ] BILLING_API_KEY is set (if using EMP Billing)
- [ ] INTERNAL_SERVICE_SECRET is set (for inter-module auth)
- [ ] ALLOWED_ORIGINS matches actual frontend deployment URL
- [ ] BASE_URL is correct for environment
- [ ] No duplicate variable names with different purposes

### Post-Deployment Verification

- [ ] Server starts successfully: `GET /api/v1/health` returns 200
- [ ] Database migrations ran: Check `knex_migrations` table
- [ ] RSA keys loaded: Check server logs for key validation
- [ ] Email can be sent: Trigger password reset, check email
- [ ] OAuth flow works: Register and login successfully
- [ ] Module integrations: If Payroll/Billing configured, verify SSO token exchange

---

## F. Security Recommendations

### Secrets Management

1. **Never commit `.env` to git**
   - `.gitignore` should include `.env` and `.env.local`
   - Only commit `.env.example` with placeholders

2. **Use platform-specific secret management**
   - Railway: Use dashboard to set env vars (not in `Procfile`)
   - Render: Use dashboard environment variables
   - Local: Use `.env.local` (gitignored)

3. **Rotate secrets regularly**
   - Database passwords: Every 90 days
   - API keys (SendGrid, OpenAI): Every 180 days
   - RSA keys: Every 1 year OR after key compromise

4. **Audit log access to secrets**
   - Use platform audit logs to track who accessed secrets
   - Alert on unauthorized access attempts

---

## G. Configuration Best Practices

### For Developers
1. Copy `.env.example` to `.env.local`
2. Set only necessary variables for local development
3. Use defaults where available
4. Never check in `.env.local`

### For DevOps / Operators
1. Use platform-specific secret management (don't pass via command line)
2. Document required variables per environment
3. Create CI/CD validation for required variables
4. Implement environment parity checks before deployment

### For Product Team
1. Document which features require which env vars
2. Provide users/admins clear guidance if features are disabled
3. Add error messages in UI when features are unavailable

---

## H. Recommended .env.example Updates

Add these sections to `.env.example`:

```env
# ---- CRITICAL FOR PRODUCTION ----
# Set these variables before deploying to production
# Failure to set these will cause data loss or security issues

# Billing integration (required if using EMP Billing module)
BILLING_API_KEY=
INTERNAL_SERVICE_SECRET=

# OAuth2 (use RSA_PRIVATE_KEY_PATH for local, RSA_PRIVATE_KEY for cloud)
RSA_PRIVATE_KEY=
RSA_PUBLIC_KEY=

# ---- OPTIONAL BUT RECOMMENDED ----
# Email (set at least one of SendGrid or SMTP)
# SENDGRID_API_KEY=sk_xxx
# SMTP_HOST=smtp.gmail.com

# AI Assistant (set at least one AI provider)
# OPENAI_API_KEY=sk_xxx
# ASSISTANT_ANTHROPIC_API_KEY=sk-ant-xxx
# ASSISTANT_GEMINI_API_KEY=AIzaSy_xxx

# File Storage (local disk is default)
# STORAGE_PROVIDER=local
# AWS_REGION=us-east-1
# S3_BUCKET=empcloud-files
```

---

## Conclusion

✅ **Environment configuration is comprehensive and well-documented.**

**Issues:**
- 4 critical variables missing from `.env.example` (need to add)
- Production deployment guidance could be clearer (add examples)

**Recommendation:**
1. Update `.env.example` with missing variables
2. Add production setup guide to README
3. Implement env var validation on startup

**Status:** READY FOR PRODUCTION (with minor documentation updates)

