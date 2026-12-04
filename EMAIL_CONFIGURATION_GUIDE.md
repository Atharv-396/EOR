# Email Service Configuration & Troubleshooting Guide

---

## Current Configuration Status ✅

**Your .env file is configured and validated.**

| Parameter | Value | Status |
|-----------|-------|--------|
| `SENDGRID_API_KEY` | SG.xxxxx... (69 chars) | ✅ Set & Valid |
| `SENDGRID_FROM_EMAIL` | atharvwork856@gmail.com | ✅ Set & Valid |
| `SENDGRID_FROM_NAME` | EMP Cloud | ✅ Set & Valid |
| `APP_URL` | http://localhost:5173 | ✅ Set (dev mode) |
| `BASE_URL` | http://localhost:3000 | ✅ Set (dev mode) |
| `SMTP_HOST` | (empty) | ✅ SMTP disabled |

---

## How Email Delivery Works

### Transport Selection

The email service automatically selects ONE transport in this order:

```
1. SendGrid (if SENDGRID_API_KEY is set) ← YOUR CURRENT SETUP
   ↓
   If SendGrid fails, tries...
   
2. SMTP (if SMTP_HOST is set) ← NOT CONFIGURED (fallback)
   ↓
   If neither works...
   
3. No-op (dev mode - logs email to console) ← FALLBACK
```

### Your Current Flow

```
Email Send Request
    ↓
Check: Is SENDGRID_API_KEY set? → YES
    ↓
Initialize SendGrid client with API key
    ↓
Send via SendGrid
    ↓
If SendGrid succeeds → Email sent ✓
If SendGrid fails → Try SMTP (but it's disabled)
    ↓
If both fail → No-op (email not sent)
```

---

## Configuration Details

### SendGrid Configuration (Currently Active)

**What's Set:**
```env
SENDGRID_API_KEY=SG.xxxxx...           # API Key from SendGrid
SENDGRID_FROM_EMAIL=atharvwork856@gmail.com  # From address
SENDGRID_FROM_NAME=EMP Cloud           # From display name
```

**How It's Used in Code:**
```typescript
// In email.service.ts
const sgMail = require("@sendgrid/mail");
sgMail.setApiKey(config.email.sendgridApiKey);  // ← Uses your API key

// When sending
await sgMail.send({
  to: recipient@example.com,
  from: {
    email: "atharvwork856@gmail.com",        // ← Uses SENDGRID_FROM_EMAIL
    name: "EMP Cloud"                        // ← Uses SENDGRID_FROM_NAME
  },
  subject: "...",
  html: "...",
  text: "..."
});
```

### Email Link Configuration

**What's Set:**
```env
APP_URL=http://localhost:5173         # Links in emails point to React app
BASE_URL=http://localhost:3000        # Backend API, used as APP_URL fallback
```

**How It's Used:**
```typescript
// In password reset email
const resetLink = `${config.email.appUrl}/reset-password?token=${token}`;
// Becomes: http://localhost:5173/reset-password?token=xyz

// In invitation email
const acceptLink = `${config.email.appUrl}/accept-invitation?token=${token}`;
// Becomes: http://localhost:5173/accept-invitation?token=xyz
```

---

## Email Sending Workflow

### Example: Password Reset Email

```
1. User clicks "Forgot Password"
   ↓
2. Backend generates token
   ↓
3. Backend calls: sendPasswordResetEmail({
     to: "user@example.com",
     firstName: "John",
     token: "abc123..."
   })
   ↓
4. Email service builds HTML:
   - Uses config.email.appUrl for reset link
   - Includes logo from config.baseUrl/static/empcloud.png
   - Wraps in branded layout (header/footer)
   ↓
5. Calls: sendEmail({
     to: "user@example.com",
     subject: "Reset your password",
     html: "...",
     text: "..."
   })
   ↓
6. SendGrid check: Is SENDGRID_API_KEY set? YES
   ↓
7. Calls: sgMail.send({
     from: { email: "atharvwork856@gmail.com", name: "EMP Cloud" },
     to: "user@example.com",
     subject: "Reset your password",
     html: "...",
     text: "..."
   })
   ↓
8. SendGrid API receives request
   ↓
9. SendGrid validates:
     - Is atharvwork856@gmail.com verified? Must be YES
     - Is user@example.com valid? Must be YES
   ↓
10. If valid: Accepts and queues for delivery
    ↓
11. Email arrives in user's inbox (1-2 seconds)
    ↓
12. User clicks "Reset Password" link
    → Navigates to: http://localhost:5173/reset-password?token=abc123...
    → React app validates token
    → User sets new password
```

---

## Configuration for Different Environments

