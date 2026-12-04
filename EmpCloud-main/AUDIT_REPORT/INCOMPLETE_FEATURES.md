# Incomplete & Partial Features Report

**Audit Date:** March 2026  
**Project:** EmpCloud HRMS  

---

## Overview

This report identifies features that are partially implemented, have incomplete business logic, or lack proper integration.

| Category | Count | Priority |
|----------|-------|----------|
| Partially Implemented | 5 | Medium |
| Missing Business Logic | 3 | Medium |
| Missing UI Integration | 4 | Low |
| External Module Dependencies | 6 | Medium |
| **TOTAL** | **18** | |

---

## A. PARTIALLY IMPLEMENTED FEATURES

### 1. Email Template Management

**Status:** Database schema exists, backend route exists, frontend incomplete  
**Priority:** MEDIUM  

#### Current State
- ✅ Database schema: `email_templates` table created (migration `077_email_templates.ts`)
- ✅ Backend: `email-template.routes.ts` with CRUD endpoints
- ❌ Frontend: No page or UI component for template management
- ❌ Integration: Email templates not wired into email sending pipeline

#### What's Needed
1. Create `EmailTemplateManagementPage.tsx` for CRUD
2. Add Handlebars/Mustache template rendering
3. Integrate template variables: `{{firstName}}`, `{{orgName}}`, `{{leaveType}}`, etc.
4. Update `email.service.ts` to use custom templates
5. Seed default templates on first run

#### Impact
- Admins cannot customize email branding/messaging
- All emails use hardcoded templates
- Multi-language email support incomplete

---

### 2. Biometric Kiosk Integration

**Status:** Legacy support for emp-monitor, actual biometric device integration incomplete  
**Priority:** MEDIUM (depends on EMP Biometrics module)  

#### Current State
- ✅ Database schema: Biometric settings tables (migrations 015, 046, 065)
- ✅ Backend: `biometric-legacy.routes.ts` for emp-monitor parity
- ⚠️ Frontend: `KioskBiometricPage.tsx` exists but requires external device
- ❌ No standalone biometric device integration
- ❌ Requires EMP Biometrics module to be deployed

#### What's Needed (EMP Biometrics module)
1. Device enrollment workflow
2. Face recognition integration
3. QR-code based attendance
4. Device management dashboard
5. Liveness detection configuration

#### Impact
- Organizations without EMP Biometrics can still use standard check-in/out
- Biometric attendance unavailable until EMP Biometrics module is deployed

#### Note
This is expected — biometric is a separate paid module that hasn't been released yet.

---

### 3. Attendance Export

**Status:** Route and service partially implemented, format options missing  
**Priority:** MEDIUM  

#### Current State
- ✅ Database: Attendance records fully stored
- ✅ Backend: `attendance.routes.ts` has export endpoint
- ⚠️ Frontend: Export button exists but limited format support
- ❌ Missing formats: Excel pivot tables, PDF reports, custom date ranges

#### What's Needed
1. Multiple export formats (Excel, CSV, PDF)
2. Advanced filtering (date range, department, shift, status)
3. Customizable columns
4. Summary/pivot table reports
5. Email delivery option for large exports

#### Impact
- Users must export via backend API directly
- No advanced reporting capabilities
- Large attendance exports may timeout

---

### 4. Telegram Attendance Bot

**Status:** Service exists, configuration incomplete, feature-flagging missing  
**Priority:** MEDIUM  

#### Current State
- ✅ Database: Telegram settings table (migration `101_attendance_telegram_settings.ts`)
- ✅ Backend: `telegram.service.ts` for sending daily reports
- ⚠️ Cron job registered but no feature-flag check
- ❌ No configuration UI for bot token/chat setup
- ❌ No validation that bot is properly configured

#### What's Needed
1. Admin UI to configure Telegram bot token
2. Chat ID configuration
3. Delivery time settings
4. Feature-flag check before cron execution
5. Error alerting if bot token invalid

#### Impact
- Telegram bot won't work unless manually configured via database
- No visibility into bot configuration status
- Cron failures not logged/alerted

---

### 5. AI Assistant Multi-Provider Support

**Status:** Partially working, missing fallback logic  
**Priority:** MEDIUM  

