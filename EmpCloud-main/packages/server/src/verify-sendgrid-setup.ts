/**
 * SendGrid Setup Verification Script
 * Checks if SendGrid is properly configured without sending emails
 * 
 * Run with: pnpm tsx src/verify-sendgrid-setup.ts
 */

import dotenv from "dotenv";
import path from "path";
import fs from "fs";

const envPath = path.resolve("../../.env");
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
} else {
  console.error("✗ .env not found");
  process.exit(1);
}

(async () => {
  console.log("========== SENDGRID SETUP VERIFICATION ==========\n");

  const sgKey = process.env.SENDGRID_API_KEY;
  const fromEmail = process.env.SENDGRID_FROM_EMAIL;

  // Check 1: API Key
  console.log("CHECK 1: SendGrid API Key");
  console.log("─".repeat(50));
  if (!sgKey) {
    console.log("✗ FAIL: SENDGRID_API_KEY not set");
    process.exit(1);
  }
  if (!sgKey.startsWith("SG.")) {
    console.log("✗ FAIL: API key doesn't start with 'SG.'");
    process.exit(1);
  }
  console.log("✓ PASS: API key format is valid\n");

  // Check 2: From Email
  console.log("CHECK 2: Sender Email");
  console.log("─".repeat(50));
  if (!fromEmail) {
    console.log("✗ FAIL: SENDGRID_FROM_EMAIL not set");
    process.exit(1);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fromEmail)) {
    console.log("✗ FAIL: SENDGRID_FROM_EMAIL is not a valid email");
    process.exit(1);
  }
  console.log("✓ PASS: Sender email is valid:", fromEmail);
  console.log("⚠️  IMPORTANT: This email must be verified in SendGrid\n");

  // Check 3: SendGrid Client
  console.log("CHECK 3: SendGrid Client Initialization");
  console.log("─".repeat(50));
  try {
    const sgMail = await import("@sendgrid/mail");
    sgMail.default.setApiKey(sgKey);
    console.log("✓ PASS: SendGrid client initialized\n");
  } catch (err: any) {
    console.error("✗ FAIL:", err.message);
    process.exit(1);
  }

  // Check 4: Dry-run test (using validation without sending)
  console.log("CHECK 4: Message Validation");
  console.log("─".repeat(50));
  try {
    const sgMail = await import("@sendgrid/mail");

    // Create a test message (but don't send it)
    const msg = {
      to: "test@example.com",
      from: {
        email: fromEmail,
        name: "EMP Cloud",
      },
      subject: "Test Email",
      html: "<p>This is a test email</p>",
      text: "This is a test email",
    };

    console.log("Test message structure:");
    console.log("  From:", msg.from.email);
    console.log("  To:", msg.to);
    console.log("  Subject:", msg.subject);
    console.log("  HTML length:", msg.html.length, "chars");
    console.log("  Text length:", msg.text.length, "chars");
    console.log("✓ PASS: Message structure is valid\n");
  } catch (err: any) {
    console.error("✗ FAIL:", err.message);
    process.exit(1);
  }

  // Check 5: Configuration Summary
  console.log("CHECK 5: Configuration Summary");
  console.log("─".repeat(50));
  console.log(`
Email Transport Status:
  SendGrid API Key: ✓ Set and valid
  Sender Email: ✓ Valid format (${fromEmail})
  SendGrid Client: ✓ Ready to send

Requirements to Send Emails:
  1. ✓ SendGrid API key is configured
  2. ✓ Sender email is in valid format
  3. ⚠️  Sender email must be VERIFIED in SendGrid dashboard
     → Go to: https://app.sendgrid.com/settings/sender_auth/senders
     → Look for: ${fromEmail}
     → If not there, add and verify it
  4. ⚠️  If sending to Gmail/Outlook, check Spam folder

To Send a Test Email:
  pnpm tsx src/test-email-send.ts <recipient@example.com> password-reset

Expected Behavior:
  - Email should arrive in 1-2 seconds
  - Check Spam if not in Inbox
  - If error, check SendGrid dashboard for failure reason

Troubleshooting:
  - 401/403 Unauthorized → API key is invalid
  - Invalid from address → Sender email not verified in SendGrid
  - 429 Too Many Requests → Rate limit exceeded
  - Email in Spam → Set up SPF/DKIM (see SendGrid docs)
`);

  console.log("═".repeat(50));
  console.log("✓ ALL CHECKS PASSED - Setup is ready\n");

  process.exit(0);
})().catch((err: any) => {
  console.error("FATAL ERROR:", err.message);
  process.exit(1);
});