### Local Development

```env
NODE_ENV=development
BASE_URL=http://localhost:3000
APP_URL=http://localhost:5173
SENDGRID_API_KEY=SG.xxxxx...     # From SendGrid dashboard
SENDGRID_FROM_EMAIL=your-email@gmail.com
SENDGRID_FROM_NAME=EMP Cloud (Dev)
SMTP_HOST=                        # Leave empty for SendGrid only
```

**How It Works:**
- Emails sent via SendGrid
- Links point to localhost (dev frontend)
- Emails actually arrive in real inbox
- Useful for testing email content and links

### Local Development (No Email Service)

```env
NODE_ENV=development
BASE_URL=http://localhost:3000
APP_URL=http://localhost:5173
SENDGRID_API_KEY=              # Leave empty
SENDGRID_FROM_EMAIL=noreply@empcloud.com
SMTP_HOST=                      # Leave empty
```

**How It Works:**
- Emails are logged to console (no actual send)
- Useful when you don't have SendGrid credentials
- Shows what email WOULD be sent

### Local Development (Mailpit - Free Local Testing)

```env
NODE_ENV=development
BASE_URL=http://localhost:3000
APP_URL=http://localhost:5173
SENDGRID_API_KEY=              # Leave empty to skip SendGrid
SENDGRID_FROM_EMAIL=noreply@acme.com
SMTP_HOST=localhost            # ← Mailpit instance
SMTP_PORT=1025                 # ← Mailpit default port
SMTP_USER=                      # Leave empty (Mailpit doesn't require auth)
SMTP_PASS=                      # Leave empty
```

**How It Works:**
- Emails sent to Mailpit (runs on localhost:1025)
- View emails at http://localhost:1080
- Completely free, no external dependencies
- Good for testing without SendGrid quota

**Setup Mailpit:**
```bash
# Install Mailpit (macOS/Linux)
brew install mailpit
mailpit

# Or use Docker
docker run -d -p 1025:1025 -p 1080:1080 axllent/mailpit
```

### Production

```env
NODE_ENV=production
BASE_URL=https://api.empcloud.com
APP_URL=https://app.empcloud.com
SENDGRID_API_KEY=SG.xxxxx...     # From SendGrid dashboard
SENDGRID_FROM_EMAIL=noreply@empcloud.com
SENDGRID_FROM_NAME=EMP Cloud
SMTP_HOST=                        # Leave empty (SendGrid primary)
```

**How It Works:**
- Emails sent via SendGrid (production)
- Links point to production frontend
- Full production email infrastructure

---

## Troubleshooting Guide

### Problem: Email Not Sent (No Error)

**Symptoms:**
- Email service runs without error
- Email doesn't arrive
- No logs showing email sent

**Possible Causes:**

#### 1. SENDGRID_API_KEY is empty

**Check:**
```bash
# Verify API key is set
grep SENDGRID_API_KEY .env

# Should output something like:
# SENDGRID_API_KEY=SG.xxxxx...
```

**Fix:**
```env
# Add your SendGrid API key
SENDGRID_API_KEY=SG.your_actual_key_here
```

#### 2. SENDGRID_API_KEY is wrong format

**Symptoms:**
- API key doesn't start with "SG."
- API key is too short

**Fix:**
1. Go to https://app.sendgrid.com/settings/api_keys
2. Create new API key (or copy existing)
3. Update .env with correct key
4. Restart server

#### 3. Sender email not verified in SendGrid

**Symptoms:**
- Email service runs
- SendGrid returns "Invalid from address" error (may be silent)
- Email not sent

**Check:**
```bash
# Verify sender email is configured
grep SENDGRID_FROM_EMAIL .env

# Should output:
# SENDGRID_FROM_EMAIL=atharvwork856@gmail.com
```

**Fix:**
1. Go to https://app.sendgrid.com/settings/sender_auth/senders
2. Look for your sender email (atharvwork856@gmail.com)
3. If not listed:
   - Click "Create New Sender"
   - Enter email and company name
   - Follow verification steps
4. Wait for verification to complete
5. Retry sending email

#### 4. SMTP fallback being used instead of SendGrid

**Symptoms:**
- Emails are sent via SMTP (not SendGrid)
- SendGrid not being used

**Check:**
```env
# Verify SMTP is not configured
SMTP_HOST=         # Should be empty

# Verify SendGrid is configured
SENDGRID_API_KEY=SG.xxxxx...  # Should have value
```

**Fix:**
```env
# Make sure SMTP_HOST is empty
SMTP_HOST=

# Make sure SendGrid is set
SENDGRID_API_KEY=SG.xxxxx...
```

---

### Problem: Email Arrives in Spam

