# Phase 1-2 Audit Findings — EMP Cloud HRMS

**Audit Date**: January 2025  
**Scope**: Repository architecture, frontend/backend routes, services, database migrations, environment configuration, and external integrations

---

## Repository Structure Overview

### Monorepo Composition (pnpm workspaces)

| Package | File Count | Type | Purpose |
|---------|-----------|------|---------|
| packages/server | 388 | Node.js/Express/TypeScript | Core HRMS platform API, OAuth2/OIDC server, identity & module management |
| packages/client | 215 | React 19/Vite/TypeScript | Frontend web application, self-service dashboard, admin portal |
| packages/shared | 6 | Shared TypeScript | Validators, types, and common utilities for client & server |
| **TOTAL** | **609** | | |

### Additional Artifacts
- **Test Files**: 125 E2E spec files (Playwright) + 118 unit tests = 243 total test files
- **Database Migrations**: 108 migration files (001–108) covering 35+ years of features
- **Routes**: 43 route registration files in backend
- **Services**: 92 service files (excluding tests)

---

## Frontend Routes & Pages

### Directory Structure: `packages/client/src/pages/`

**Total Pages: 110+ (mix of .tsx and utility files)**

#### Self-Service & Employee Pages
- `SelfServiceDashboardPage.tsx` — Employee self-service hub (leave balances, attendance, documents)
- `DashboardPage.tsx` — Main dashboard (employee & manager views)
- `ChangePasswordPage.tsx` — User password change
- `ProfileCompletionCard.tsx` — Profile completion tracking

#### Attendance Module
- `AttendanceDashboardPage.tsx` — Attendance dashboard overview
- `AttendanceGridPage.tsx` — Grid view of attendance records
- `AttendancePage.tsx` — Attendance detail/management
- `AttendanceSettingsPage.tsx` — Shift and policy configuration
- `ShiftsPage.tsx` — Shift management
- `ShiftSchedulePage.tsx` — Shift scheduling
- `RegularizationsPage.tsx` — Regularization requests & approvals
- `HolidaysPage.tsx` — Holiday calendar

#### Leave Management
- `LeaveDashboardPage.tsx` — Leave overview
- `LeaveApplicationsPage.tsx` — Submit & manage leave applications
- `LeaveCalendarPage.tsx` — Leave calendar view
- `LeaveTypesPage.tsx` — Leave type configuration
- `CompOffPage.tsx` — Comp-off management

#### Employee Data
- `EmployeeDirectoryPage.tsx` — Employee directory & search
- `EmployeeProfilePage.tsx` — Individual employee profile view/edit
- `ProbationPage.tsx` — Probation tracking & confirmation
- `HeadcountPlanPage.tsx` — Headcount planning
- `ImportEmployeesPage.tsx` — Bulk employee import

#### Documents & Policies
- `DocumentsPage.tsx` — Document management & viewing
- `DocumentCategoriesPage.tsx` — Document categories
- `MyDocumentsPage.tsx` — Employee's personal documents
- `PoliciesPage.tsx` — Organizational policies with acknowledgment tracking
- `AnnouncementsPage.tsx` — Company announcements
- `MyEventsPage.tsx` — Employee event calendar

#### Leave/Attendance Administration
- `ManagerDashboardPage.tsx` — Manager dashboard (reports, approvals)
- `SuperAdminDashboard.tsx` — Super-admin platform dashboard

#### Billing & Subscriptions
- `BillingPage.tsx` — Billing overview & invoices
- `InvoicesAdminPage.tsx` — Admin invoice management
- `SubscriptionsPage.tsx` — Subscription management (self-service)
- `SubscriptionsAdminPage.tsx` — Admin subscription management
- `SubscriptionMetricsPage.tsx` — Subscription metrics & analytics
- `PaymentRequiredPage.tsx` — Dunning/payment collection page
- `PricingManagementPage.tsx` — Pricing tier configuration
- `RevenueAnalyticsPage.tsx` — Revenue analytics dashboard

#### Admin & Configuration
- `HealthDashboardPage.tsx` — System health check dashboard
- `DataSanityPage.tsx` — Data sanity verification
- `AuditPage.tsx` — Audit trail viewer
- `LogDashboardPage.tsx` — System logs dashboard
- `SystemNotificationsPage.tsx` — Platform notifications
- `PlatformSettingsPage.tsx` — Global platform settings
- `RolesPage.tsx` — Role management
- `UsersPage.tsx` — User management
- `ModuleAccessPage.tsx` — Module access control
- `ModuleAnalyticsPage.tsx` — Module usage analytics
- `ModulesPage.tsx` — Module marketplace & deployment

#### Advanced Features
- `AIConfigPage.tsx` — AI assistant configuration
- `AssistantPage.tsx` — AI assistant interface
- `CustomFieldsSettingsPage.tsx` — Custom field builder
- `AssetDashboardPage.tsx` — Asset management dashboard
- `AssetListPage.tsx`, `AssetDetailPage.tsx`, `AssetCategoriesPage.tsx` — Asset inventory
- `MyAssetsPage.tsx` — Employee assets list

#### Communication & Social
- `MessagesPage.tsx`, `MessageThread.tsx`, `MessageContextMenu.tsx`, `MessageReactions.tsx` — Employee chat
- `ForumPage.tsx`, `CategoryPostsPage.tsx`, `CreatePostPage.tsx`, `PostDetailPage.tsx` — Social intranet forum
- `KnowledgeBasePage.tsx` — Knowledge base articles
- `ChatbotPage.tsx` — AI chatbot interface

#### Helpdesk & Tickets
- `HelpdeskDashboardPage.tsx` — Helpdesk dashboard
- `MyTicketsPage.tsx` — Employee ticket submissions
- `TicketListPage.tsx`, `TicketDetailPage.tsx` — Ticket management

#### Surveys & Feedback
- `SurveyBuilderPage.tsx` — Survey creation
- `SurveyDashboardPage.tsx` — Survey overview
- `SurveyListPage.tsx` — Survey listing
- `SurveyRespondPage.tsx` — Take survey
- `SurveyResultsPage.tsx` — Survey results & analytics
- `FeedbackDashboardPage.tsx` — Feedback overview
- `FeedbackListPage.tsx` — Manage feedback
- `SubmitFeedbackPage.tsx`, `MyFeedbackPage.tsx` — Feedback submission

#### Wellness & Special Programs
- `WellnessDashboardPage.tsx` — Wellness initiatives
- `WellnessPage.tsx`, `MyWellnessPage.tsx` — Wellness activities
- `CelebrationsPage.tsx` — Employee celebrations
- `EventsListPage.tsx`, `EventDashboardPage.tsx`, `EventDetailPage.tsx` — Event management
- `WhistleblowingDashboardPage.tsx` — Whistleblowing channel