#### Current State
- ✅ OpenAI support: `OPENAI_API_KEY` working
- ✅ Anthropic support: `ASSISTANT_ANTHROPIC_API_KEY` configuration exists
- ✅ Gemini support: `ASSISTANT_GEMINI_API_KEY` configuration exists
- ⚠️ No provider fallback if primary is unavailable
- ❌ No automatic retry logic
- ❌ No cost tracking across providers

#### What's Needed
1. Provider availability check on startup
2. Fallback to secondary provider if primary fails
3. Per-user provider preference
4. Cost tracking dashboard
5. Rate limiting per provider
6. Automatic retry with exponential backoff

#### Impact
- If `OPENAI_API_KEY` is set but API is down, no fallback to Gemini
- Failed requests timeout without retry
- Cost per organization not tracked

---

## B. MISSING BUSINESS LOGIC

### 1. Leave Balance Accrual Edge Cases

**Status:** Core accrual works, edge cases incomplete  
**Priority:** MEDIUM  

#### Current State
- ✅ Basic accrual: Monthly/yearly balance calculation works
- ✅ Probation restrictions: Can prevent leave during probation
- ✓ Mid-year joining: Accrual adjusted for joining date
- ❌ **Job role change impact:** Balance not recalculated if role changes
- ❌ **Org policy changes:** New policy doesn't apply retroactively
- ❌ **Reversal logic:** No mechanism to reverse accidental approvals
- ❌ **Carry-over limits:** Max carryover not enforced across years

#### What's Needed
1. Recalculate balance on job role change
2. Versioned leave policies with effective dates
3. Leave reversal workflow
4. Carryover enforcement
5. Proration for mid-year role changes

#### Impact
- Leave balances may be incorrect if policy/role changes
- No way to fix erroneous approvals
- Potential for unlimited carryover

---

### 2. Attendance Regularization Approval Hierarchy

**Status:** Basic approval exists, manager hierarchy incomplete  
**Priority:** MEDIUM  

#### Current State
- ✅ HR can approve regularizations
- ✅ Manager can approve for direct reports
- ❌ **Multi-level approval chain:** Not enforced
- ❌ **Escalation:** No automatic escalation if first approval pending
- ❌ **SLA tracking:** No deadline for approval
- ❌ **Delegation:** Manager cannot delegate approval authority

#### What's Needed
1. Configurable approval chain
2. Automatic escalation after X days
3. Approval SLA tracking and alerts
4. Manager delegation workflow
5. Approval history/audit trail

#### Impact
- Regularizations can get stuck in approval limbo
- No accountability for approvers
- No escalation path for urgent requests

---

### 3. Probation Extension Logic

**Status:** Extension date can be set, but no auto-confirmation or business rules  
**Priority:** MEDIUM  

#### Current State
- ✅ HR can extend probation date
- ⚠️ No max extension limit
- ❌ **Auto-confirmation:** Employee not automatically confirmed if extension period passes
- ❌ **Multi-extension limit:** No rule preventing unlimited extensions
- ❌ **Performance basis:** No link to performance reviews
- ❌ **Notification:** No notification to employee about extension

#### What's Needed
1. Max extension limit (e.g., 2 extensions max)
2. Auto-confirm if no extension before end date
3. Performance review link
4. Email notification to employee
5. Extension reason tracking

#### Impact
- Employees can be indefinitely in probation status
- No feedback on why probation is extended
- Potential compliance issues

---

## C. MISSING UI INTEGRATION

### 1. API Keys Page

**Status:** Backend service exists, frontend page incomplete  
**Priority:** LOW  

#### Current State
- ✅ Database: `api_keys` table exists
- ✅ Backend: `api-key.routes.ts` with full CRUD
- ❌ Frontend: No UI component for key management
- ❌ No ability to generate/revoke keys from UI

#### What's Needed
1. Create API keys management page
2. Generate new key button
3. Copy key to clipboard
4. Revoke key button
5. Key creation date and last used timestamp display

#### Impact
- Users must generate API keys via manual API calls
- No self-service key management

---

### 2. Custom Fields Builder (Partial)

**Status:** Service exists, UI needs enhancement  
**Priority:** LOW  

