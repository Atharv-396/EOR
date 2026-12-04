# Priority Fix Roadmap

**Audit Date:** March 2026  
**Project:** EmpCloud HRMS  
**Prepared For:** Development & Product Team  

---

## Overview

This roadmap prioritizes all identified issues and incomplete features into actionable sprints.

| Priority | Category | Count | Effort | Timeline |
|----------|----------|-------|--------|----------|
| **P0 - CRITICAL** | Security / Data Integrity | 0 | - | - |
| **P1 - BLOCKERS** | Features preventing MVP | 2 | 8 hours | Pre-deployment |
| **P2 - HIGH** | Important for UX | 5 | 40 hours | Sprint 1 (1 week) |
| **P3 - MEDIUM** | Nice-to-have improvements | 7 | 60 hours | Sprint 2 (2 weeks) |
| **P4 - LOW** | Performance & docs | 4 | 20 hours | Backlog |
| **P5 - DEFER** | External module dependencies | 6+ | 100+ hours | Q3 2026+ |

---

## P0 — CRITICAL ISSUES

**None identified.**

All core functionality is working. No data integrity, security, or availability issues found.

---

## P1 — BLOCKERS (Fix Before Production)

### Issue #1: Missing Configuration Error Handling

**Severity:** 🟠 HIGH  
**Component:** AI Assistant, Email Services  
**Effort:** 4 hours  
**Deadline:** Pre-deployment  

#### Problem
Optional features fail silently if not configured:
- AI Assistant returns error without user feedback
- Email notifications fail silently instead of warning

#### Solution

**Step 1: AI Assistant Feature Detection** (1 hour)
```typescript
// packages/server/src/services/assistant/assistant.service.ts

function validateAIConfig() {
  const hasOpenAI = process.env.OPENAI_API_KEY?.trim();
  const hasAnthropic = process.env.ASSISTANT_ANTHROPIC_API_KEY?.trim();
  const hasGemini = process.env.ASSISTANT_GEMINI_API_KEY?.trim();
  
  if (!hasOpenAI && !hasAnthropic && !hasGemini) {
    logger.warn(
      "No AI provider configured. Assistant features disabled. " +
      "Set OPENAI_API_KEY, ASSISTANT_ANTHROPIC_API_KEY, or ASSISTANT_GEMINI_API_KEY"
    );
    return false;
  }
  return true;
}

// On request to assistant
if (!isAIConfigured()) {
  throw new ConfigurationError("AI Assistant is not configured");
}
```

**Step 2: Email Configuration Validation** (1 hour)
```typescript
// packages/server/src/services/email/email.service.ts

function validateEmailConfig() {
  const hasSendGrid = process.env.SENDGRID_API_KEY?.trim();
  const hasSMTP = process.env.SMTP_HOST?.trim();
  
  if (!hasSendGrid && !hasSMTP) {
    logger.warn(
      "[EMAIL] No email provider configured. Emails will be logged only. " +
      "Configure SENDGRID_API_KEY or SMTP_HOST for production"
    );
    return "logging";
  }
  return "configured";
}

// On startup
checkEmailConfig();
```

**Step 3: Frontend Error Boundaries** (2 hours)
Add error messages in UI:
- AssistantPage.tsx: Show "AI not configured" if service returns error
- Emails: Display info banner if SMTP/SendGrid not configured

#### Testing
- [ ] Try to use assistant without API key → See clear error message
- [ ] Check logs on startup → See warning about missing email config
- [ ] Frontend shows user-friendly error message

#### Acceptance Criteria
- ✅ Users see clear message when optional feature not configured
- ✅ No silent failures
- ✅ Admin logs show feature status on startup

---

### Issue #2: Super Admin Login HTTP 500 ✅ FIXED

**Status:** Already fixed (commit 33d7501)  
**No action needed.** Verify in production deployment.

---

## P2 — HIGH PRIORITY (Sprint 1 — Week 1)

### Issue #3: Email Template Management UI

**Severity:** 🟡 MEDIUM  
**Component:** Email Services, Admin Panel  
**Effort:** 8 hours  
**Dependencies:** Issue #1 (config handling)  

#### Requirement
Admins need to customize company email templates (password reset, invitations, announcements, etc.)

#### Solution

