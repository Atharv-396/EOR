/**
 * Email Delivery Test Script
 * Sends actual test emails via SendGrid to verify delivery
 * 
 * Usage: pnpm tsx src/test-email-send.ts <recipient_email> [template_type]
 * Examples:
 *   pnpm tsx src/test-email-send.ts user@example.com password-reset
 *   pnpm tsx src/test-email-send.ts user@example.com invitation
 *   pnpm tsx src/test-email-send.ts user@example.com welcome
 *   pnpm tsx src/test-email-send.ts user@example.com branded
 */

import dotenv from "dotenv";
import path from "path";
import fs from "fs";

// Load .env
const envPath = path.resolve("../../.env");
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
} else {
  console.error("✗ .env not found at", envPath);
  process.exit(1);
}

const recipientEmail = process.argv[2];
const templateType = process.argv[3] || "password-reset";

if (!recipientEmail) {
  console.error("Usage: pnpm tsx src/test-email-send.ts <recipient_email> [template_type]");
  console.error("Template types: password-reset, invitation, welcome, branded, email-changed");
  process.exit(1);
}

// Validate email format
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail)) {
  console.error("✗ Invalid email format:", recipientEmail);
  process.exit(1);
}

(async () => {
  try {
    const { config } = await import("./config/index.js");

    // Verify SendGrid is configured
    if (!process.env.SENDGRID_API_KEY) {
      console.error("✗ SENDGRID_API_KEY not set in .env");
      process.exit(1);
    }

    console.log("========== EMAIL DELIVERY TEST ==========\n");
    console.log("Configuration:");
    console.log("  From Email:", config.email.fromEmail);
    console.log("  From Name:", config.email.fromName);
    console.log("  To Email:", recipientEmail);
    console.log("  Template:", templateType);
    console.log("  App URL:", config.email.appUrl);
    console.log("\n" + "─".repeat(50) + "\n");

    // Import email service
    const emailService = await import("./services/email/email.service.js");

    let result = false;
    let testName = "";

    switch (templateType.toLowerCase()) {
      case "password-reset":
        testName = "Password Reset Email";
        console.log(`Sending ${testName}...`);
        await emailService.sendPasswordResetEmail({
          to: recipientEmail,
          firstName: "Test User",
          token: "test_token_" + Date.now() + "_abcdefghijklmnop",
        });
        result = true;
        break;

      case "invitation":
        testName = "User Invitation Email";
        console.log(`Sending ${testName}...`);
        await emailService.sendInvitationEmail({
          to: recipientEmail,
          firstName: "Test User",
          orgName: "Test Organization",
          invitedByName: "Admin User",
          role: "employee",
          token: "test_token_" + Date.now() + "_abcdefghijklmnop",
        });
        result = true;
        break;

      case "welcome":
        testName = "Welcome Email";
        console.log(`Sending ${testName}...`);
        await emailService.sendWelcomeEmail({
          to: recipientEmail,
          firstName: "Test Admin",
          orgName: "Test Organization",
        });
        result = true;
        break;

      case "branded":
        testName = "Branded Email (Probation Confirmation Style)";
        console.log(`Sending ${testName}...`);
        const message = `Dear Test User,

We are delighted to confirm that you have successfully completed your probation period.

Your contributions during this period have been truly valued, and we look forward to your continued growth with us.

Congratulations once again, and welcome aboard as a confirmed member of the team!

Warm regards,
Test Organization — HR Team`;
        result = await emailService.sendBrandedEmail({
          to: recipientEmail,
          subject: "Probation Confirmed — Congratulations!",
          message: message,
        });
        break;

      case "email-changed":
        testName = "Email Changed Notification";
        console.log(`Sending ${testName}...`);
        await emailService.sendEmailChangedNotification({
          to: recipientEmail,
          firstName: "Test User",
          oldEmail: "old@example.com",
          newEmail: recipientEmail,
          recipientType: "new",
        });
        result = true;
        break;

      default:
        console.error("✗ Unknown template type:", templateType);
        console.error("   Allowed: password-reset, invitation, welcome, branded, email-changed");
        process.exit(1);
    }

    console.log("\n" + "─".repeat(50) + "\n");

    if (result !== false) {
      console.log("✓ Email sent successfully via SendGrid");
      console.log("\nExpected delivery:");
      console.log("  - Email should arrive in:", recipientEmail);
      console.log("  - From:", config.email.fromEmail);
      console.log("  - Subject: (depends on template type)");
      console.log("\nTo verify delivery:");
      console.log("  1. Check " + recipientEmail + " inbox (wait 1-2 seconds)");
      console.log("  2. If not delivered, check Spam folder");
      console.log("  3. Verify the from address matches your sender");
      console.log("  4. Check SendGrid dashboard for delivery status");
    } else {
      console.log("⚠  Email send returned false - no transport configured");
      console.log("   Check logs above for the reason");
    }

    console.log("\n");
    process.exit(0);
  } catch (err: any) {
    console.error("\n✗ FATAL ERROR:", err.message);
    console.error("\nStack trace:");
    console.error(err.stack);
    console.error("\nTroubleshooting:");
    console.error("  - Verify SENDGRID_API_KEY is correct");
    console.error("  - Verify sender email is verified in SendGrid");
    console.error("  - Verify recipient email is valid");
    console.error("  - Check SendGrid dashboard for API errors");
    process.exit(1);
  }
})();
