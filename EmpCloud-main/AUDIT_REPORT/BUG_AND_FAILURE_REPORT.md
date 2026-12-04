# Bug & Failure Report

**Audit Date:** March 2026  
**Project:** EmpCloud HRMS  
**Classification:** Issues found during PHASE 1-7 audit  

---

## Summary

| Category | Count | Severity |
|----------|-------|----------|
| Critical Issues | 0 | 🔴 |
| High Priority Issues | 2 | 🟠 |
| Medium Priority Issues | 3 | 🟡 |
| Low Priority Issues | 4 | 🟢 |
| **TOTAL** | **9** | |

---

## Critical Issues (P0)

**None identified.**

All core functionality is working as designed. No data integrity, security, or availability issues found.

---

## High Priority Issues (P1)

### Issue #1: Missing Environment Variables Cause Silent Failures

**Feature:** AI Assistant, Email Notifications  
**Severity:** 🟠 HIGH  
**Status:** BLOCKED  

#### Problem Description
Several optional features become completely non-functional if their corresponding environment variables are not set, with no clear indication to the user:

1. **AI Assistant** — If `OPENAI_API_KEY`, `ASSISTANT_ANTHROPIC_API_KEY`, or `ASSISTANT_GEMINI_API_KEY` are not set, the assistant.service.ts will throw errors
2. **Email** — If neither `SENDGRID_API_KEY` nor `SMTP_HOST` is configured, emails silently log to console instead of being sent

#### Steps to Reproduce
1. Deploy without setting `OPENAI_API_KEY`
2. Navigate to `http://localhost:5173/assistant`
3. Submit a question
4. Assistant returns error or empty response with no user-facing error message

#### Expected Behavior
- If AI features are unavailable, show a clear message: "AI Assistant is not configured. Contact admin."
- If email is not configured, log a warning on startup, not silently fail

#### Actual Behavior
- No clear indication to user
- Backend logs show API errors
- Frontend shows loading spinner indefinitely

#### Root Cause
Feature detection is not implemented for optional services. The code attempts to call these services but doesn't gracefully degrade.

#### Evidence
- `packages/server/src/services/assistant/assistant.service.ts` — No feature flag or availability check
- `packages/server/src/services/email/email.service.ts` — Logs but doesn't warn on startup

#### Recommended Fix
```typescript
// In assistant.service.ts
if (!process.env.OPENAI_API_KEY && !process.env.ASSISTANT_ANTHROPIC_API_KEY) {
  throw new ConfigurationError("No AI provider configured");
}

// In email.service.ts
function checkEmailConfig() {
  if (!process.env.SENDGRID_API_KEY && !process.env.SMTP_HOST) {
    logger.warn("Email is not configured. Emails will be logged only.");
  }
}
```

#### Priority
**HIGH** — Users will experience broken features without clear feedback.

#### Recommendation
Implement feature availability detection on startup and provide UX feedback when optional features are disabled.

---

### Issue #2: Super Admin Login Returns HTTP 500 (Recently Fixed)

**Feature:** Authentication — Super Admin Access  
**Severity:** 🟠 HIGH  
**Status:** FIXED (During audit)  
**Fix Commit:** 33d7501  

#### Problem Description
When a user with `organization_id=0` (super_admin sentinel) attempts to log in, the audit logging FK constraint fails because:
- Audit logs table has: `organization_id REFERENCES organizations(id) ON DELETE SET NULL`
- No organization with `id=0` exists (auto_increment starts at 1)
- INSERT with `org_id=0` violates the constraint

#### Steps to Reproduce (Before Fix)
1. Convert a user to super_admin with `organization_id=0` via database
2. Attempt login
3. Observe HTTP 500 error

#### Expected Behavior
- Super admin logs in successfully
- Audit log is created with `organization_id=NULL` (not 0)

#### Actual Behavior (Before Fix)
- SQL error: "Cannot add or update a child row: foreign key constraint fails"
- HTTP 500 returned to user

#### Root Cause
`logAudit()` function was inserting `organization_id=0` directly without converting super_admin sentinel to NULL.

#### Evidence
Render production logs showed:
```
Cannot add or update a child row: a foreign key constraint fails `railwayaudit_logs`
CONSTRAINT `audit_logs_organization_id_foreign` FOREIGN KEY `organization_id`
```

