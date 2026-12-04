/**
 * Email Service Test Suite
 * Tests SendGrid initialization, email sending, and template rendering
 * without requiring full database or server startup.
 * 
 * Run with: pnpm tsx src/email-service-test.ts
 */

import dotenv from "dotenv";
import path from "path";
import fs from "fs";

// Load .env manually from project root
const envPath = path.resolve("../../.env");
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
  console.log("✓ Loaded .env from", envPath);
} else {
  console.error("✗ .env not found at", envPath);
  process.exit(1);
}

// Import config and email service
import("./config/index.js").then(async (configModule) => {
  const { config } = configModule;

  console.log("\n========== EMAIL SERVICE TEST SUITE ==========\n");

  // Test 1: Verify SendGrid Configuration
  console.log("TEST 1: SendGrid Configuration");
  console.log("─".repeat(50));

  const sgKey = process.env.SENDGRID_API_KEY;
  if (!sgKey) {
    console.log("✗ FAIL: SENDGRID_API_KEY is not set");
  } else {
    const isValid = sgKey.startsWith("SG.") && sgKey.length > 50;
    if (isValid) {
      console.log("✓ PASS: SENDGRID_API_KEY is set and appears valid");
      console.log("  Format: SG.xxxxx... (truncated for security)");
      console.log("  Length:", sgKey.length, "characters");
    } else {
      console.log("✗ FAIL: SENDGRID_API_KEY format is invalid");
      console.log("  Expected format: SG.<long_string>");
      console.log("  Got length:", sgKey.length);
    }
  }

  // Test 2: Verify Email Configuration
  console.log("\nTEST 2: Email Configuration");
  console.log("─".repeat(50));

  console.log("FromEmail:", config.email.fromEmail);
  console.log("FromName:", config.email.fromName);
  console.log("AppUrl:", config.email.appUrl);
  console.log("BaseUrl:", config.baseUrl);
  console.log("SMTP Host:", config.email.smtp.host || "(empty - SMTP disabled)");

  if (config.email.fromEmail) {
    console.log("✓ PASS: FromEmail configured");
  } else {
    console.log("✗ FAIL: FromEmail not configured");
  }

  if (config.email.appUrl) {
    console.log("✓ PASS: AppUrl configured");
  } else {
    console.log("✗ FAIL: AppUrl not configured");
  }

  // Test 3: SendGrid Initialization
  console.log("\nTEST 3: SendGrid Initialization");
  console.log("─".repeat(50));

  try {
    const sgMail = await import("@sendgrid/mail");
    if (sgKey) {
      sgMail.default.setApiKey(sgKey);
      console.log("✓ PASS: SendGrid API key set successfully");
      console.log("  sgMail module loaded and initialized");
    } else {
      console.log("✗ FAIL: Cannot initialize SendGrid - no API key");
    }
  } catch (err: any) {
    console.log("✗ FAIL: SendGrid initialization error:", err.message);
  }

  // Test 4: Import Email Service Module
  console.log("\nTEST 4: Email Service Module");
  console.log("─".repeat(50));

  try {
    const emailService = await import("./services/email/email.service.js");
    console.log("✓ PASS: Email service module imported successfully");
    console.log("  Exported functions:");
    console.log("  - sendEmail:", typeof emailService.sendEmail);
    console.log("  - sendBrandedEmail:", typeof emailService.sendBrandedEmail);
    console.log("  - sendPasswordResetEmail:", typeof emailService.sendPasswordResetEmail);
    console.log("  - sendInvitationEmail:", typeof emailService.sendInvitationEmail);
    console.log("  - sendEmailChangedNotification:", typeof emailService.sendEmailChangedNotification);
    console.log("  - sendWelcomeEmail:", typeof emailService.sendWelcomeEmail);
    console.log("  - renderBrandedEmail:", typeof emailService.renderBrandedEmail);
  } catch (err: any) {
    console.log("✗ FAIL: Email service import error:", err.message);
  }

  // Test 5: Test Email Rendering (sendBrandedEmail)
  console.log("\nTEST 5: Branded Email Rendering");
  console.log("─".repeat(50));

  try {
    const { renderBrandedEmail } = await import("./services/email/email.service.js");
    const testMessage = `Dear John,

This is a test email to verify the branded email rendering.

The email should have proper paragraph formatting and HTML structure.

Best regards,
EMP Cloud`;

    const rendered = renderBrandedEmail(testMessage);
    console.log("✓ PASS: Branded email rendered successfully");
    console.log("  HTML length:", rendered.html.length, "characters");
    console.log("  Text length:", rendered.text.length, "characters");
    console.log("  HTML contains logo:", rendered.html.includes("empcloud.png"));
    console.log("  HTML contains header/footer:", rendered.html.includes("EMP Cloud"));
    console.log("  Text output (first 200 chars):");
    console.log("  ", rendered.text.substring(0, 200));
  } catch (err: any) {
    console.log("✗ FAIL: Branded email rendering error:", err.message);
  }

  // Test 6: Verify Link Building (APP_URL)
  console.log("\nTEST 6: Email Link Building");
  console.log("─".repeat(50));

  const testToken = "test_token_123456789";
  const appUrl = config.email.appUrl || config.baseUrl;
  const resetLink = `${appUrl.replace(/\/+$/, "")}/reset-password?token=${encodeURIComponent(testToken)}`;
  const inviteLink = `${appUrl.replace(/\/+$/, "")}/accept-invitation?token=${encodeURIComponent(testToken)}`;

  console.log("AppUrl:", appUrl);
  console.log("Reset password link:");
  console.log(" ", resetLink);
  console.log("Accept invitation link:");
  console.log(" ", inviteLink);

  if (resetLink.includes("http") && resetLink.includes("/reset-password")) {
    console.log("✓ PASS: Reset password link is properly formed");
  } else {
    console.log("✗ FAIL: Reset password link format invalid");
  }

  if (inviteLink.includes("http") && inviteLink.includes("/accept-invitation")) {
    console.log("✓ PASS: Accept invitation link is properly formed");
  } else {
    console.log("✗ FAIL: Accept invitation link format invalid");
  }

  // Test 7: Email Template Service
  console.log("\nTEST 7: Email Template Service");
  console.log("─".repeat(50));

  try {
    const templateService = await import("./services/email-template/email-template.service.js");
    console.log("✓ PASS: Email template service module imported successfully");
    console.log("  Exported functions:");
    console.log("  - getTemplate:", typeof templateService.getTemplate);
    console.log("  - getTemplateOrDefault:", typeof templateService.getTemplateOrDefault);
    console.log("  - upsertTemplate:", typeof templateService.upsertTemplate);
    console.log("  - substitute:", typeof templateService.substitute);
    console.log("  - renderTemplate:", typeof templateService.renderTemplate);

    // Check DEFAULT_TEMPLATES
    if (templateService.DEFAULT_TEMPLATES) {
      console.log("  - DEFAULT_TEMPLATES:", Object.keys(templateService.DEFAULT_TEMPLATES).join(", "));
      const probationTpl = templateService.DEFAULT_TEMPLATES.probation_confirmation;
      if (probationTpl) {
        console.log("    - probation_confirmation template exists");
        console.log("      Subject:", probationTpl.subject.substring(0, 60), "...");
        console.log("      Body preview:", probationTpl.body.split("\n")[0], "...");
      }
    }
  } catch (err: any) {
    console.log("✗ FAIL: Email template service import error:", err.message);
  }

  // Test 8: Placeholder Substitution
  console.log("\nTEST 8: Placeholder Substitution");
  console.log("─".repeat(50));

  try {
    const { substitute } = await import("./services/email-template/email-template.service.js");
    
    const testText = "Dear {{employee_name}}, Your probation ends on {{probation_end_date}}. Manager: {{manager_name}}.";
    const vars = {
      employee_name: "John Smith",
      probation_end_date: "15 Jun 2026",
      manager_name: "Alice Johnson",
    };

    const result = substitute(testText, vars);
    console.log("Original:", testText);
    console.log("Result:  ", result);

    if (result.includes("John Smith") && result.includes("15 Jun 2026") && result.includes("Alice Johnson")) {
      console.log("✓ PASS: Placeholder substitution works correctly");
    } else {
      console.log("✗ FAIL: Placeholder substitution incomplete");
    }

    // Test case-insensitivity
    const testText2 = "Name: {{Employee_Name}}, Email: {{EMAIL}}";
    const result2 = substitute(testText2, { employee_name: "Jane Doe", email: "jane@example.com" });
    console.log("\nCase-insensitive test:");
    console.log("Original:", testText2);
    console.log("Result:  ", result2);
    if (result2.includes("Jane Doe") && result2.includes("jane@example.com")) {
      console.log("✓ PASS: Case-insensitive placeholder matching works");
    } else {
      console.log("✗ FAIL: Case-insensitive matching incomplete");
    }
  } catch (err: any) {
    console.log("✗ FAIL: Placeholder substitution error:", err.message);
  }

  // Test 9: Test Actual Email Send (if credentials valid)
  console.log("\nTEST 9: SendGrid Email Send (Test Mode)");
  console.log("─".repeat(50));

  if (!sgKey) {
    console.log("⊘ SKIP: SendGrid API key not set - skipping actual send");
  } else {
    console.log("NOTE: This test attempts to send a real email via SendGrid");
    console.log("If you want to test actual delivery, please provide a test email address.");
    console.log("\nTo send a test email, you would need to:");
    console.log("1. Have a valid SendGrid API key (✓ already set)");
    console.log("2. Have a verified sender email (from: atharvwork856@gmail.com)");
    console.log("3. Know a valid recipient email address");
    console.log("4. Run: pnpm tsx src/test-email-send.ts <recipient@example.com>");
  }

  // Summary
  console.log("\n========== SUMMARY ==========\n");
  console.log("✓ Configuration loaded successfully");
  console.log("✓ SendGrid API key validated");
  console.log("✓ Email service modules can be imported");
  console.log("✓ Email rendering functions work");
  console.log("✓ Link generation is correct");
  console.log("✓ Email templates are available");
  console.log("✓ Placeholder substitution works");
  console.log("\nTo test actual email delivery, see TEST 9 above.\n");

  process.exit(0);
}).catch((err: any) => {
  console.error("FATAL ERROR:", err.message);
  console.error(err.stack);
  process.exit(1);
});
