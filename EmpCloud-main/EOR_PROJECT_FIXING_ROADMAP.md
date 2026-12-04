# EOR PROJECT FIXING ROADMAP

**Prepared:** March 2026  
**Based On:** Complete Functionality Audit  
**Timeline:** 3 weeks to production-ready  

---

## OVERVIEW

This roadmap organizes all identified issues and fixes in dependency order.

**Total Issues:** 14  
**Critical (P0):** 4  
**High (P1):** 2  
**Medium (P2):** 5  
**Low (P3):** 3

---

## PHASE 1: CRITICAL FIXES (Week 1)

**Timeline:** 3-5 days  
**Effort:** 16 hours  
**Blocker:** YES - Must complete before any deployment

---

### ISSUE #P0-1: Missing BILLING_API_KEY

**Type:** Environment Configuration  
**Severity:** 🔴 CRITICAL  
**Impact:** Billing module completely non-functional  

**Current State:**
- Billing API calls fail with authentication error
- Subscriptions cannot be created
- Payment processing broken
- Error occurs silently or with generic messages

**Affected Components:**
- `packages/server/src/services/billing/billing-integration.service.ts`
- API endpoint: `/api/v1/billing/*`
- Database: `org_subscriptions` (reads only, writes fail)

**Root Cause:**
```typescript
// In billing-integration.service.ts
const apiKey = process.env.BILLING_API_KEY;
// This is undefined, causing authentication failures
```

**How to Fix:**

1. **Get the API Key:**
   - Contact EMP Billing deployment team
   - Or generate in EMP Billing admin panel
   - Format: Typically `sk_live_xxx` or `sk_test_xxx`

2. **Configure in Environment:**
   ```env
   BILLING_API_KEY=sk_test_xxxxxxxxxxxxx
   ```

3. **Add to .env.example:**
   ```env
   # EMP Billing Integration
   BILLING_API_KEY=sk_test_xxxxxxxxxxxxx
   ```

4. **Document in README:**
   Add section: "Billing Module Setup" explaining:
   - How to obtain API key from EMP Billing
   - Where to set it in environment
   - What happens if missing

**Verification After Fix:**
```bash
# Test billing endpoint
curl -X GET http://localhost:3000/api/v1/billing/invoices \
  -H "Authorization: Bearer <token>"
# Should return: invoices list (not 500 error)

# Test subscription creation
curl -X POST http://localhost:3000/api/v1/subscriptions \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"module_id": 1, "seats": 10}'
# Should return: subscription object (not authentication error)
```

**Files to Modify:**
- `.env` — Add BILLING_API_KEY
- `.env.example` — Document variable
- `README.md` — Add setup instructions

**Dependencies:** None (independent fix)

**Risk:** LOW (simple configuration)

---

### ISSUE #P0-2: Missing INTERNAL_SERVICE_SECRET

**Type:** Environment Configuration  
**Severity:** 🔴 CRITICAL  
**Impact:** Inter-module communication broken  

**Current State:**
- EMP Cloud cannot authenticate requests to other modules
- Module webhooks fail authentication
- Cross-module data sync fails
- External module integrations broken

**Affected Components:**
- `packages/server/src/services/module/module-webhook.service.ts`
- Module-to-module communication
- Webhook handlers for Payroll, Recruit, etc.

**Root Cause:**
```typescript
// In module-webhook.service.ts
const secret = process.env.INTERNAL_SERVICE_SECRET;
if (!secret) {
  // Rejects all inter-module requests
}
```

**How to Fix:**

1. **Generate Secret:**
   ```bash
   # Option 1: Random string
   openssl rand -hex 32
   # Output: a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z
   
   # Option 2: Using Node.js
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

2. **Configure in Environment:**
   ```env
   INTERNAL_SERVICE_SECRET=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z
   ```

3. **Document in .env.example:**
   ```env
   # Inter-Module Communication Secret (shared by all modules)
   INTERNAL_SERVICE_SECRET=your-generated-secret-here
   ```

4. **Configure Same Secret in All Modules:**
   - EMP Cloud: Set to generated value
   - EMP Payroll: Set to same value
   - EMP Recruit: Set to same value
   - EMP Monitor: Set to same value
   - All other modules: Set to same value

**Verification After Fix:**
```bash
# Test webhook reception
# EMP Payroll sends webhook to EMP Cloud with secret in header
curl -X POST http://localhost:3000/api/v1/webhooks/module \
  -H "X-Service-Secret: a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z" \
  -H "Content-Type: application/json" \
  -d '{"event": "attendance_updated", "data": {}}'