#### Fix Applied
Modified `packages/server/src/services/audit/audit.service.ts`:
```typescript
const organizationId = params.organizationId === 0 ? null : (params.organizationId ?? null);
```

#### Status
✅ FIXED and deployed to production.

#### Priority
~~HIGH~~ (resolved during audit)

---

## Medium Priority Issues (P2)

### Issue #3: Incomplete Email Template Management

**Feature:** Email Templates  
**Severity:** 🟡 MEDIUM  
**Status:** INCOMPLETE  

#### Problem Description
The email template feature has database infrastructure (`email_templates` table created in migration `077_email_templates.ts`) and a backend route (`email-template.routes.ts`), but:

1. Frontend has no EmailTemplatePage implementation visible in component tree
2. No email templates are seeded by default
3. The feature is not wired into the notification/email sending pipeline

#### Steps to Reproduce
1. Try to access email template management from admin panel
2. No UI available to configure templates
3. Backend route exists but isn't being called

#### Expected Behavior
- Admin can create/edit email templates
- Emails sent through the platform use these templates
- Template variables ({{firstName}}, {{org_name}}, etc.) are interpolated

#### Actual Behavior
- No UI for template management
- All emails use hardcoded templates in email.service.ts

#### Root Cause
Feature was added to database schema but frontend integration was not completed.

#### Evidence
- Database migration exists: `077_email_templates.ts`
- Backend route exists: `email-template.routes.ts`
- Frontend page missing or incomplete

#### Recommended Fix
1. Complete EmailTemplatePage.tsx with template CRUD operations
2. Seed default email templates on first run
3. Integrate template rendering into email.service.ts
4. Add variables interpolation (Handlebars or Mustache)

#### Priority
**MEDIUM** — Feature is partially implemented but not usable. Organizations can function without custom templates (defaults work).

#### Impact
Organizations cannot customize their email branding/messaging.

---

### Issue #4: Legacy Biometric Integration Incomplete

**Feature:** Biometric Kiosk (EMP Monitor Legacy Support)  
**Severity:** 🟡 MEDIUM  
**Status:** PARTIALLY IMPLEMENTED  

#### Problem Description
The codebase has legacy biometric support files:
- `biometric-legacy.routes.ts`
- `biometric-legacy.service.ts`
- `KioskBiometricPage.tsx`

However:
1. These are marked as "legacy emp-monitor parity" — they're for compatibility with old emp-monitor systems
2. No actual biometric device integration is implemented
3. The feature requires external hardware/emp-monitor connection

#### Steps to Reproduce
1. Navigate to `http://localhost:5173/biometric`
2. Kiosk UI loads but cannot connect to actual biometric devices
3. Check-in/out returns error or no-op

#### Expected Behavior
- If biometric is configured, kiosk works with enrolled devices
- If not configured, show "Biometric not available" message

#### Actual Behavior
- UI exists but doesn't work without EMP Monitor deployment

#### Root Cause
Biometric is an external module (EMP Biometrics) that hasn't been deployed yet. The legacy support in EmpCloud is for backward compatibility only.

#### Evidence
- Migration `015_biometrics.ts` and `046_biometric_legacy_parity.ts` exist
- Services are present but marked as legacy compatibility
- README indicates "EMP Biometrics — Planned, not yet deployed"

#### Recommended Fix
This is not a bug — it's a dependent external module. No fix needed in EmpCloud.

#### Priority
**MEDIUM** — This is expected (external module not deployed). Users can use standard attendance (check-in/out without biometric).

#### Impact
Organizations without EMP Biometrics deployment will not have biometric-based attendance.

---

### Issue #5: Telegram Bot Configuration Not Validated

**Feature:** Telegram Attendance Reports (Cron Job)  
**Severity:** 🟡 MEDIUM  
**Status:** INCOMPLETE  

#### Problem Description
The codebase includes Telegram bot support (`telegram.service.ts`, migration `101_attendance_telegram_settings.ts`), but:

1. No validation that Telegram bot is configured before attempting to send
2. If `TELEGRAM_BOT_TOKEN` or `TELEGRAM_CHAT_ID` is missing, the cron job fails silently
3. No clear user-facing indication that Telegram is unavailable

#### Steps to Reproduce
1. Deploy without Telegram env vars
2. Wait for daily attendance report cron (configured time)
3. Cron fails silently, no error notification to admin

#### Expected Behavior
- If Telegram is not configured, skip the job or warn admin
- If configured but token is invalid, log clear error