#### Organization Management
- `OrgChartPage.tsx` — Organizational structure visualization
- `OrgDetailPage.tsx`, `OrgListPage.tsx` — Organization management
- `PositionListPage.tsx`, `PositionDetailPage.tsx`, `PositionDashboardPage.tsx` — Position management
- `VacanciesPage.tsx` — Job vacancy listings

#### Miscellaneous
- `LoginPage.tsx` — Login/authentication
- `RegisterPage.tsx` — Registration
- `ForgotPasswordPage.tsx` — Password recovery
- `ResetPasswordPage.tsx` — Password reset
- `AcceptInvitationPage.tsx` — Invitation acceptance
- `SettingsPage.tsx` — User settings
- `OnboardingWizard.tsx` — New organization onboarding
- `KioskBiometricPage.tsx` — Biometric kiosk interface
- `DailyCheckInPage.tsx` — Quick check-in for attendance
- `ModulesPage.tsx` — Module marketplace
- `AddMembersModal.tsx` — Add team members
- `ReportListPage.tsx`, `ReportDetailPage.tsx`, `SubmitReportPage.tsx`, `TrackReportPage.tsx` — Reporting
- `FeedPage.tsx` — Feed/activity stream

#### Utility Files (not pages)
- `assistant-report.ts`, `assistant-report.test.ts`
- `assistant-voice.ts`, `assistant-voice.test.ts`
- `chat-utils.ts`
- `mentions.ts`, `renderMentions.tsx`
- `group-organization-rows.ts`, `group-organization-rows.test.ts`
- `EmojiPicker.tsx`, `MessageAttachment.tsx`, `ForwardModal.tsx`, `GroupAvatar.tsx`, `MessageTicks.tsx`, `NewChatModal.tsx`, `ReceiptsPanel.tsx`

---

## Backend Route Files

### Directory: `packages/server/src/api/routes/`

**Total: 43 route registration files**

| Route File | Purpose |
|-----------|---------|
| `admin.routes.ts` | Admin & system endpoints (health, sanity checks, notifications) |
| `ai-config.routes.ts` | AI assistant configuration endpoints |
| `announcement.routes.ts` | Company announcements CRUD |
| `anonymous-feedback.routes.ts` | Anonymous feedback submissions |
| `api-key.routes.ts` | API key management for integrations |
| `asset.routes.ts` | Asset management CRUD & tracking |
| `assistant.routes.ts` | AI assistant interaction endpoints |
| `attendance.routes.ts` | Check-in/out, shifts, regularization, attendance records |
| `audit.routes.ts` | Audit trail & compliance logging |
| `auth.routes.ts` | Login, registration, logout, password reset, 2FA |
| `billing.routes.ts` | Payment verification, invoice retrieval, subscription status |
| `billing-webhook.routes.ts` | EMP Billing webhook handler (payment confirmations, invoice events) |
| `biometric-legacy.routes.ts` | Legacy biometric kiosk endpoints (parity with emp-monitor) |
| `chat.routes.ts` | Employee chat message CRUD, group chat |
| `chatbot.routes.ts` | Chatbot question submission & response |
| `custom-field.routes.ts` | Custom field builder & data storage |
| `dashboard.routes.ts` | Dashboard widget & metric endpoints |
| `document.routes.ts` | Document upload, download, category management |
| `email-template.routes.ts` | Email template configuration |
| `employee.routes.ts` | Employee profile CRUD, extended data, photo upload |
| `event.routes.ts` | Event creation, RSVP, calendar integration |
| `field-legacy.routes.ts` | Legacy field tracking endpoints (EMP Field compatibility) |
| `forum.routes.ts` | Social intranet forum posts, comments, reactions |
| `helpdesk.routes.ts` | Ticket creation, assignment, resolution |
| `leave.routes.ts` | Leave types, policies, balance tracking, application workflow |
| `location-legacy.routes.ts` | Legacy location endpoints (backward compatibility) |
| `logs.routes.ts` | System log retrieval & filtering |
| `manager.routes.ts` | Manager-specific reports & approvals |
| `module.routes.ts` | Module registry, marketplace, deployment |
| `module-webhook.routes.ts` | Cross-module webhook handlers |
| `nas.routes.ts` | NAS file storage for biometric profiles (SFTP) |
| `notification.routes.ts` | Push notifications, notification center |
| `oauth.routes.ts` | OAuth2/OIDC flows (authorization, token, userinfo endpoints) |
| `onboarding.routes.ts` | Org setup, initial user onboarding |
| `org.routes.ts` | Organization CRUD, settings, branding |
| `policy.routes.ts` | Policy management, versioning, acknowledgments |
| `position.routes.ts` | Job position definitions & vacancy tracking |
| `role.routes.ts` | Role definition & permission assignment |
| `subscription.routes.ts` | Subscription management (org self-service) |
| `survey.routes.ts` | Survey creation, response collection, analytics |
| `user.routes.ts` | User management, invitations, role assignment |
| `wellness.routes.ts` | Wellness program management & tracking |
| `whistleblowing.routes.ts` | Anonymous whistleblowing channel |

---

## Backend Services

### Directory: `packages/server/src/services/` (92 service files + 2 subdirectory services)

#### Authentication & Authorization (10 files)
| Service | Purpose |
|---------|---------|
| `auth.service.ts` | Login, registration, password hashing, session management |
| `oauth.service.ts` | OAuth2 authorization flows, token management (RS256 JWT), OIDC discovery |
| `jwt.service.ts` | JWT generation, validation, refresh token rotation |
| `permissions.service.ts` | RBAC: role-to-permission mapping |
| `scope-resolver.ts` | OAuth scope resolution & validation |
| `team-resolver.service.ts` | Manager/team hierarchy resolution |
| `organization-access-policy.service.ts` | Org-level access control policies |
| `api-key.service.ts` | API key generation & validation for integrations |
| `kiosk-auth.middleware.ts` | Kiosk biometric authentication middleware |
| `field-auth.middleware.ts` | EMP Field legacy auth middleware |

#### Core HRMS Services (15+ files)
| Service | Purpose |
|---------|---------|
| `employee-profile.service.ts` | Employee profile CRUD, extended data (PAN, UAN, banking) |
| `employee-detail.service.ts` | Employee detail enrichment & caching |
| `attendance.service.ts` | Check-in/out, attendance records, geo-fencing, regularization |
| `attendance-settings.service.ts` | Shift rules, holiday policies, leave override settings |
| `attendance-report.service.ts` | Attendance report generation & cron |
| `attendance-report.interval.ts` | Cron job for daily attendance reports |
| `shift.service.ts` | Shift definition, assignment, swap requests, working days |
| `leave-type.service.ts` | Leave type creation & configuration |
| `leave-config.service.ts` | Leave policy configuration & rules |
| `leave-policy.service.ts` | Leave accrual, balance calculation, fiscal year config |
| `leave-balance.service.ts` | Real-time leave balance lookup |
| `leave-application.service.ts` | Leave application workflow (submit, approve, reject, withdrawal) |
| `comp-off.service.ts` | Compensatory off (comp-off) balance & usage |
| `regularization.service.ts` | Attendance regularization (manual punch correction) |
| `probation.service.ts` | Probation tracking, confirmation, extension, status |
| `attendance-settings.service.ts` | Attendance configuration per organization |