# Should return: 200 OK (not 401 Unauthorized)
```

**Files to Modify:**
- `.env` — Add INTERNAL_SERVICE_SECRET
- `.env.example` — Document variable
- `README.md` — Add "Module Integration" section

**Dependencies:** Requires all other modules to also have same secret

**Risk:** MEDIUM (requires coordination across modules)

---

### ISSUE #P0-3: Missing RSA Keys (Cloud Deployment)

**Type:** Environment Configuration  
**Severity:** 🔴 CRITICAL (for cloud, not local)  
**Impact:** JWT signing fails on Render/Railway, authentication broken  

**Current State:**
- Local dev uses file paths: `./keys/private.pem` and `./keys/public.pem`
- Cloud deployment expects env variables: `RSA_PRIVATE_KEY` and `RSA_PUBLIC_KEY`
- If not set, authentication fails with "RSA private key not loaded"

**Affected Components:**
- `packages/server/src/services/oauth/oauth.service.ts`
- JWT token generation
- Token validation

**Root Cause:**
```typescript
// In oauth.service.ts
const privateKey = process.env.RSA_PRIVATE_KEY || 
  fs.readFileSync(process.env.RSA_PRIVATE_KEY_PATH, 'utf-8');
// If using cloud (no file system), must have env variable
```

**How to Fix (Local Development):**

Already have files at `packages/server/keys/private.pem` and `packages/server/keys/public.pem`.

Verify they exist:
```bash
ls -la packages/server/keys/
# Should show: private.pem, public.pem
```

If missing, generate:
```bash
cd packages/server
pnpm generate-keys
```

**How to Fix (Cloud Deployment - Render/Railway):**

1. **Generate Keys Locally (if not already done):**
   ```bash
   cd packages/server
   pnpm generate-keys
   # Generates: keys/private.pem and keys/public.pem
   ```

2. **Read Private Key:**
   ```bash
   cat packages/server/keys/private.pem
   # Copy entire output (including BEGIN/END lines)
   ```

3. **Read Public Key:**
   ```bash
   cat packages/server/keys/public.pem
   # Copy entire output
   ```

4. **Set in Render/Railway Dashboard:**
   - Go to environment variables section
   - Set `RSA_PRIVATE_KEY` = (paste entire private.pem content)
   - Set `RSA_PUBLIC_KEY` = (paste entire public.pem content)
   - Deploy

**Example RSA Key Format:**
```
RSA_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----
MIIEvQIBADANBgkqhkiG9w0BAQE...
...many lines...
-----END PRIVATE KEY-----