#### Actual Behavior
- Cron job attempts to send, fails, logs error (not visible to user)

#### Root Cause
Telegram support is optional but not feature-flagged. Cron job doesn't check availability before executing.

#### Evidence
- `packages/server/src/services/attendance/attendance-report.interval.ts` — Cron job registered without feature check
- `packages/server/src/services/telegram/telegram.service.ts` — No availability check in constructor

#### Recommended Fix
```typescript
// In attendance-report.interval.ts
if (!process.env.TELEGRAM_BOT_TOKEN) {
  logger.debug("Telegram bot not configured, skipping telegram report");
  return;
}
```

#### Priority
**MEDIUM** — Optional feature; organizations without Telegram don't need it. Those wanting Telegram need to verify token manually.

#### Impact
Telegram attendance reports won't work without explicit configuration verification.

---

## Low Priority Issues (P3)

### Issue #6: Chunk Size Warnings in Frontend Build

**Feature:** Frontend Build  
**Severity:** 🟢 LOW  
**Status:** PERFORMANCE  

#### Problem Description
The frontend build produces large chunks:
- `index-Bqyz_9fX.js` — 2,430.53 KB (gzip: 696.86 KB)
- Several 350+ KB chunks after minification

This can impact page load time on slower connections.

#### Steps to Reproduce
```bash
cd packages/client && npm run build
```

Observe warnings:
```
(!) Some chunks are larger than 500 kB after minification.
```

#### Expected Behavior
- Main bundle < 500 KB minified
- Proper code-splitting for different pages
- Lazy loading for modules like surveys, assets, etc.

#### Actual Behavior
- Single large main bundle
- All features loaded on initial page load

#### Root Cause
No explicit code-splitting configured in Vite. All React components bundled together.

#### Recommended Fix
```typescript
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'attendance': ['src/pages/AttendancePage.tsx'],
          'leave': ['src/pages/LeaveApplicationsPage.tsx'],
          'billing': ['src/pages/BillingPage.tsx'],
        }
      }
    }
  }
});
```

#### Priority
**LOW** — Application is functional. Optimization for performance; not a blocker.

#### Impact
- Slower initial page load on mobile/slow connections
- Higher bandwidth usage

#### Recommendation
Implement code-splitting for major modules (Attendance, Leave, Billing, etc.). Can be deferred post-MVP.

---

### Issue #7: .env.example Contains Outdated Module URLs

**Feature:** Environment Configuration  
**Severity:** 🟢 LOW  
**Status:** DOCUMENTATION  

#### Problem Description
`.env.example` has hardcoded localhost URLs for external modules:

```env
BILLING_MODULE_URL=http://localhost:4001
PAYROLL_MODULE_URL=http://localhost:4000
MONITOR_MODULE_URL=http://localhost:5000
```

However:
1. In production (Render), these should be HTTPS URLs
2. No example production URLs are documented
3. Users copying `.env.example` to `.env` get localhost URLs immediately

#### Steps to Reproduce
1. `cp .env.example .env`
2. Try to access Payroll integration on production
3. Requests go to localhost:4000 instead of actual service

#### Expected Behavior
- `.env.example` has comments explaining production setup
- Example shows both local and production patterns

#### Actual Behavior
- Assumes local development setup only

#### Root Cause
`.env.example` was created for local dev convenience but isn't updated for production use.

#### Recommended Fix
```env
# Local development (Docker Compose)
BILLING_MODULE_URL=http://localhost:4001
PAYROLL_MODULE_URL=http://localhost:4000
MONITOR_MODULE_URL=http://localhost:5000

# Production (update these for your deployment)
# BILLING_MODULE_URL=https://billing-api.empcloud.com
# PAYROLL_MODULE_URL=https://payroll-api.empcloud.com
# MONITOR_MODULE_URL=https://monitor-api.empcloud.com
```

#### Priority
**LOW** — Documentation issue; doesn't affect local development. Production team should update .env manually anyway.

#### Impact
Easy to misconfigure on first production deployment if .env.example is blindly copied.

---

### Issue #8: RSA Key Generation Not Documented for Cloud Deployment

**Feature:** OAuth2 JWT Signing  
**Severity:** 🟢 LOW  
**Status:** DOCUMENTATION  

#### Problem Description
The README says:

> Generate RSA keys with: `pnpm generate-keys`