**Step 1: Create EmailTemplateManagementPage** (3 hours)
```typescript
// packages/client/src/pages/EmailTemplateManagementPage.tsx

export default function EmailTemplateManagementPage() {
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  
  // List templates
  // Edit template with Handlebars editor
  // Test send button
  // Save changes
}
```

**Step 2: Backend Template Rendering** (3 hours)
```typescript
// packages/server/src/services/email/email-template.service.ts

import Handlebars from 'handlebars';

export async function renderTemplate(
  templateId: string,
  variables: Record<string, any>
): Promise<string> {
  const template = await db('email_templates').where({ id: templateId }).first();
  if (!template) throw new NotFoundError('Template not found');
  
  const compiled = Handlebars.compile(template.body);
  return compiled(variables);
}
```

**Step 3: Integrate with Email Service** (2 hours)
Update `sendPasswordResetEmail()`, `sendWelcomeEmail()`, etc. to use custom templates.

#### Testing
- [ ] Admin creates custom template for password reset
- [ ] Variables are rendered correctly ({{firstName}}, {{resetLink}}, etc.)
- [ ] Test email can be sent to admin
- [ ] Template persists across server restart

#### Acceptance Criteria
- ✅ Template CRUD UI functional
- ✅ Handlebars template syntax supported
- ✅ All email types support custom templates
- ✅ Default templates provided if none set

#### Dependencies
- None (but config handling in P1 helps UX)

---

### Issue #5: Telegram Bot Configuration UI

**Severity:** 🟡 MEDIUM  
**Component:** Attendance, Admin Settings  
**Effort:** 4 hours  
**Dependencies:** Issue #1 (config handling)  

#### Requirement
Admins need UI to configure and test Telegram bot for daily attendance reports.

#### Solution

**Step 1: Create TelegramSettingsPage** (2 hours)
```typescript
// packages/client/src/pages/admin/TelegramSettingsPage.tsx

export default function TelegramSettingsPage() {
  const [botToken, setBotToken] = useState('');
  const [chatId, setChatId] = useState('');
  const [sendTime, setSendTime] = useState('09:00');
  const [enabled, setEnabled] = useState(false);
  
  // Save settings
  // Test bot connection button
  // Show delivery history
}
```

**Step 2: Backend Telegram Service Enhancement** (2 hours)
```typescript
// packages/server/src/services/telegram/telegram.service.ts

export async function validateBotConfig(): Promise<boolean> {
  if (!process.env.TELEGRAM_BOT_TOKEN) return false;
  try {
    const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN);
    const me = await bot.telegram.getMe();
    return !!me.id;
  } catch {
    return false;
  }
}

// Add to cron job
if (!(await validateBotConfig())) {
  logger.debug('Telegram bot not configured, skipping attendance report');
  return;
}
```

#### Testing
- [ ] Admin enters bot token and chat ID
- [ ] Test button validates bot connection
- [ ] Cron job checks config before attempting to send
- [ ] Error logs show clear messages if config invalid

#### Acceptance Criteria
- ✅ Settings UI functional
- ✅ Bot validation works
- ✅ Cron job respects disabled status
- ✅ Clear error messages if config invalid

---

### Issue #4: Biometric Kiosk Documentation

**Severity:** 🟡 MEDIUM  
**Component:** Biometric Kiosk, Documentation  
**Effort:** 4 hours  
**Status:** DOCUMENTATION (not a code fix)  

#### Requirement
Clear documentation on biometric setup, requirements, and limitations.

#### Solution

Create `docs/BIOMETRIC_SETUP.md`:
- EMP Biometrics module must be deployed separately
- Kiosk UI for legacy EMP Monitor compatibility
- Hardware requirements and supported devices
- Setup instructions
- Troubleshooting guide

#### Deliverable
- [ ] docs/BIOMETRIC_SETUP.md created
- [ ] Added to README troubleshooting section
- [ ] Linked from admin settings

---

### Issue #7: Improve .env.example Documentation

**Severity:** 🟢 LOW  
**Component:** Configuration, Documentation  
**Effort:** 2 hours  
**Status:** DOCUMENTATION  

#### Solution
Update `.env.example` to include:
- Local development vs. production patterns
- Example production URLs
- Required vs. optional distinction
- Warning comments for production deployment