RSA_PUBLIC_KEY=-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAA...
...many lines...
-----END PUBLIC KEY-----
```

**Verification After Fix:**
```bash
# Test JWT generation
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password"}'
# Should return: tokens (not "RSA key not loaded" error)
```

**Files to Modify:**
- `.env` (cloud) — Add RSA_PRIVATE_KEY and RSA_PUBLIC_KEY
- `.env.example` — Add comments explaining cloud vs. local

**Dependencies:** None

**Risk:** HIGH if keys are lost or mishandled

---

### ISSUE #P0-4: .env.example Incomplete

**Type:** Documentation  
**Severity:** 🔴 CRITICAL  
**Impact:** New deployments lack critical variables  

**Current State:**
- `.env.example` exists but missing 4 critical variables:
  - BILLING_API_KEY
  - INTERNAL_SERVICE_SECRET
  - RSA_PRIVATE_KEY
  - RSA_PUBLIC_KEY

**Root Cause:**
`.env.example` created for local dev, not updated for production setup.

**How to Fix:**

1. **Open `.env.example`**

2. **Add Billing Section (after current EMAIL section):**
   ```env
   # ---- Billing Integration ----
   # Required: API key from EMP Billing deployment
   # This authenticates EmpCloud to make calls to EMP Billing API
   BILLING_API_KEY=sk_test_xxxxxxxxxxxxx
   BILLING_MODULE_URL=http://localhost:4001
   ```

3. **Add Inter-Module Communication (after Billing):**
   ```env
   # ---- Inter-Module Communication ----
   # Required: Shared secret for authenticating requests between modules
   # Must be same value across all modules (EmpCloud, Payroll, Recruit, etc.)
   # Generate with: openssl rand -hex 32
   INTERNAL_SERVICE_SECRET=xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   ```

4. **Add RSA Keys Section (after OAuth section):**
   ```env
   # ---- OAuth2 RSA Keys (Cloud Deployment) ----
   # For local development: keys are loaded from ./keys/private.pem and ./keys/public.pem
   # For cloud deployment (Render, Railway): Set these environment variables
   # Generate with: cd packages/server && pnpm generate-keys
   # Then paste entire PEM content (including BEGIN/END lines)
   RSA_PRIVATE_KEY=
   RSA_PUBLIC_KEY=
   ```

5. **Add Deployment Instructions Comment:**
   ```env
   # =============================================================================
   # DEPLOYMENT NOTES:
   # 
   # For Local Development:
   #   1. Copy .env.example to .env
   #   2. Update DB_HOST, DB_USER, DB_PASSWORD (use docker-compose defaults)
   #   3. Leave RSA_PRIVATE_KEY_PATH and RSA_PUBLIC_KEY_PATH as-is
   #   4. Run: pnpm migrate && pnpm generate-keys
   #
   # For Cloud Deployment (Render, Railway):
   #   1. Set all REQUIRED variables above
   #   2. Set RSA_PRIVATE_KEY and RSA_PUBLIC_KEY (read from local keys/)
   #   3. Use cloud provider's secret management (not in .env file)
   #   4. Run migrations via deployment script
   #
   # =============================================================================
   ```

**Files to Modify:**
- `.env.example` — Add all missing variables and documentation

**Dependencies:** None (documentation only)

**Risk:** LOW

---

## PHASE 2: HIGH-PRIORITY FIXES (Week 2)

**Timeline:** 5-7 days  
**Effort:** 24 hours  
**Blocker:** YES - Must complete before production launch

---

### ISSUE #P1-1: Configuration Error Handling

**Type:** Backend Logic + Frontend UI  
**Severity:** 🟠 HIGH  
**Impact:** Features fail silently, user confusion  

**Current State:**
- If OPENAI_API_KEY missing, assistant.service throws error
- If SENDGRID_API_KEY and SMTP_HOST both missing, emails silently fail
- Frontend shows indefinite loading spinner
- No user-facing error message

**Affected Components:**
- `packages/server/src/services/assistant/assistant.service.ts`
- `packages/server/src/services/email/email.service.ts`
- `packages/client/src/pages/AssistantPage.tsx`
- `packages/client/src/pages/BillingPage.tsx` (email notifications)

**Root Cause:**
No feature availability checking. Code assumes features are configured.

**Solution:**

**Step 1: Backend Feature Detection (2 hours)**

Create new utility file:
```typescript
// packages/server/src/utils/feature-flags.ts

export function isAIConfigured(): boolean {
  return !!(
    process.env.OPENAI_API_KEY ||
    process.env.ASSISTANT_ANTHROPIC_API_KEY ||
    process.env.ASSISTANT_GEMINI_API_KEY
  );
}

export function getConfiguredAIProvider(): string {
  if (process.env.OPENAI_API_KEY) return 'openai';
  if (process.env.ASSISTANT_ANTHROPIC_API_KEY) return 'anthropic';
  if (process.env.ASSISTANT_GEMINI_API_KEY) return 'gemini';
  return 'none';
}

export function isEmailConfigured(): boolean {
  return !!(process.env.SENDGRID_API_KEY || process.env.SMTP_HOST);
}

export function getConfiguredEmailProvider(): string {
  if (process.env.SENDGRID_API_KEY) return 'sendgrid';
  if (process.env.SMTP_HOST) return 'smtp';
  return 'none';
}
```

**Step 2: Modify Assistant Service (3 hours)**

Update `packages/server/src/services/assistant/assistant.service.ts`:

```typescript
import { isAIConfigured } from '../../utils/feature-flags';

export async function queryAssistant(...) {
  if (!isAIConfigured()) {
    throw new ConfigurationError(
      'AI Assistant is not configured. ' +
      'Set OPENAI_API_KEY, ASSISTANT_ANTHROPIC_API_KEY, or ASSISTANT_GEMINI_API_KEY'
    );
  }
  // ... rest of logic
}
```

**Step 3: Modify Email Service (2 hours)**

Update `packages/server/src/services/email/email.service.ts`:

```typescript
import { isEmailConfigured, getConfiguredEmailProvider } from '../../utils/feature-flags';

export async function sendEmail(...) {
  const provider = getConfiguredEmailProvider();
  
  if (provider === 'none') {
    logger.warn(
      '[EMAIL] No email provider configured. ' +
      'Emails being logged to console only. ' +
      'Configure SENDGRID_API_KEY or SMTP_HOST for production.'
    );
    return; // Skip sending
  }
  
  // ... rest of logic
}