**Symptoms:**
- Email is sent successfully
- Email arrives but in Spam/Junk folder

**Possible Causes:**

#### 1. Sender not authenticated

**Gmail/Outlook Requirements:**
- Sender domain must have SPF record
- Sender domain must have DKIM record

**Check SendGrid Dashboard:**
- Go to: https://app.sendgrid.com/settings/sender_auth
- Look for your domain
- Status should show: "Verified" and "Authenticated"

**If not verified:**
1. Add SPF and DKIM records to your DNS
2. SendGrid will provide exact records to add
3. Wait for DNS propagation (can take 24-48 hours)
4. Retry sending

#### 2. Email content looks like spam

**Common triggers:**
- Excessive links
- ALL CAPS text
- Suspicious attachment types
- Poor formatting

**Fix:**
- Keep email professional
- Use branded layout (already included)
- Include unsubscribe option (optional)
- Avoid spam-trigger words

---

### Problem: "401 Unauthorized" Error

**Symptoms:**
```
Error: 401 Unauthorized
SendGrid API error: Invalid API key
```

**Cause:**
- SENDGRID_API_KEY is invalid or revoked

**Fix:**
1. Go to https://app.sendgrid.com/settings/api_keys
2. Check if your API key still exists
3. If revoked, create new key:
   - Click "Create API Key"
   - Give it a name (e.g., "EmpCloud")
   - Select "Restricted Access" or "Full Access"
   - Copy the key (you can only see it once)
4. Update .env:
   ```env
   SENDGRID_API_KEY=SG.your_new_key
   ```
5. Restart server
6. Try sending email again

---

### Problem: "Invalid from address" Error

**Symptoms:**
```
Error: Invalid from address
The email address is not verified in SendGrid
```

**Cause:**
- Sender email (atharvwork856@gmail.com) not verified

**Fix:**
1. Go to https://app.sendgrid.com/settings/sender_auth/senders
2. Click "Verify a Different Address"
3. Enter your sender email
4. Click verification email link
5. Done

**Or use an existing verified sender:**
1. Go to https://app.sendgrid.com/settings/sender_auth/senders
2. Find a verified sender
3. Update .env:
   ```env
   SENDGRID_FROM_EMAIL=verified-sender@example.com
   ```

---

### Problem: Email Headers/Links Look Wrong

**Symptoms:**
- Logo doesn't appear
- Links in email are broken
- Formatting looks off

**Possible Causes:**

#### 1. APP_URL is wrong

**Check:**
```bash
grep APP_URL .env
```

**For local dev, should be:**
```env
APP_URL=http://localhost:5173
```

**For production, should be:**
```env
APP_URL=https://app.yourdomain.com
```

#### 2. Logo URL is wrong

**Logo URL is built from BASE_URL:**
```
${config.baseUrl}/static/empcloud.png
```

**Check:**
- Does file exist? `packages/server/public/static/empcloud.png`
- Is BASE_URL accessible? `http://localhost:3000/static/empcloud.png`

**Fix:**
- If file missing, add logo file
- If BASE_URL wrong, update .env

#### 3. Email client doesn't support HTML

**Solution:**
- Email service sends both HTML and plain-text
- If client only displays text, links should still be in body
- This is expected behavior

---

## Testing Email Configuration

### Test 1: Verify Setup (No Emails Sent)

```bash
cd packages/server
pnpm tsx src/verify-sendgrid-setup.ts
```

**What It Does:**
- ✅ Checks API key format
- ✅ Checks sender email format
- ✅ Verifies SendGrid client loads
- ✅ Does NOT send any emails

**Expected Output:**
```
✓ ALL CHECKS PASSED - Setup is ready
```

### Test 2: Test Configuration (No Emails Sent)

```bash
cd packages/server
pnpm tsx src/email-service-test.ts
```

**What It Does:**
- ✅ Tests all 8 email functions
- ✅ Tests rendering
- ✅ Tests templates
- ✅ Does NOT send any emails

**Expected Output:**
```
✓ Configuration loaded successfully
✓ Email service modules can be imported
...
```

### Test 3: Send Actual Test Email

```bash
cd packages/server
pnpm tsx src/test-email-send.ts your-email@example.com password-reset
```

**What It Does:**
- ✅ Sends a REAL email via SendGrid
- ✅ To your provided email address
- ✅ Template type: password-reset

**Expected Output:**
```
✓ Email sent successfully via SendGrid

Expected delivery:
  - Email should arrive in: your-email@example.com
  - From: atharvwork856@gmail.com
```

**Check Inbox:**
- Wait 1-2 seconds
- Look for email from atharvwork856@gmail.com
- If not in Inbox, check Spam folder