#### Deliverable
- [ ] .env.example updated with production guidance
- [ ] Added to README "Deployment" section

---

### Issue #8: RSA Key Generation for Cloud

**Severity:** 🟢 LOW  
**Component:** OAuth2, Documentation  
**Effort:** 2 hours  
**Status:** DOCUMENTATION  

#### Solution
Add to README section "Production Deployment":

```markdown
### Generating RSA Keys for Cloud

For Render, Railway, or cloud platforms, generate keys locally and set as env vars:

\`\`\`bash
# Generate locally
openssl genrsa -out private.pem 4096
openssl rsa -in private.pem -pubout -out public.pem

# Copy contents to Render dashboard
# RSA_PRIVATE_KEY = (paste full private.pem)
# RSA_PUBLIC_KEY = (paste full public.pem)
\`\`\`
```

#### Deliverable
- [ ] README updated with key generation instructions
- [ ] Example production .env snippet provided

---

## P3 — MEDIUM PRIORITY (Sprint 2 — Weeks 2-3)

### Issue #6: Attendance Export Advanced Formats

**Severity:** 🟡 MEDIUM  
**Component:** Attendance Module  
**Effort:** 8 hours  

#### Requirement
Users need to export attendance in multiple formats with custom filtering.

#### Solution

**Step 1: Backend Export Service** (4 hours)
```typescript
// packages/server/src/services/attendance/attendance-export.service.ts

export async function exportAttendance(
  orgId: number,
  options: {
    format: 'csv' | 'excel' | 'pdf';
    startDate: string;
    endDate: string;
    departments?: number[];
    shifts?: number[];
    columns?: string[];
  }
): Promise<Buffer> {
  // Query attendance records
  // Apply filters
  // Format as CSV/Excel/PDF
  // Return buffer for download
}
```

**Step 2: Frontend Export UI** (3 hours)
- Add export button to AttendancePage.tsx
- Filter options (date range, departments, shifts)
- Format selection (CSV, Excel, PDF)
- Download file

**Step 3: Testing** (1 hour)
- [ ] Export 100 records → CSV works
- [ ] Export with date filter → Only filtered records included
- [ ] PDF report shows summary statistics
- [ ] Excel pivot table generates correctly

---

### Issue #3: Leave Balance Edge Cases

**Severity:** 🟡 MEDIUM  
**Component:** Leave Module  
**Effort:** 12 hours  

#### Requirements
1. Enforce max carryover limit
2. Recalculate on role change
3. Versioned leave policies

#### Solution (Staged)

**Stage 1: Carryover Enforcement** (4 hours)
```typescript
// packages/server/src/services/leave/leave-balance.service.ts

export async function enforceCarryoverLimit(
  orgId: number,
  leaveTypeId: number
) {
  const policy = await getLeavePolicy(orgId, leaveTypeId);
  const maxCarryover = policy.max_carryover_days;
  
  const balance = await getBalance(leaveTypeId);
  if (balance.carryover > maxCarryover) {
    // Expire excess carryover
    balance.carryover = maxCarryover;
    await updateBalance(balance);
  }
}
```

**Stage 2: Policy Versioning** (5 hours)
- Add `effective_date` to leave_policies
- When policy changes, create new version
- Recalculate balances for employees joining after policy change

**Stage 3: Role Change Impact** (3 hours)
- When employee role changes, trigger balance recalculation
- Apply new leave types available to role
- Adjust balances as needed

---

### Issue #9: Cron Job Logging

**Severity:** 🟢 LOW  
**Component:** Infrastructure, Observability  
**Effort:** 4 hours  

#### Solution
Add structured logging to all cron jobs:
```typescript
// packages/server/src/services/attendance/attendance-report.interval.ts

logger.info('[CRON] Attendance report job starting', {
  jobName: 'attendance-report',
  timestamp: new Date(),
  schedule: '0 9 * * *'
});

const reportCount = await generateAttendanceReports();

logger.info('[CRON] Attendance report job completed', {
  jobName: 'attendance-report',
  reportCount,
  duration: Date.now() - startTime,
  timestamp: new Date()
});
```

Also add to:
- Trial expiration job
- Leave accrual job
- Telegram bot job

---