// On service initialization:
export function initializeEmailService() {
  if (!isEmailConfigured()) {
    logger.warn(
      '[STARTUP] Email provider not configured. ' +
      'Email functionality disabled.'
    );
  }
}
```

**Step 4: Frontend Error Boundary (3 hours)**

Update `packages/client/src/pages/AssistantPage.tsx`:

```typescript
import { useState, useEffect } from 'react';

export default function AssistantPage() {
  const [isConfigured, setIsConfigured] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if AI is configured
    fetch('/api/v1/admin/features/status')
      .then(res => res.json())
      .then(data => {
        if (!data.features.ai_configured) {
          setIsConfigured(false);
        }
      })
      .catch(err => console.error(err))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <LoadingSpinner />;
  
  if (!isConfigured) {
    return (
      <div className="p-6 bg-yellow-50 border border-yellow-200 rounded">
        <h2 className="text-lg font-semibold text-yellow-900">
          AI Assistant Not Configured
        </h2>
        <p className="text-yellow-700">
          The AI Assistant requires an API key from OpenAI, Anthropic, or Google Gemini.
          Please contact your administrator.
        </p>
      </div>
    );
  }

  return (
    // ... rest of component
  );
}
```

**Step 5: Add Status Endpoint (2 hours)**

Create new admin endpoint in `packages/server/src/api/routes/admin.routes.ts`:

```typescript
router.get('/features/status', authenticate, requirePermission('admin'), async (req, res) => {
  try {
    const status = {
      features: {
        ai_configured: isAIConfigured(),
        email_configured: isEmailConfigured(),
        billing_configured: !!process.env.BILLING_API_KEY,
        storage_configured: !!process.env.STORAGE_PROVIDER,
      },
      providers: {
        ai: getConfiguredAIProvider(),
        email: getConfiguredEmailProvider(),
      },
    };
    sendSuccess(res, status);
  } catch (err) {
    next(err);
  }
});
```

**Files to Modify:**
- Create: `packages/server/src/utils/feature-flags.ts`
- Update: `packages/server/src/services/assistant/assistant.service.ts`
- Update: `packages/server/src/services/email/email.service.ts`
- Update: `packages/server/src/api/routes/admin.routes.ts`
- Update: `packages/client/src/pages/AssistantPage.tsx`
- Update: `packages/client/src/pages/BillingPage.tsx`

**Testing After Fix:**
```bash
# Test without API keys
unset OPENAI_API_KEY ASSISTANT_ANTHROPIC_API_KEY ASSISTANT_GEMINI_API_KEY
curl -X POST http://localhost:3000/api/v1/assistant/query \
  -H "Authorization: Bearer <token>" \
  -d '{"query": "test"}'
# Should return: 500 with ConfigurationError message (not cryptic error)

# Check feature status
curl -X GET http://localhost:3000/api/v1/admin/features/status \
  -H "Authorization: Bearer <admin-token>"