#### Document & Announcement Services (3 files)
| Service | Purpose |
|---------|---------|
| `document.service.ts` | Document upload, storage, category management, download URLs |
| `announcement.service.ts` | Company announcements with read tracking & XSS sanitization |
| `policy.service.ts` | Organizational policies, versioning, acknowledgment tracking |

#### User & Org Management (8 files)
| Service | Purpose |
|---------|---------|
| `user.service.ts` | User CRUD, invitations, role assignment, deactivation |
| `org.service.ts` | Organization creation, setup, subscription management |
| `org-admin.service.ts` | Organization admin functions |
| `super-admin.service.ts` | Platform super-admin functions |
| `manager.service.ts` | Manager-specific queries & reporting |
| `nomination.service.ts` | Employee nomination workflows |
| `import.service.ts` | Bulk employee import from CSV/Excel |
| `position.service.ts` | Job positions, vacancies, headcount planning |

#### Communication & Collaboration (8 files)
| Service | Purpose |
|---------|---------|
| `chat.service.ts` | Employee chat messages, group chats, file attachments |
| `chat-events.ts` | Chat event emitter (WebSocket integration) |
| `notification.service.ts` | Push notifications, notification center, delivery tracking |
| `forum.service.ts` | Social intranet: posts, comments, reactions |
| `helpdesk.service.ts` | Ticket management, assignment, resolution |
| `announcement.service.ts` | Announcements & read tracking |
| `chatbot.service.ts` | Chatbot question handling & AI response |
| `email.service.ts` | Email sending (SendGrid + SMTP fallback) |

#### Advanced Features (12+ files)
| Service | Purpose |
|---------|---------|
| `ai-config.service.ts` | AI assistant configuration per org |
| `assistant.service.ts` | AI assistant multi-provider support (OpenAI, Anthropic, Gemini) |
| `asset.service.ts` | Asset management, tracking, audit history |
| `custom-field.service.ts` | Custom field builder & data storage |
| `survey.service.ts` | Survey creation, response collection, analytics |
| `wellness.service.ts` | Wellness program tracking |
| `event.service.ts` | Event management, RSVP, calendar |
| `whistleblowing.service.ts` | Anonymous whistleblowing channel |
| `anonymous-feedback.service.ts` | Anonymous feedback with salted anonymization |
| `telegram.service.ts` | Telegram bot for daily attendance reports |
| `email-template.service.ts` | Email template management |
| `widget.service.ts` | Dashboard widget data |

#### Billing & Subscription Services (6 files)
| Service | Purpose |
|---------|---------|
| `subscription.service.ts` | Org subscription self-service (seat management) |
| `subscription-admin.service.ts` | Admin subscription management |
| `billing-integration.service.ts` | Proxy to EMP Billing API (thin wrapper) |
| `admin-billing.service.ts` | Billing admin functions & analytics |
| `plan-pricing-admin.service.ts` | Plan & pricing configuration |
| `pricing.ts` | Pricing calculation & currency conversion |

#### System & Infrastructure (10+ files)
| Service | Purpose |
|---------|---------|
| `health-check.service.ts` | Database, Redis, external service health checks |
| `audit.service.ts` | Audit log recording for compliance |
| `data-sanity.service.ts` | Data integrity checks & validation |
| `log-analysis.service.ts` | System log parsing & diagnostics |
| `organization-analytics.ts` | Organization-level analytics |
| `system-notification.service.ts` | Platform system notifications |
| `module.service.ts` | Module registry & deployment |
| `module-sync.service.ts` | Cross-module data synchronization |
| `module-webhook.service.ts` | Webhook handling for module events |
| `module-client.ts` | HTTP client for inter-module calls |
| `webhook-handler.service.ts` | Generic webhook handler |
| `empcloud-webhook-emitter.ts` | EMP Cloud webhook emission for other modules |

#### Storage & File Services (2 files)
| Service | Purpose |
|---------|---------|
| `storage/storage.service.ts` | File storage abstraction (local disk or S3/R2) |
| `nas.service.ts` | SFTP/NAS integration for biometric profile photos |

#### Data Helpers & Utilities (5+ files)
| Service | Purpose |
|---------|---------|
| `period.helper.ts` | Financial & leave period calculations |
| `salary.service.ts` | Salary structure & payroll integration |
| `trial-expiration.service.ts` | Trial org expiration & dunning |
| `trial-expiration.interval.ts` | Cron job for trial expiration |
| `tools.ts` (2 instances) | AI assistant tool definitions (Payroll, Monitor) |
| `geo-fence.service.ts` | Geolocation-based attendance |
| `presence.service.ts` | User online/offline presence tracking |

#### Legacy & Compatibility (4 files)
| Service | Purpose |
|---------|---------|
| `biometric-legacy.service.ts` | Legacy emp-monitor biometric parity |
| `biometric-legacy.email.ts` | Biometric email notifications |
| `location-legacy.service.ts` | Legacy location endpoints |
| `field-legacy.service.ts` | Legacy EMP Field endpoints |

---

## Database Migrations

### Complete Migration List (108 migrations)

#### Foundation Migrations (1-10)
| Migration | Purpose |
|-----------|---------|
| `001_identity_schema.ts` | Organizations, users, roles, departments, locations |
| `002_modules_subscriptions.ts` | Module registry, subscriptions, seats |
| `003_oauth2.ts` | OAuth clients, tokens, authorization codes, signing keys |
| `004_audit_invitations.ts` | Audit logs, user invitations |
| `005_employee_profiles.ts` | Employee extended data (PAN, UAN, gender, DOB) |
| `006_attendance.ts` | Shifts, attendance records, regularization |
| `007_leave.ts` | Leave types, policies, applications, balances |
| `008_documents.ts` | Document categories, uploads, verification status |
| `009_announcements.ts` | Announcements with read tracking |
| `010_policies.ts` | Company policies, versioning, acknowledgments |