#### Current State
- ✅ Database: `custom_fields` table
- ✅ Backend: `custom-field.routes.ts` CRUD
- ⚠️ Frontend: Page exists but limited field types
- ❌ Conditional field logic incomplete
- ❌ No field dependency management

#### What's Needed
1. More field types (date, file, dropdown with lookup)
2. Conditional visibility based on other fields
3. Field dependency management
4. Custom validation rules
5. Field grouping/organization

#### Impact
- Organizations limited to basic custom fields
- Cannot create complex data models

---

### 3. Organization Comments (Super Admin)

**Status:** Database exists, UI missing  
**Priority:** LOW  

#### Current State
- ✅ Database: `organization_comments` table (migration `102_organization_comments.ts`)
- ✅ Backend: Service likely exists but no route
- ❌ Frontend: No UI for super admin to add comments

#### What's Needed
1. Comments section in org detail page (super admin only)
2. Add/edit/delete comment functionality
3. Timestamp and author tracking
4. Rich text editor

#### Impact
- Super admins cannot track org-specific notes (billing arrangements, churn risk, etc.)
- No visibility into support context

---

### 4. Module Pricing/Metering Dashboard

**Status:** Pricing data exists, dashboard incomplete  
**Priority:** LOW  

#### Current State
- ✅ Database: `plans`, `pricing_tiers` tables
- ✅ Backend: `pricing.ts` calculation logic
- ⚠️ Frontend: Pricing pages exist but metering not shown
- ❌ No real-time usage dashboard
- ❌ No cost projection

#### What's Needed
1. Real-time usage dashboard (seats, storage, API calls)
2. Cost projection for next billing cycle
3. Usage alerts if approaching limit
4. Detailed usage breakdown by module

#### Impact
- Organizations cannot track their usage
- Surprise billing if limits exceeded

---

## D. EXTERNAL MODULE DEPENDENCIES

### 1. EMP Payroll Integration

**Status:** OAuth2 SSO working, data sync partially implemented  
**Priority:** MEDIUM  

#### Current State
- ✅ SSO: Module can authenticate via EmpCloud OAuth2
- ✅ Attendance/Leave proxy: Payroll fetches attendance/leave from EmpCloud API
- ⚠️ Salary structure: Some data synced but incomplete
- ❌ Payroll run sync: No bidirectional sync of payroll results back to EmpCloud
- ❌ Deduction tracking: Deductions not reflected in leave/attendance

#### What's Needed
1. Complete salary structure sync
2. Payroll run results back to EmpCloud
3. Deduction integration with attendance/leave
4. Webhook handling for payroll events
5. Reconciliation dashboard

#### Impact
- Attendance and leave data are source of truth, but payroll changes don't sync back
- No unified view of deductions and balances

---

### 2. EMP Recruit Integration

**Status:** Module registered, no active integration  
**Priority:** MEDIUM  

#### Current State
- ✅ Module registry entry exists
- ✅ SSO configured
- ❌ No data sync
- ❌ No candidate import to employee
- ❌ No vacancy synchronization

#### What's Needed
1. Candidate import workflow
2. Auto-create employee on hire
3. Sync org structure to recruitment team
4. Vacancy synchronization

#### Impact
- Recruitment and HR data are separate
- Manual data entry for new hires

---

### 3. EMP Monitor Integration

**Status:** Biometric legacy support exists, full integration incomplete  
**Priority:** MEDIUM (Optional - for existing Monitor users)  

#### Current State
- ✅ Legacy biometric endpoints for backward compat
- ⚠️ Attendance data can be sent to Monitor
- ❌ Real-time biometric feed incomplete
- ❌ Location tracking not fully integrated
- ❌ Productivity tracking not integrated

#### What's Needed
1. Real-time desktop monitoring sync
2. Location tracking integration
3. Productivity metrics import
4. Webhook for monitor events

#### Impact
- Organizations using Monitor must maintain separate systems
- No unified employee visibility

---

### 4. EMP Performance Integration

**Status:** Module registered, no active integration  
**Priority:** MEDIUM  

#### Current State
- ✅ Module registry entry
- ✅ SSO configured
- ❌ No goal sync
- ❌ No appraisal data import
- ❌ No performance-based leave/probation links