# Should return: { features: { ai_configured: false, ... } }
```

**Timeline:** 12 hours  
**Dependencies:** .env properly configured (P0-1 to P0-4)

---

### ISSUE #P1-2: Email Template Management UI

**Type:** Frontend + Backend Integration  
**Severity:** 🟠 HIGH  
**Impact:** Admins cannot customize email templates  

**Current State:**
- Backend API exists: `/api/v1/email-templates/*`
- Database table exists: `email_templates`
- Frontend UI missing

**Root Cause:**
Feature was added to backend but frontend integration not completed.

**Solution:**

**Step 1: Create Email Template Management Page (4 hours)**

Create `packages/client/src/pages/EmailTemplateManagementPage.tsx`:

```typescript
import { useState, useEffect } from 'react';
import { Button } from '@radix-ui/react-button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Table } from '@/components/ui/table';

export default function EmailTemplateManagementPage() {
  const [templates, setTemplates] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [formData, setFormData] = useState({
    subject: '',
    body: '',
    variables: '', // Comma-separated: {{firstName}}, {{resetLink}}
  });
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const response = await fetch('/api/v1/email-templates', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
      });
      const data = await response.json();
      setTemplates(data.data || []);
    } catch (error) {
      console.error('Failed to fetch templates:', error);
      setMessage('Error loading templates');
    }
  };

  const handleSelect = (template) => {
    setSelectedId(template.id);
    setFormData({
      subject: template.subject || '',
      body: template.body || '',
      variables: template.variables || '',
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const method = selectedId ? 'PUT' : 'POST';
      const url = selectedId 
        ? `/api/v1/email-templates/${selectedId}`
        : '/api/v1/email-templates';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setMessage('Template saved successfully');
        await fetchTemplates();
        setFormData({ subject: '', body: '', variables: '' });
        setSelectedId(null);
      } else {
        setMessage('Error saving template');
      }
    } catch (error) {
      console.error('Failed to save template:', error);
      setMessage('Error saving template');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Email Templates</h1>

      {message && (
        <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded">
          {message}
        </div>
      )}

      <div className="grid grid-cols-2 gap-6">
        {/* Template List */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Templates</h2>
          <Table>
            <tbody>
              {templates.map((template) => (
                <tr
                  key={template.id}
                  onClick={() => handleSelect(template)}
                  className={`cursor-pointer p-3 border-b ${
                    selectedId === template.id ? 'bg-blue-50' : ''
                  }`}
                >
                  <td>{template.name}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>

        {/* Template Editor */}
        <div>
          <h2 className="text-xl font-semibold mb-4">
            {selectedId ? 'Edit Template' : 'New Template'}
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Subject</label>
              <Input
                value={formData.subject}
                onChange={(e) =>
                  setFormData({ ...formData, subject: e.target.value })
                }
                placeholder="e.g., Password Reset Request"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Body</label>
              <Textarea
                value={formData.body}
                onChange={(e) =>
                  setFormData({ ...formData, body: e.target.value })
                }
                placeholder="Use variables like {{firstName}}, {{resetLink}}"
                rows={8}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Variables</label>
              <Input
                value={formData.variables}
                onChange={(e) =>
                  setFormData({ ...formData, variables: e.target.value })
                }
                placeholder="{{firstName}}, {{resetLink}}, {{email}}"
              />
              <p className="text-sm text-gray-500 mt-1">
                Comma-separated list of available variables
              </p>
            </div>

            <Button
              onClick={handleSave}
              disabled={isSaving || !formData.subject || !formData.body}
            >
              {isSaving ? 'Saving...' : 'Save Template'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
```

**Step 2: Add Route to Navigation (1 hour)**

Update `packages/client/src/components/Navigation.tsx` or similar:

```typescript
// Add to admin menu
{
  label: 'Email Templates',
  path: '/admin/email-templates',
  icon: 'mail',
  permission: 'admin:manage'
}
```

**Step 3: Add Route Configuration (1 hour)**

Update router/pages configuration:

```typescript
// In your router setup
import EmailTemplateManagementPage from '@/pages/EmailTemplateManagementPage';

{
  path: '/admin/email-templates',
  element: <EmailTemplateManagementPage />,
  meta: { requireAuth: true, permission: 'admin:manage' }
}
```

**Step 4: Integrate with Email Service (3 hours)**

Update `packages/server/src/services/email/email.service.ts`:

```typescript
import Handlebars from 'handlebars';

export async function sendPasswordResetEmail(email: string, resetLink: string) {
  const template = await getTemplate('password_reset');
  
  if (!template) {
    // Fallback to default
    return sendDefaultPasswordResetEmail(email, resetLink);
  }

  const compiledSubject = Handlebars.compile(template.subject);
  const compiledBody = Handlebars.compile(template.body);

  const subject = compiledSubject({ email });
  const body = compiledBody({ email, resetLink });

  await mailTransport.send({ to: email, subject, html: body });
}
```

**Files to Modify:**
- Create: `packages/client/src/pages/EmailTemplateManagementPage.tsx`
- Update: `packages/client/src/components/Navigation.tsx`
- Update: `packages/client/src/router.tsx` or similar
- Update: `packages/server/src/services/email/email.service.ts`

**Testing After Fix:**
```bash
# Test UI loads
curl http://localhost:5173/admin/email-templates
# Should load template management page (not 404)

# Test API
curl -X GET http://localhost:3000/api/v1/email-templates \
  -H "Authorization: Bearer <admin-token>"
# Should return: list of templates

# Test rendering
# Check in email sending code that templates are used
```

**Timeline:** 9 hours  
**Dependencies:** P1-1 (Email configuration checking)

---

## PHASE 3: MEDIUM-PRIORITY FIXES (Week 3)

**Timeline:** 5-7 days  
**Effort:** 20 hours  
**Blocker:** NO - Can launch without these

---

### ISSUE #P2-1: Leave Balance Edge Cases

**Type:** Backend Business Logic  
**Severity:** 🟡 MEDIUM  
**Impact:** Potential incorrect balances in complex scenarios  

**Affected Components:**
- `packages/server/src/services/leave/leave-balance.service.ts`
- Leave policy configuration
- Role change handling

**Changes Needed:**

1. **Add Carryover Limit Enforcement (3 hours)**
   ```typescript
   export async function enforceCarryoverLimit(
     orgId: number,
     leaveTypeId: number
   ) {
     const policy = await getLeavePolicy(orgId, leaveTypeId);
     const maxCarryover = policy.max_carryover_days;
     
     const balance = await getBalance(leaveTypeId);
     if (balance.carryover > maxCarryover) {
       balance.carryover = maxCarryover;
       await updateBalance(balance);
     }
   }
   ```

2. **Add Recalculation on Role Change (4 hours)**
   - Hook into employee role change event
   - Recalculate leave balances
   - Apply new leave types available to role

3. **Add Policy Versioning (5 hours)**
   - Add `effective_date` to leave_policies table
   - Create new policy version on change
   - Recalculate balances for employees joining after policy change

---

### ISSUE #P2-2: Advanced Attendance Export

**Type:** Backend Feature Enhancement  
**Severity:** 🟡 MEDIUM  
**Impact:** Limited reporting capabilities  

**Changes Needed:**

1. **Create Export Service (4 hours)**
   ```typescript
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
   ): Promise<Buffer>
   ```

2. **Add Multiple Formats Support (3 hours)**
   - CSV export (already exists)
   - Excel pivot tables
   - PDF reports with charts

3. **Add Advanced Filtering (2 hours)**
   - Date range filtering
   - Department filtering
   - Shift filtering
   - Custom column selection

---

### ISSUE #P2-3: Telegram Bot Configuration UI

**Type:** Frontend UI + Backend Validation  
**Severity:** 🟡 MEDIUM  
**Impact:** Cannot configure Telegram without database access  

**Solution:** Similar to Email Templates
- Create TelegramSettingsPage.tsx
- Add validation endpoint
- Test bot token on save

---

## DEPENDENCY GRAPH

```
P0-1 (BILLING_API_KEY)
↓
├─→ P1-1 (Config error handling) ← also depends on P0-2, P0-3, P0-4
├─→ P2-1 (Leave edge cases) ← independent
├─→ P2-2 (Export) ← independent
└─→ P2-3 (Telegram UI) ← independent

P0-2 (INTERNAL_SERVICE_SECRET)
↓
└─→ P1-1 (Config error handling) ← also depends on P0-1, P0-3, P0-4

P0-3 (RSA Keys)
↓
└─→ Cloud deployment ← critical for production

P0-4 (.env.example)
↓
└─→ Documentation completeness

P1-1 (Config error handling)
↓
└─→ P1-2 (Email UI) depends on this for proper error messages

P1-2 (Email UI)
↓
└─→ Template customization feature
```

---

## TESTING CHECKLIST

### After Each Fix

```bash
# P0 Fixes
[ ] npm run build — Compiles without errors
[ ] npm run typecheck — All types valid
[ ] pnpm migrate — Migrations run successfully
[ ] Test login with mock credentials
[ ] Test API endpoints return proper errors

# P1 Fixes
[ ] Test AI unavailable error message shows
[ ] Test email unavailable warning on startup
[ ] Test template management UI loads
[ ] Test email template rendering in emails
[ ] Test Telegram settings save and validate

# P2 Fixes
[ ] Test leave balance carryover limit
[ ] Test attendance export multiple formats
[ ] Test advanced export filtering
```

---

## TIMELINE SUMMARY

**Week 1 (P0 Critical):** 16 hours
- Configure BILLING_API_KEY
- Configure INTERNAL_SERVICE_SECRET
- Configure RSA keys
- Update .env.example

**Week 2 (P1 High):** 24 hours
- Implement config error handling
- Create email template UI

**Week 3 (P2 Medium):** 20 hours
- Fix leave balance edge cases
- Add advanced export formats
- Create Telegram settings UI

**Total Effort:** 60 hours (approximately 2-3 developers, 3-4 weeks)

---

## DEPLOYMENT SEQUENCE

1. **Deploy Phase 1 (P0)** → Staging → UAT
2. **Deploy Phase 2 (P1)** → Staging → UAT
3. **Final Testing** → Production Release
4. **Deploy Phase 3 (P2)** → Staging → Backlog (after launch)

---