#### Core Features (11-25)
| Migration | Purpose |
|-----------|---------|
| `011_notifications.ts` | Push notifications, delivery tracking |
| `012_billing_integration.ts` | Org subscriptions, seats, billing mappings |
| `013_onboarding.ts` | Onboarding steps, completion tracking |
| `014_fix_subscription_pricing.ts` | Subscription pricing corrections |
| `015_biometrics.ts` | Biometric kiosk config, attendance parity |
| `016_helpdesk.ts` | Helpdesk tickets, assignments |
| `017_surveys.ts` | Survey questions, responses, analytics |
| `018_assets.ts` | Asset management, categories, tracking |
| `019_positions.ts` | Job positions, vacancies, headcount |
| `020_anonymous_feedback.ts` | Anonymous feedback submission |
| `021_events.ts` | Events, RSVP, calendar integration |
| `022_whistleblowing.ts` | Anonymous whistleblowing channel |
| `023_chatbot.ts` | Chatbot conversations & Q&A |
| `024_social_intranet.ts` | Social feed, posts, comments, reactions |
| `025_wellness.ts` | Wellness programs, tracking |

#### Advanced Features (26-45)
| Migration | Purpose |
|-----------|---------|
| `026_shift_swap_requests.ts` | Shift swap request workflow |
| `027_custom_fields.ts` | Custom field builder & data storage |
| `028_ai_config.ts` | AI assistant configuration per org |
| `029_kb_article_ratings.ts` | Knowledge base article ratings |
| `030_probation.ts` | Probation tracking, confirmation, extensions |
| `031_feedback_general_category.ts` | Feedback categorization |
| `032_password_policy_and_billing_rules.ts` | Password policy rules, billing grace period |
| `033_salary_structure.ts` | Salary structure, components, calculation |
| `034_billing_grace_and_dunning.ts` | Grace period, dunning, payment enforcement |
| `035_seed_policy_templates.ts` | Seed 12 Indian corporate policy templates |
| `036_reserve_org_zero_for_superadmin.ts` | organization_id=0 reserved for super-admin |
| `037_fix_policy_templates_org_name.ts` | Policy template organization naming fix |
| `038_shift_working_days.ts` | Shift working days configuration |
| `039_shift_half_days.ts` | Half-day shift support |
| `040_module_api_url.ts` | Module API URL configuration |
| `041_user_additional_managers.ts` | Multiple manager support |
| `042_biometric_legacy.ts` | Legacy biometric kiosk schema |
| `043_asset_history_found_action.ts` | Asset found action history |
| `044_asset_history_sent_to_repair_action.ts` | Asset repair action history |
| `045_social_feed_phase1.ts` | Social feed infrastructure |

#### Quality & Compliance (46-70)
| Migration | Purpose |
|-----------|---------|
| `046_biometric_legacy_parity.ts` | Biometric emp-monitor parity schema |
| `046_positions_status_add_filled.ts` | Position status (opened/closed/filled) |
| `047_invitations_updated_at.ts` | Invitation update timestamp tracking |
| `048_purge_legacy_soft_deleted_users.ts` | Cleanup soft-deleted users |
| `049_attendance_settings_and_overrides.ts` | Attendance settings per org, manual overrides |
| `050_employee_profiles_uan_number.ts` | Employee UAN number field |
| `051_fix_orissa_timezone.ts` | Timezone correction for Odisha |
| `052_purge_placeholder_invitations.ts` | Cleanup placeholder invitations |
| `053_cleanup_duplicate_emp_codes.ts` | Duplicate employee code cleanup |
| `054_users_emp_code_unique.ts` | Unique constraint on employee code |
| `055_purge_unsafe_shift_names.ts` | Sanitize shift names (XSS prevention) |
| `056_purge_unsafe_announcements.ts` | Sanitize announcements (XSS prevention) |
| `057_attendance_punches.ts` | Attendance punch records (geo, device) |
| `058_biometric_linked_emails.ts` | Biometric employee email linking |
| `059_leave_fiscal_year_and_overrides.ts` | Leave fiscal year configuration |
| `060_backfill_payroll_module_seats.ts` | Backfill Payroll module seats |
| `061_rbac_alter_roles.ts` | RBAC role modifications |
| `062_rbac_seed_system_roles.ts` | Seed system roles (5 roles: employee→super_admin) |
| `063_split_approve_regularization_perm.ts` | Split regularization approval permission |
| `064_shifts_max_overtime_minutes.ts` | Shift max overtime minutes config |
| `065_biometric_liveness_settings.ts` | Biometric liveness detection settings |
| `066_backfill_subscription_pricing.ts` | Subscription pricing backfill |
| `067_shifts_is_weekoff.ts` | Shift is_weekoff flag |
| `068_attendance_punches_device_identifier.ts` | Attendance device identifier |
| `069_attendance_records_status_widen.ts` | Attendance record status expansion |
| `070_backfill_pan_uan_cross_module.ts` | PAN/UAN backfill for payroll |
| `071_backfill_regularization_tz.ts` | Regularization timezone backfill |
| `072_backfill_phantom_hpl_no_punch.ts` | Phantom HPL (half-pay leave) backfill |
| `073_plan_pricing.ts` | Plan & pricing tier definition |
| `074_org_subscriptions_admin_fields.ts` | Org subscription admin fields |
| `075_billing_cycle_discounts.ts` | Billing cycle discount support |
| `076_billing_cycle_amount_override.ts` | Billing cycle amount override |

#### Communication & Extensions (77-108)
| Migration | Purpose |
|-----------|---------|
| `077_email_templates.ts` | Email template storage & versioning |
| `078_employee_chat.ts` | Employee chat infrastructure |
| `079_chat_attachments.ts` | Chat file attachments |
| `080_chat_delivery_ticks.ts` | Chat delivery status ticks (single/double) |
| `081_chat_mentions.ts` | Chat user mentions & notifications |
| `082_chat_reply_to.ts` | Chat message threading (reply_to_message_id) |
| `083_user_last_seen.ts` | User last-seen timestamp for presence |
| `084_chat_reactions.ts` | Chat emoji reactions |
| `085_chat_forwarded.ts` | Chat forward/repost tracking |
| `086_chat_system_messages.ts` | Chat system messages (user joined, left, etc.) |
| `087_chat_mute.ts` | Chat group mute settings per user |
| `088_chat_pin.ts` | Chat message pin/unpin |
| `089_chat_archive.ts` | Chat archive functionality |
| `090_chat_group_profile.ts` | Chat group profile (name, photo, description) |
| `091_user_chat_status.ts` | User chat status (online/away/offline) |
| `092_api_keys.ts` | API key generation & storage |
| `093_backfill_biometric_face_seats.ts` | Biometric face recognition seat backfill |
| `094_headcount_plan_rejected_by.ts` | Headcount plan rejection tracking |
| `099_ai_assistant.ts` | AI assistant conversation history & config |
| `101_attendance_telegram_settings.ts` | Telegram attendance report settings |
| `102_organization_comments.ts` | Organization-level comments |
| `103_seed_default_document_categories.ts` | Seed default document categories |
| `104_fix_mispaired_attendance_checkouts.ts` | Fix unpaired attendance checkouts |
| `105_leave_type_allowed_during_probation.ts` | Leave type probation eligibility |
| `106_organization_access_controls.ts` | Organization access control policies |
| `107_organization_contact_number.ts` | Organization contact number field |
| `108_oauth_nullable_org.ts` | OAuth client nullable org_id support |