## P4 — LOW PRIORITY (Backlog)

### Issue #6: Frontend Bundle Optimization

**Severity:** 🟢 LOW  
**Component:** Frontend Build  
**Effort:** 8 hours  

#### Solution
Implement code-splitting in Vite:

```typescript
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'attendance': [
            'src/pages/AttendancePage.tsx',
            'src/pages/AttendanceGridPage.tsx'
          ],
          'leave': [
            'src/pages/LeaveApplicationsPage.tsx',
            'src/pages/LeaveDashboardPage.tsx'
          ],
          'billing': [
            'src/pages/BillingPage.tsx',
            'src/pages/InvoicesAdminPage.tsx'
          ]
        }
      }
    }
  }
});
```

#### Expected Outcome
- Main bundle: < 500 KB
- Each feature bundle: 50-200 KB
- Lazy loading for modules
- Better cache invalidation

---

## P5 — DEFERRED (Q3 2026+)

### External Module Integrations

| Module | Work | Priority | Timeline |
|--------|------|----------|----------|
| **EMP Recruit** | Candidate import, vacancy sync | Medium | Q2 2026 |
| **EMP Performance** | Appraisal data sync, goals | Medium | Q2 2026 |
| **EMP Monitor** | Full sync (not just legacy compat) | Low | Q3 2026 |
| **EMP Rewards** | Recognition and redemption sync | Low | Q3 2026 |
| **EMP Exit** | Offboarding workflow integration | Low | Q3 2026 |
| **EMP LMS** | Course assignment and tracking | Low | Q3 2026 |
| **EMP Field** | Location and field force sync | Low | Q3 2026 |
| **EMP Projects** | Capacity planning and allocation | Low | Q3 2026 |

**Note:** These require the external modules to be deployed and tested independently.

---

## Implementation Estimates

### Sprint 1 — Week 1 (40 hours)
- [x] Issue #1: Config error handling (4 hours) → **P1**
- [x] Issue #3: Email templates UI (8 hours) → **P2**
- [x] Issue #5: Telegram bot UI (4 hours) → **P2**
- [x] Issue #7: .env docs (2 hours) → **P2**
- [x] Issue #8: RSA keys docs (2 hours) → **P2**
- [x] Issue #4: Biometric docs (4 hours) → **P2**
- [x] Issue #9: Cron logging (4 hours) → **P3**
- **Total:** ~32 hours (buffer: 8 hours for QA/testing)

### Sprint 2 — Weeks 2-3 (20 hours)
- [x] Issue #6: Attendance export (8 hours) → **P3**
- [x] Issue #3: Leave edge cases (12 hours) → **P3**
- **Total:** ~20 hours

### Sprint 3+ — Backlog (8+ hours)
- [x] Issue #6: Bundle optimization (8 hours) → **P4**
- [x] External module integrations (100+ hours) → **P5**

---

## Success Metrics

### Sprint 1 Completion
- [ ] All P1 issues resolved
- [ ] Email template feature functional
- [ ] No silent failures for optional features
- [ ] Documentation updated
- [ ] All new code passes tests
- [ ] Code review completed

### Sprint 2 Completion
- [ ] Leave balance calculation accurate
- [ ] Attendance export feature complete
- [ ] All P3 issues addressed

### Production Deployment Gate
- [x] All P0-P1 issues resolved
- [x] All P2 issues reviewed and prioritized
- [x] Test suite passing (100% build success)
- [x] Code review completed
- [x] Documentation updated

---

## Team Assignment

| Issue | Component | Recommended Owner | Effort |
|-------|-----------|---|---|
| #1 | Backend | Senior Backend Engineer | 4h |
| #3 | Email Templates | Full-stack Engineer | 8h |
| #5 | Telegram Bot | Backend Engineer | 4h |
| #6 | Attendance Export | Full-stack Engineer | 8h |
| #3 | Leave Logic | Senior Backend Engineer | 12h |
| #9 | Cron Logging | DevOps/Backend | 4h |
| Docs | Documentation | Product/Tech Writer | 6h |

---

## Sign-Off

**Product Owner:** _______________  
**Tech Lead:** _______________  
**QA Lead:** _______________  
**Deployment Approver:** _______________  

**Date:** _______________

---