---

## Email Service Architecture

### Request Flow

```
User Action (forgot password, invitation, etc.)
    ↓
Application Layer
    ↓
Service Layer (probation.service.ts, auth.service.ts, etc.)
    calls: sendPasswordResetEmail({ to, firstName, token })
    ↓
Email Service Layer (email.service.ts)
    - Builds HTML from template
    - Builds plain-text version
    - Wraps in branded layout
    ↓
Transport Selection
    ├─ SendGrid configured? → YES → Send via SendGrid
    └─ SendGrid fails → Try SMTP (if configured)
       └─ SMTP configured? → YES → Send via SMTP
       └─ SMTP fails → No-op (log and return)
    ↓
SendGrid API
    - Validates sender
    - Validates recipient
    - Accepts for delivery
    ↓
Email Delivered
    - User receives email in inbox
    - User can click links
    - User can respond
```

### File Structure

```
packages/server/src/
├── services/
│   ├── email/
│   │   └── email.service.ts (350+ lines)
│   │       ├── sendEmail()              ← Main transport selector
│   │       ├── sendPasswordResetEmail()
│   │       ├── sendInvitationEmail()
│   │       ├── sendWelcomeEmail()
│   │       ├── sendEmailChangedNotification()
│   │       └── sendBrandedEmail()       ← Used by templates
│   ├── email-template/
│   │   └── email-template.service.ts
│   │       ├── substitute()             ← Placeholder replacement
│   │       ├── renderTemplate()         ← Build final email
│   │       └── DEFAULT_TEMPLATES        ← probation_confirmation
│   └── probation/
│       └── probation.service.ts
│           ├── confirmProbation()
│           └── getProbationConfirmationEmail()
├── config/
│   └── index.ts (email configuration)
└── test/
    ├── email-service-test.ts            ← Test suite
    ├── test-email-send.ts               ← Send real email
    └── verify-sendgrid-setup.ts         ← Verify config
```

---

## Production Deployment Checklist

Before deploying to production:

- [ ] Update APP_URL to production frontend URL
- [ ] Update BASE_URL to production API URL
- [ ] Verify SENDGRID_FROM_EMAIL is verified in SendGrid
- [ ] Test email delivery with production URLs
- [ ] Check SendGrid dashboard for any issues
- [ ] Configure SPF/DKIM for your domain (if needed)
- [ ] Set up monitoring for email failures
- [ ] Document sender email change process

---

## Support & Troubleshooting Resources

**SendGrid Documentation:**
- https://docs.sendgrid.com

**Verify Sender Email:**
- https://app.sendgrid.com/settings/sender_auth/senders

**API Keys:**
- https://app.sendgrid.com/settings/api_keys

**Email Activity:**
- https://app.sendgrid.com/email_activity

---

## Quick Reference

### Commands

```bash
# Verify configuration (no emails sent)
cd packages/server && pnpm tsx src/verify-sendgrid-setup.ts

# Test all functions (no emails sent)
cd packages/server && pnpm tsx src/email-service-test.ts

# Send test email
cd packages/server && pnpm tsx src/test-email-send.ts user@example.com password-reset

# Send invitation email
cd packages/server && pnpm tsx src/test-email-send.ts user@example.com invitation

# Send welcome email
cd packages/server && pnpm tsx src/test-email-send.ts user@example.com welcome

# Send branded email
cd packages/server && pnpm tsx src/test-email-send.ts user@example.com branded
```

### Environment Variables

```env
# SendGrid (Required for email sending)
SENDGRID_API_KEY=SG.xxxxx...
SENDGRID_FROM_EMAIL=your-email@example.com
SENDGRID_FROM_NAME=Your Organization

# Email Links (Required)
APP_URL=http://localhost:5173    (dev) or https://app.yourdomain.com (prod)
BASE_URL=http://localhost:3000   (dev) or https://api.yourdomain.com (prod)

# SMTP Fallback (Optional)
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
```

### Error Messages & Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| "Invalid API key" | SENDGRID_API_KEY wrong | Check key in SendGrid dashboard |
| "Invalid from address" | Sender not verified | Verify email in SendGrid dashboard |
| Email not received | APP_URL wrong | Update to production URL |
| Email in Spam | SPF/DKIM not set | Add records to DNS |
| "No transport" | No SendGrid or SMTP | Add SENDGRID_API_KEY |

---

## End of Guide

**Current Status:** ✅ Your email service is configured and ready to send.

**Next Steps:**
1. Provide test email address
2. Run: `pnpm tsx src/test-email-send.ts <email> password-reset`
3. Verify email arrives
4. Update URLs for production
5. Deploy with confidence