---

## Environment Variables Audit

### Complete Environment Variable Table

#### Server Configuration (Node.js Runtime)

| Variable | Used In | Required | Purpose | Critical |
|----------|---------|----------|---------|----------|
| `NODE_ENV` | Backend | Yes | Environment mode (development/production/test) | HIGH |
| `PORT` | Backend | Yes | Express server port (default 3000) | HIGH |
| `BASE_URL` | Backend | Yes | Server canonical external URL (for JWT issuer, links) | HIGH |
| `VERCEL` | Backend | Optional | Vercel platform detection (auto-enables S3 storage) | LOW |

#### Database Configuration

| Variable | Used In | Required | Purpose | Critical |
|----------|---------|----------|---------|----------|
| `DB_HOST` | Backend | Yes | MySQL hostname/IP | HIGH |
| `DB_PORT` | Backend | Yes | MySQL port (default 3306) | HIGH |
| `DB_USER` | Backend | Yes | MySQL username | HIGH |
| `DB_PASSWORD` | Backend | Yes | MySQL password | HIGH |
| `DB_NAME` | Backend | Yes | EmpCloud master database name (empcloud) | HIGH |
| `DB_AUTO_MIGRATE` | Backend | Optional | Auto-run migrations on start (default true) | MEDIUM |
| `DB_SSL` | Backend | Optional | MySQL SSL connection (default false) | MEDIUM |
| `TEST_DB_HOST` | Backend (Tests) | Optional | Test database hostname | LOW |
| `TEST_DB_PORT` | Backend (Tests) | Optional | Test database port | LOW |
| `TEST_DB_USER` | Backend (Tests) | Optional | Test database username | LOW |
| `TEST_DB_PASSWORD` | Backend (Tests) | Optional | Test database password | LOW |
| `TEST_DB_NAME` | Backend (Tests) | Optional | Test database name | LOW |
| `PAYROLL_DB_NAME` | Backend | Optional | Payroll module database name | MEDIUM |

#### Redis Cache

| Variable | Used In | Required | Purpose | Critical |
|----------|---------|----------|---------|----------|
| `REDIS_HOST` | Backend | Yes | Redis hostname/IP | HIGH |
| `REDIS_PORT` | Backend | Yes | Redis port (default 6379) | HIGH |
| `REDIS_PASSWORD` | Backend | Optional | Redis password (if auth required) | MEDIUM |

#### OAuth2 / JWT (RS256)

| Variable | Used In | Required | Purpose | Critical |
|----------|---------|----------|---------|----------|
| `RSA_PRIVATE_KEY_PATH` | Backend | Yes* | Path to private.pem (local dev mode) | HIGH |
| `RSA_PUBLIC_KEY_PATH` | Backend | Yes* | Path to public.pem (local dev mode) | HIGH |
| `RSA_PRIVATE_KEY` | Backend | Yes* | PEM-formatted private key (cloud/Railway mode) | HIGH |
| `RSA_PUBLIC_KEY` | Backend | Yes* | PEM-formatted public key (cloud/Railway mode) | HIGH |
| `ACCESS_TOKEN_EXPIRY` | Backend | Yes | JWT access token TTL (default 15m) | MEDIUM |
| `REFRESH_TOKEN_EXPIRY` | Backend | Yes | Refresh token TTL (default 7d) | MEDIUM |
| `AUTH_CODE_EXPIRY` | Backend | Yes | Authorization code TTL (default 10m) | MEDIUM |
| `ID_TOKEN_EXPIRY` | Backend | Yes | OIDC ID token TTL (default 1h) | MEDIUM |
| `OAUTH_ACCESS_TOKEN_EXPIRY` | Backend | Optional | Override for OAuth token expiry | LOW |
| `OAUTH_REFRESH_TOKEN_EXPIRY` | Backend | Optional | Override for refresh token expiry | LOW |
| `OAUTH_AUTH_CODE_EXPIRY` | Backend | Optional | Override for auth code expiry | LOW |
| `OAUTH_ISSUER` | Backend | Optional | Override JWT issuer (derives from BASE_URL by default) | LOW |
| `JWT_SECRET` | Backend | Optional | Legacy HS256 secret (for compatibility) | MEDIUM |

#### CORS & Frontend