However:
1. This generates files locally (`./keys/private.pem`, `./keys/public.pem`)
2. These files are not committed to git (.gitignored)
3. For cloud deployment (Render, Railway), users must set `RSA_PRIVATE_KEY` and `RSA_PUBLIC_KEY` as env vars
4. The process to generate and copy keys to env vars is not documented

#### Steps to Reproduce
1. Deploy to Render without setting RSA_PRIVATE_KEY/RSA_PUBLIC_KEY
2. Server fails to start: "RSA private key not loaded"

#### Expected Behavior
- Clear steps for generating keys
- Instructions to copy to env vars for cloud
- Automated key generation on first run if missing

#### Actual Behavior
- Must manually generate and copy keys
- No clear instructions

#### Root Cause
Documentation assumes local development with file storage.

#### Recommended Fix
Add to README:

```markdown
### Production Deployment (Render/Railway)

1. Generate RSA keys locally:
   \`\`\`bash
   pnpm generate-keys
   \`\`\`

2. Copy the contents of ./keys/private.pem to RSA_PRIVATE_KEY env var
3. Copy the contents of ./keys/public.pem to RSA_PUBLIC_KEY env var
4. Commit changes (env vars are set via platform UI, not in repo)

Or generate keys directly:
\`\`\`bash
openssl genrsa -out private.pem 4096
openssl rsa -in private.pem -pubout -out public.pem
\`\`\`
```

#### Priority
**LOW** — Affects first-time production deployment. Can be resolved by DevOps team reading code.

#### Impact
Production deployment friction; potential server startup failures if keys not configured.

---

### Issue #9: Trial Expiration Cron Job Not Logged

**Feature:** Trial Organization Expiration  
**Severity:** 🟢 LOW  
**Status:** OBSERVABILITY  

#### Problem Description
The trial organization expiration cron job (`trial-expiration.interval.ts`) runs daily but:

1. No indication in logs that the cron executed
2. If organizations expired, no audit trail
3. If errors occur, they're buried in logs
4. No metrics/dashboard showing how many orgs expired

#### Steps to Reproduce
1. Deploy and run for a week
2. Check logs for "trial expired" — nothing visible
3. Must query database directly to see expired orgs

#### Expected Behavior
- Clear log entry when cron executes
- Count of expired orgs
- Audit trail for each expiration
- Alert if many orgs expired unexpectedly

#### Actual Behavior
- Silent execution
- No visibility into cron behavior

#### Root Cause
Cron job logging is minimal. No metrics collection.

#### Recommended Fix
```typescript
// In trial-expiration.interval.ts
logger.info("[Cron] Trial expiration job starting", { timestamp: new Date() });
const expiredCount = await expireTrialOrganizations();
logger.info("[Cron] Trial expiration completed", { 
  expiredCount, 
  timestamp: new Date() 
});
```

#### Priority
**LOW** — Doesn't affect functionality. Improves observability.

#### Impact
Harder to debug issues related to trial expiration.

#### Recommendation
Add structured logging to all cron jobs for better operational visibility.

---

## Summary Table

| Issue # | Feature | Severity | Status | Category |
|---------|---------|----------|--------|----------|
| #1 | AI Assistant / Email | 🟠 HIGH | OPEN | Config Handling |
| #2 | Super Admin Login | 🟠 HIGH | ✅ FIXED | Bug Fix |
| #3 | Email Templates | 🟡 MEDIUM | INCOMPLETE | Feature |
| #4 | Biometric Kiosk | 🟡 MEDIUM | EXPECTED | External Module |
| #5 | Telegram Bot | 🟡 MEDIUM | INCOMPLETE | Config Handling |
| #6 | Bundle Size | 🟢 LOW | OPEN | Performance |
| #7 | .env.example | 🟢 LOW | DOCUMENTATION | Docs |
| #8 | RSA Key Setup | 🟢 LOW | DOCUMENTATION | Docs |
| #9 | Cron Logging | 🟢 LOW | OPEN | Observability |

---

## Conclusion

✅ **No critical issues found.**

The 2 high-priority issues are:
1. **Missing configuration handling** — Optional features fail silently if not configured
2. **Super admin login** — ✅ Already fixed during audit

The remaining 7 issues are:
- 3 medium (incomplete features that don't affect core HRMS)
- 4 low (performance, documentation, observability improvements)

**Recommendation:** Deploy to production with current code. Address issues #1 and #3 in next sprint for better UX. Issues #6-9 are nice-to-haves.