#### What's Needed
1. Goal and appraisal sync
2. Performance-based probation decisions
3. Performance data import for analytics

#### Impact
- Performance management happens in separate module
- No link to HR decisions

---

### 5. EMP Projects Integration

**Status:** Module registered, no active integration  
**Priority:** LOW  

#### Current State
- ✅ Module registry entry
- ✅ SSO configured
- ❌ No task assignment visibility
- ❌ No project-based allocation tracking
- ❌ No capacity planning

#### What's Needed
1. Project/task sync
2. Employee allocation tracking
3. Workload analytics

#### Impact
- HR cannot see project allocations
- Capacity planning missing

---

### 6. EMP Recruit, Rewards, Exit, LMS, Field

**Status:** Module registered, no active integration  
**Priority:** LOW/MEDIUM (varies by module)  

#### Current State
For all these modules:
- ✅ Module registry entry
- ✅ SSO configured
- ❌ No business data sync
- ❌ No workflows between modules

#### What's Needed Per Module
- **Recruit:** Candidate import, vacancy sync, offer letter integration
- **Rewards:** Recognition sync, reward redemption tracking
- **Exit:** Offboarding checklist, final settlement integration
- **LMS:** Course assignment, completion tracking, skill mapping
- **Field:** Location tracking, field force efficiency metrics

#### Impact
- These modules work in isolation
- No unified HR data ecosystem

---

## E. FEATURE COMPLETENESS MATRIX

| Feature | Frontend | Backend | Database | Integration | Full? |
|---------|----------|---------|----------|---|---|
| Employee Management | ✅ | ✅ | ✅ | N/A | ✅ YES |
| Attendance | ✅ | ✅ | ✅ | Partial | ⚠️ PARTIAL |
| Leave | ✅ | ✅ | ✅ | Partial | ⚠️ PARTIAL |
| Documents | ✅ | ✅ | ✅ | N/A | ✅ YES |
| Billing/Subscriptions | ✅ | ✅ | ✅ | Proxy | ✅ YES |
| Email Templates | ❌ | ✅ | ✅ | No | ❌ NO |
| Biometric | ⚠️ | ⚠️ | ✅ | External | ❌ NO |
| Telegram Bot | ❌ | ⚠️ | ✅ | No | ❌ NO |
| AI Assistant | ✅ | ⚠️ | ✅ | Conditional | ⚠️ PARTIAL |
| API Keys | ❌ | ✅ | ✅ | N/A | ❌ NO |
| Custom Fields | ⚠️ | ✅ | ✅ | N/A | ⚠️ PARTIAL |
| Payroll Sync | N/A | ⚠️ | N/A | Partial | ⚠️ PARTIAL |

---

## Prioritized Completion Checklist

### 🔴 CRITICAL (Affects Core HR Operations)
- [ ] Leave balance edge cases (carry-over limits, policy versioning)
- [ ] Probation extension auto-confirmation logic
- [ ] Attendance regularization SLA and escalation

### 🟠 HIGH (Improves User Experience)
- [ ] Email template management (UI + integration)
- [ ] API keys management UI
- [ ] Telegram bot configuration UI
- [ ] AI assistant fallback providers

### 🟡 MEDIUM (Nice-to-Have)
- [ ] Custom fields advanced types (date, file, conditional)
- [ ] Organization comments UI
- [ ] Attendance export advanced formats
- [ ] Module pricing dashboard

### 🟢 LOW (Dependent on External Modules)
- [ ] EMP Recruit full integration
- [ ] EMP Performance appraisal sync
- [ ] EMP Monitor productivity tracking
- [ ] EMP Projects capacity planning

---

## Recommendation

**Current State:** EmpCloud is production-ready for core HRMS. External modules should be completed incrementally.

**Suggested Roadmap:**
1. **Sprint 1:** Email templates, API keys UI, Telegram bot UI (improves immediate UX)
2. **Sprint 2:** Leave edge cases, attendance export, probation logic (improves data correctness)
3. **Sprint 3:** EMP Payroll full sync, EMP Recruit integration (ecosystem expansion)
4. **Sprint 4+:** Remaining modules as business priorities dictate

---