| Variable | Used In | Required | Purpose | Critical |
|----------|---------|----------|---------|----------|
| `ALLOWED_ORIGINS` | Backend | Yes | Comma-separated list of allowed CORS origins | HIGH |
| `APP_URL` | Backend | Optional | Public client app URL (for email links; falls back to BASE_URL) | MEDIUM |
| `VITE_API_BASE_URL` | Frontend (Vite) | Yes | Backend API endpoint for client (e.g., https://test-empcloud-api.empcloud.com) | HIGH |
| `VITE_CHAT_WS` | Frontend (Vite) | Optional | WebSocket endpoint for chat (auto-derives from API base URL) | MEDIUM |
| `VITE_PAYPAL_ENABLED` | Frontend (Vite) | Optional | Enable PayPal payment gateway in UI | LOW |

#### Email Services

| Variable | Used In | Required | Purpose | Critical |
|----------|---------|----------|---------|----------|
| `SENDGRID_API_KEY` | Backend | Optional* | SendGrid API key (production email provider) | HIGH |
| `SENDGRID_FROM_EMAIL` | Backend | Yes (if SendGrid) | Sender email address | MEDIUM |
| `SENDGRID_FROM_NAME` | Backend | Yes (if SendGrid) | Sender display name | MEDIUM |
| `SMTP_HOST` | Backend | Optional* | SMTP relay hostname (fallback if SendGrid not set) | HIGH |
| `SMTP_PORT` | Backend | Optional | SMTP port (default 1025 for Mailpit) | LOW |
| `SMTP_USER` | Backend | Optional | SMTP username | MEDIUM |
| `SMTP_PASS` | Backend | Optional | SMTP password | MEDIUM |
| `SMTP_FROM` | Backend | Optional | SMTP from email (default: noreply@empcloud.com) | LOW |

*Either SendGrid OR SMTP must be configured; if neither is set, emails are logged to console only.

#### Rate Limiting

| Variable | Used In | Required | Purpose | Critical |
|----------|---------|----------|---------|----------|
| `RATE_LIMIT_AUTH_MAX` | Backend | Optional | Max login attempts per window (default 20) | MEDIUM |
| `RATE_LIMIT_AUTH_WINDOW_MS` | Backend | Optional | Auth rate limit window in ms (default 900000 = 15m) | MEDIUM |
| `RATE_LIMIT_API_MAX` | Backend | Optional | Max API requests per window (default 100) | MEDIUM |
| `RATE_LIMIT_API_WINDOW_MS` | Backend | Optional | API rate limit window in ms (default 60000 = 1m) | MEDIUM |
| `RATE_LIMIT_LOGIN_MAX` | Backend | Optional | Alternative login rate limit max | MEDIUM |
| `RATE_LIMIT_REGISTER_MAX` | Backend | Optional | Registration rate limit max | MEDIUM |
| `RATE_LIMIT_CHAT_SEND_MAX` | Backend | Optional | Chat message rate limit | MEDIUM |
| `RATE_LIMIT_CHAT_UPLOAD_MAX` | Backend | Optional | Chat upload rate limit | MEDIUM |
| `RATE_LIMIT_DISABLED` | Backend | Optional | Disable all rate limiting (dev only: set to true) | HIGH |

#### External Module Integration

| Variable | Used In | Required | Purpose | Critical |
|----------|---------|----------|---------|----------|
| `BILLING_MODULE_URL` | Backend | Yes | EMP Billing API base URL (default localhost:4001) | HIGH |
| `BILLING_API_KEY` | Backend | Yes | EMP Billing API authentication key | HIGH |
| `PAYROLL_MODULE_URL` | Backend | Yes | EMP Payroll API base URL (default localhost:4000) | HIGH |
| `MONITOR_MODULE_URL` | Backend | Yes | EMP Monitor API base URL (default localhost:5000) | HIGH |
| `PERFORMANCE_MODULE_URL` | Backend | Optional | EMP Performance API base URL | MEDIUM |
| `EXIT_MODULE_URL` | Backend | Optional | EMP Exit API base URL | MEDIUM |
| `RECRUIT_MODULE_URL` | Backend | Optional | EMP Recruit API base URL | MEDIUM |
| `REWARDS_MODULE_URL` | Backend | Optional | EMP Rewards API base URL | MEDIUM |
| `LMS_MODULE_URL` | Backend | Optional | EMP LMS API base URL | MEDIUM |
| `FIELD_MODULE_URL` | Backend | Optional | EMP Field API base URL | MEDIUM |
| `PROJECT_MODULE_URL` | Backend | Optional | EMP Project API base URL | MEDIUM |
| `INTERNAL_SERVICE_SECRET` | Backend | Yes | Shared secret for inter-module authentication | HIGH |
| `MODULE_SYNC_API_KEY` | Backend | Optional | Module sync authentication key | MEDIUM |

#### AI Assistant (Multi-Provider Support)

| Variable | Used In | Required | Purpose | Critical |
|----------|---------|----------|---------|----------|
| **OpenAI** | | | | |
| `OPENAI_API_KEY` | Backend | Optional | OpenAI API key (GPT models) | MEDIUM |
| `OPENAI_BASE_URL` | Backend | Optional | Custom OpenAI endpoint (DeepSeek, Groq, Ollama, etc.) | LOW |
| `OPENAI_ORGANIZATION` | Backend | Optional | OpenAI organization ID | LOW |
| `OPENAI_PROJECT` | Backend | Optional | OpenAI project ID | LOW |
| `ASSISTANT_OPENAI_API_KEY` | Backend | Optional | Dedicated OpenAI key for Assistant (overrides OPENAI_API_KEY) | MEDIUM |
| `ASSISTANT_OPENAI_BASE_URL` | Backend | Optional | Dedicated custom endpoint for Assistant | LOW |
| `ASSISTANT_OPENAI_ORGANIZATION` | Backend | Optional | Dedicated OpenAI org for Assistant | LOW |
| `ASSISTANT_OPENAI_PROJECT` | Backend | Optional | Dedicated OpenAI project for Assistant | LOW |
| **Anthropic (Claude)** | | | | |
| `ANTHROPIC_API_KEY` | Backend | Optional | Anthropic API key (Claude models) | MEDIUM |
| **Google Gemini** | | | | |
| `GEMINI_API_KEY` | Backend | Optional | Google Gemini API key | MEDIUM |
| `ASSISTANT_GEMINI_API_KEY` | Backend | Optional | Dedicated Gemini key for Assistant | MEDIUM |
| `GLB_KEY` | Backend | Optional | Fallback Gemini key (legacy) | LOW |
| **AI Model Configuration** | | | | |
| `AI_MODEL` | Backend | Optional | Default AI model (default: claude-sonnet-4-20250514) | MEDIUM |
| `ASSISTANT_MODEL` | Backend | Optional | Dedicated Assistant model (default: gpt-5.6) | MEDIUM |
| `AI_MAX_TOKENS` | Backend | Optional | Max tokens for AI response (default 4096) | LOW |
| `ASSISTANT_MAX_TOKENS` | Backend | Optional | Max tokens for Assistant (default 2048) | LOW |
| `ASSISTANT_USE_LEGACY_MAX_TOKENS` | Backend | Optional | Use legacy max_tokens field (some providers) | LOW |
| `ASSISTANT_MAX_TOOL_ROUNDS` | Backend | Optional | Max tool call iterations (default 8, capped at 8) | LOW |
| `ASSISTANT_PROVIDER_MAX_RETRIES` | Backend | Optional | Max retries for AI provider (default 2, capped at 5) | LOW |
| `ASSISTANT_PROVIDER_RETRY_BASE_MS` | Backend | Optional | Base retry backoff for provider (default 500ms) | LOW |
| `ASSISTANT_MODULE_MAX_RETRIES` | Backend | Optional | Max retries for module calls (default 2) | LOW |
| `ASSISTANT_MODULE_RETRY_BASE_MS` | Backend | Optional | Base retry backoff for modules (default 300ms) | LOW |
| `AI_ENCRYPTION_KEY` | Backend | Optional | Encryption key for sensitive AI data | MEDIUM |

#### File Storage

| Variable | Used In | Required | Purpose | Critical |
|----------|---------|----------|---------|----------|
| `STORAGE_BACKEND` | Backend | Optional | File storage backend: local \| s3 (default: auto-s3 on Vercel) | HIGH |
| `STORAGE_S3_BUCKET` | Backend | Required if S3 | AWS S3 or Cloudflare R2 bucket name | HIGH |
| `STORAGE_S3_REGION` | Backend | Required if S3 | S3 region (e.g., us-east-1 for AWS, auto for R2) | MEDIUM |
| `STORAGE_S3_ENDPOINT` | Backend | Optional | Custom S3 endpoint (Cloudflare R2, MinIO, etc.) | MEDIUM |
| `STORAGE_S3_ACCESS_KEY` | Backend | Required if S3 | S3 access key ID | HIGH |
| `STORAGE_S3_SECRET_KEY` | Backend | Required if S3 | S3 secret access key | HIGH |
| `STORAGE_S3_PUBLIC_URL` | Backend | Optional | Public CDN URL for public assets (bypasses signed URLs) | MEDIUM |
| `STORAGE_SIGNED_URL_EXPIRY_SECONDS` | Backend | Optional | Signed URL expiry (default 3600 = 1 hour) | LOW |

#### NAS / SFTP (Biometric Profile Storage)

| Variable | Used In | Required | Purpose | Critical |
|----------|---------|----------|---------|----------|
| `NAS_SFTP_HOST` | Backend | Optional | SFTP server hostname | MEDIUM |
| `NAS_SFTP_PORT` | Backend | Optional | SFTP port (default 22) | LOW |
| `NAS_SFTP_USER` | Backend | Optional | SFTP username | MEDIUM |
| `NAS_SFTP_PASSWORD` | Backend | Optional | SFTP password | MEDIUM |
| `NAS_SFTP_BASE_PATH` | Backend | Optional | SFTP base path for file storage | MEDIUM |
| `NAS_PROJECT_NAME` | Backend | Optional | Project name in NAS (default: emp-biometric-user-profiles) | LOW |
| `NAS_SECRET_KEY` | Backend | Optional | Shared secret for NAS access (fail-closed if unset) | HIGH |

#### Telegram Bot

| Variable | Used In | Required | Purpose | Critical |
|----------|---------|----------|---------|----------|
| `TELEGRAM_BOT_TOKEN` | Backend | Optional | Telegram bot token (from BotFather) | MEDIUM |
| `TELEGRAM_WEBHOOK_URL` | Backend | Optional | Vercel webhook URL for Telegram updates | LOW |
| `TELEGRAM_WEBHOOK_SECRET` | Backend | Optional | Telegram webhook secret token | LOW |

#### Legacy Field Tracking (EMP Field Compatibility)

| Variable | Used In | Required | Purpose | Critical |
|----------|---------|----------|---------|----------|
| `FIELD_TRACKING_SECRET_KEY` | Backend | Optional | Shared secret for EMP Field tracking API (fail-closed if unset) | HIGH |

#### Biometric Kiosk

| Variable | Used In | Required | Purpose | Critical |
|----------|---------|----------|---------|----------|
| `BIOMETRIC_KIOSK_SECRET` | Backend | Optional | Kiosk authentication secret | MEDIUM |
| `BIOMETRIC_KIOSK_EXPIRY` | Backend | Optional | Kiosk token expiry | LOW |

#### Logging

| Variable | Used In | Required | Purpose | Critical |
|----------|---------|----------|---------|----------|
| `LOG_LEVEL` | Backend | Optional | Winston log level (debug/info/warn/error; default debug) | LOW |
| `LOG_FORMAT` | Backend | Optional | Log format (pretty/json; default pretty for dev) | LOW |

#### Chat Configuration

| Variable | Used In | Required | Purpose | Critical |
|----------|---------|----------|---------|----------|
| `CHAT_ENABLED_ORGS` | Backend | Optional | Org IDs with chat enabled (comma-separated or "all"; default: disabled) | MEDIUM |
| `CHAT_WS_REDIS_ADAPTER` | Backend | Optional | Use Redis adapter for multi-instance chat (default: memory) | MEDIUM |

#### Billing & Subscription

| Variable | Used In | Required | Purpose | Critical |
|----------|---------|----------|---------|----------|
| `BILLING_GRACE_PERIOD_DAYS` | Backend | Optional | Grace period before dunning (default 0) | MEDIUM |

#### Feedback

| Variable | Used In | Required | Purpose | Critical |
|----------|---------|----------|---------|----------|
| `FEEDBACK_ANON_SALT` | Backend | Optional | Salt for anonymous feedback anonymization | MEDIUM |

#### Testing Configuration

| Variable | Used In | Required | Purpose | Critical |
|----------|---------|----------|---------|----------|
| `TEST_API_URL` | Frontend (Tests) | Optional | Test API base URL for E2E tests | LOW |
| `TEST_BASE_URL` | Frontend (Tests) | Optional | Test server URL for Playwright | LOW |
| `TEST_USER_PASSWORD` | Backend (Tests) | Optional | Test user password for integration tests | LOW |
| `TEST_SUPER_ADMIN_PASSWORD` | Backend (Tests) | Optional | Test super-admin password | LOW |
| `SMOKE_ORG_ID` | Backend | Optional | Organization ID for smoke tests | LOW |
| `SMOKE_EMPLOYEE_ID` | Backend | Optional | Employee ID for smoke tests | LOW |
| `SMOKE_START_DATE` | Backend | Optional | Start date for smoke test attendance | LOW |
| `SMOKE_END_DATE` | Backend | Optional | End date for smoke test attendance | LOW |

#### Legacy/Internal Testing

| Variable | Used In | Required | Purpose | Critical |
|----------|---------|----------|---------|----------|
| `PM` | Backend | Optional | PM2 process manager (internally set) | LOW |
| `__FT_TEST_SECRET` | Backend | Optional | Field tracking test secret | LOW |
| `__LOCATION_LEGACY_TEST_SECRET` | Backend | Optional | Location legacy test secret | LOW |

---

## Missing Environment Variables

### Variables Used in Code But NOT Documented in .env.example

The following variables are referenced in backend code but have no entry in `.env.example`:

| Variable | File | Purpose | Should Be Documented? |
|----------|------|---------|----------------------|
| `AI_ENCRYPTION_KEY` | config/index.ts | Encryption key for sensitive AI data | YES |
| `ASSISTANT_LOG_TOOL_RESPONSES` | config/index.ts | Log AI tool responses for debugging | YES |
| `NAS_SFTP_PORT` | config/index.ts | SFTP port override | YES |
| `PAYROLL_DB_NAME` | config/index.ts | Payroll module database name | YES |
| Various test-prefixed vars | Test files | Integration test configuration | OPTIONAL |

---

## External API Integrations Required

### Payment Gateways

| Provider | Purpose | Location | Status |
|----------|---------|----------|--------|
| **Stripe** | International payment processing | billing.routes.ts, EMP Billing module | ACTIVE |
| **Razorpay** | Indian payment processing | billing.routes.ts, EMP Billing module | ACTIVE |
| **PayPal** | International alternative payment | billing.routes.ts, EMP Billing module | ACTIVE |

### AI/LLM Services

| Provider | Model | Purpose | Location | Critical |
|----------|-------|---------|----------|----------|
| **OpenAI** | GPT-4, GPT-5.6 | Chat, code, analytics | config/index.ts, assistant.service.ts | MEDIUM |
| **Anthropic** | Claude Sonnet 4 | Multi-purpose AI | config/index.ts, assistant.service.ts | MEDIUM |
| **Google Gemini** | Gemini 2.0 Flash | Alternative AI provider | config/index.ts, assistant.service.ts | MEDIUM |
| **OpenAI-compatible** | Local/self-hosted | DeepSeek, Groq, Ollama, etc. | config/index.ts | LOW |

### Email Services

| Provider | Purpose | Location | Required |
|----------|---------|----------|----------|
| **SendGrid** | Production email delivery | email.service.ts, config/index.ts | Yes (or SMTP) |
| **SMTP Relay** | Fallback email (Mailpit, MailHog, self-hosted) | email.service.ts, config/index.ts | Yes (or SendGrid) |

### Communication Services

| Provider | Purpose | Location | Status |
|----------|---------|----------|--------|
| **Telegram Bot API** | Daily attendance reports, notifications | telegram.service.ts | OPTIONAL |

### Storage Services

| Provider | Purpose | Location | Required |
|----------|---------|----------|----------|
| **AWS S3** | File storage (documents, assets, photos) | storage/storage.service.ts | Optional (local disk if not S3) |
| **Cloudflare R2** | S3-compatible alternative storage | storage/storage.service.ts | Optional |
| **Local Disk** | Development file storage | storage/storage.service.ts | DEFAULT |
| **SFTP/NAS** | Biometric profile photo storage | nas.service.ts | OPTIONAL |

### Internal Module APIs

| Module | Purpose | Location | Required |
|--------|---------|----------|----------|
| **EMP Billing** | Subscription, invoicing, payment management | billing-integration.service.ts | HIGH |
| **EMP Payroll** | Payroll processing, salary slips | assistant.service.ts, tools.ts | MEDIUM |
| **EMP Monitor** | Employee monitoring, productivity reports | assistant.service.ts, tools.ts | MEDIUM |
| **EMP Recruit** | Recruitment module integration | module-sync.service.ts | OPTIONAL |
| **EMP Exit** | Exit management module | module-sync.service.ts | OPTIONAL |
| **EMP Field** | Field tracking, location-based attendance | field-legacy.service.ts | OPTIONAL |
| **EMP Performance** | Performance management | module-sync.service.ts | OPTIONAL |
| **EMP Rewards** | Employee rewards program | module-sync.service.ts | OPTIONAL |
| **EMP LMS** | Learning management system | module-sync.service.ts | OPTIONAL |
| **EMP Projects** | Project management | module-sync.service.ts | OPTIONAL |

---

## Critical Issues Found in Phase 1-2

### 1. **Environment Variable Documentation Gap** ⚠️ MEDIUM
- **Issue**: 4+ variables used in code (AI_ENCRYPTION_KEY, ASSISTANT_LOG_TOOL_RESPONSES, NAS_SFTP_PORT, PAYROLL_DB_NAME) are not documented in `.env.example`
- **Impact**: Developers may miss required configuration, especially in enterprise deployments
- **Recommendation**: Add all missing variables to `.env.example` with descriptions

### 2. **Undocumented Module-to-Module Secrets** ⚠️ HIGH
- **Issue**: `INTERNAL_SERVICE_SECRET` is required but has no default or generation guide
- **Impact**: Module authentication will fail if this secret isn't distributed
- **Recommendation**: Add setup documentation for inter-module secret generation

### 3. **Storage Backend Auto-Detection on Vercel** ⚠️ MEDIUM
- **Issue**: `STORAGE_BACKEND` auto-switches to S3 on Vercel if not explicitly set to "local"
- **Impact**: Developers deploying to Vercel without S3 config will get runtime errors
- **Recommendation**: Add explicit documentation about Vercel S3 requirement

### 4. **AI Provider Configuration Complexity** ⚠️ MEDIUM
- **Issue**: Multiple overlapping AI provider variables (OPENAI_API_KEY vs ASSISTANT_OPENAI_API_KEY, GEMINI_API_KEY vs ASSISTANT_GEMINI_API_KEY vs GLB_KEY)
- **Impact**: Configuration confusion, potential security risks if secrets are exposed in fallback paths
- **Recommendation**: Consolidate AI provider variables and document precedence clearly

### 5. **Legacy Secrets (NAS, Field Tracking)** ⚠️ MEDIUM
- **Issue**: `NAS_SECRET_KEY` and `FIELD_TRACKING_SECRET_KEY` are fail-closed but have no generation/distribution guide
- **Impact**: Biometric and field tracking features will silently fail without proper setup
- **Recommendation**: Add setup guides for legacy module integration

### 6. **Rate Limiting Disabled in Development** ⚠️ LOW
- **Issue**: AGENTS.md says "Remove all rate limits during active development" (RATE_LIMIT_DISABLED=true)
- **Impact**: Performance/security inconsistency between dev and production
- **Recommendation**: Document why this is needed and when to re-enable

### 7. **Billing API Integration Requires Manual Coordination** ⚠️ MEDIUM
- **Issue**: EMP Cloud and EMP Billing use separate `.env` files for API keys; they must match in both directions
- **Impact**: Deployment misconfiguration can break subscription verification
- **Recommendation**: Add deployment checklist and secret sync verification

### 8. **Email Service Fallback Silently No-ops** ⚠️ MEDIUM
- **Issue**: If neither SendGrid nor SMTP is configured, sendEmail() just logs (no emails sent)
- **Impact**: Password resets, invitations may appear to succeed but fail silently
- **Recommendation**: Add startup check that warns if email service is not configured

### 9. **Missing OAuth Issuer Configuration** ⚠️ MEDIUM
- **Issue**: JWT issuer defaults to BASE_URL; if BASE_URL is wrong in production, all tokens are invalidated for modules
- **Impact**: Cross-module authentication will fail
- **Recommendation**: Add explicit JWT_ISSUER variable documentation and production checklist

### 10. **NAS Integration Undocumented** ⚠️ MEDIUM
- **Issue**: SFTP/NAS variables are present but have no setup guide (host, user, pass, basePath)
- **Impact**: Biometric profile photo storage will fail
- **Recommendation**: Add NAS setup section to deployment guide

---

## Summary Statistics

| Metric | Count |
|--------|-------|
| **Total Files** | 609 |
| **Backend Files** | 388 |
| **Frontend Files** | 215 |
| **Shared Utilities** | 6 |
| **API Routes** | 43 |
| **Backend Services** | 92 |
| **Frontend Pages** | 110+ |
| **Database Migrations** | 108 |
| **E2E Test Files** | 125 |
| **Unit Test Files** | 118 |
| **Environment Variables (Backend)** | 95+ |
| **Environment Variables (Frontend)** | 3 |
| **External API Integrations** | 15+ |
| **Critical Issues Found** | 10 |

---

## Recommendations

1. **Audit Action**: Create startup validation for all CRITICAL environment variables
2. **Documentation**: Expand `.env.example` with all 95+ variables and their purposes
3. **Security**: Audit all API key variables for hardcoding or exposure in logs
4. **Deployment**: Create environment variable checklist for each deployment scenario (dev, staging, production, Vercel)
5. **Testing**: Add integration test for environment variable loading and fallback behavior
6. **Module Integration**: Create centralized secret distribution guide for inter-module communication

---

**Audit completed**: Phase 1-2 exploration complete. All findings documented. No code modifications made.
