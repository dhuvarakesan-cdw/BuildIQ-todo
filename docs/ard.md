# Architecture Requirements Document (ARD)

## Document Metadata

- **Product/Application:** Private Todo List (working name)
- **Document ID:** ARD-PRIVATE-TODO
- **Version:** Draft
- **Status:** Draft
- **Architecture Owner:** TBD (ARC-OQ-001)
- **Contributors:** TBD (ARC-OQ-001)
- **Last Updated:** TBD (ARC-OQ-001)
- **Reference PRD:** `PRD.md`

---

## 1. Architecture Summary

Serve a responsive React app and a FastAPI backend from the same Render service. Each hosted environment runs one web instance with a persistent disk for its own SQLite task database. Supabase Auth provisions the single invited account, issues and verifies one-time email links, and manages authentication sessions. FastAPI enforces the invited account boundary for every task read and write. A successful save is immediately visible on the submitting device; another signed-in device sees it after refreshing or reopening the list. The design favors straightforward pilot operations over horizontal scale and accepts single-instance downtime subject to tested recovery targets.

## 2. Architecture Drivers

- **PRD-FR-001** — Grant access to one invited account through one-time email links; let the user request a fresh link when one expires or has already been used.
- **PRD-FR-002** — Save a required title, show the saved task without a refresh, and retain the input when a save fails.
- **PRD-FR-003** — Show all saved tasks newest first, retain them for the life of the account, and retrieve cross-device changes on refresh or reopen.
- **PRD-NFR-001** — Prevent unauthorized task reads and writes, including direct requests to the API.
- **PRD-NFR-002** — Support sign-in, creation, and list viewing in desktop and mobile browsers.
- **CON-001** — Support one invited account on desktop and mobile web browsers.
- **CON-002** — Expose only task creation and viewing; keep saved tasks visible for the life of the account.
- **CON-003** — No fixed delivery date, budget cap, mandated provider, or special compliance requirement was identified in the approved Product Requirements. The architecture interview selected the technologies in Section 5.

## 3. Architecture Principles

1. Enforce privacy and account boundaries at the backend, not in the UI.
2. Acknowledge a task save only after durable commit, and make a retry safe when the browser cannot tell whether that commit occurred.
3. Reuse established repository and platform patterns where appropriate.
4. Keep presentation, orchestration, domain, integration, and persistence concerns separated.

## 4. System Context

### 4.1 Actors

- **Invited small-business user (PERSONA-001)** — Accepts the invitation, signs in on desktop or mobile, creates and views tasks, and can sign out of the current browser.
- **Pilot operator** — Provisions the invited account, configures the verified email sender, handles delivery issues, operates hosted environments, and responds to downtime and backup alerts. Named owner: ARC-OQ-001.

### 4.2 External Systems

| ID | System | Purpose | Interface | Owner |
|---|---|---|---|---|
| EXT-001 | Supabase Auth | Provision the invited identity; issue and verify one-time links; manage authentication sessions | Auth API/SDK over HTTPS; operator console; browser confirmation flow | Supabase operates the service; pilot operator owns project and account configuration |
| EXT-002 | Transactional email service | Deliver invitations and sign-in messages from a verified sender domain | Custom SMTP from EXT-001 using TLS | Provider TBD (ARC-OQ-003); pilot operator owns sender setup and delivery support |
| EXT-003 | Render | Run the web service, provide persistent disk storage, and expose platform health and logs | Version-controlled Blueprint, HTTPS service ingress, persistent disk mount, platform console | Render operates the platform; pilot operator owns deployment and incident response |
| EXT-004 | Off-instance backup storage | Keep recoverable SQLite snapshots independent of the Render disk | Encrypted snapshot transfer and retrieval; service and interface TBD (ARC-OQ-004) | Pilot operator |

## 5. Technology Stack

| Layer | Technology | Version/Constraint | Rationale |
|---|---|---|---|
| Frontend | React | Use the repository-supported React stack | Standard frontend technology stack for generated applications. |
| Backend | FastAPI | Use the repository-supported FastAPI stack | Standard backend API technology stack for generated applications. |
| Data | SQLite | One authoritative task database on each hosted environment's persistent disk; runtime version TBD (ARC-OQ-002) | The selected database is sufficient for a single-account pilot and avoids a separate database service. |
| Hosting | Render | One managed web instance and one persistent disk per hosted environment | Enables shared server-side storage across devices and preserves tasks across ordinary redeploys without coordinating multiple writers across instances. |
| Authentication | Supabase Auth | Public sign-up disabled; provider-default link and session durations documented before launch | Delegates identity and link handling while keeping task authorization in FastAPI. |
| Email | Transactional provider via Supabase custom SMTP | Verified sender domain; provider TBD (ARC-OQ-003) | Gives the operator a supported delivery path for invitation and sign-in email. |

## 6. Logical Architecture

### 6.1 Components

#### COMP-001 — React Web App

- **Responsibility:** Render sign-in and recovery, a title-only form, and the newest-first list. Distinguish loading, empty, and failed-read states. Keep a failed title in the form and retain the logical submission key for retry. Provide visible sign-out.
- **Inputs:** Browser actions; authenticated API responses; sign-in status or recovery feedback.
- **Outputs:** Same-origin sign-in, list, save, and sign-out requests; accessible UI feedback.
- **Dependencies:** COMP-002 and COMP-003 through app interfaces.
- **Repository Area:** `TBD` (ARC-OQ-002).

#### COMP-002 — FastAPI Task Service and Web Host

- **Responsibility:** Serve the built React app, validate task requests, enforce the invited account on every task operation, and return only committed tasks.
- **Inputs:** Browser session, list requests, title and submission key on create.
- **Outputs:** Private task list, committed task representation, or a sanitized error.
- **Dependencies:** COMP-003 for authentication and COMP-004 for persistence.
- **Repository Area:** `TBD` (ARC-OQ-002).

#### COMP-003 — Auth Integration

- **Responsibility:** Coordinate link request and confirmation with Supabase, resolve the authenticated identity for FastAPI, and terminate the current browser's session at sign-out.
- **Inputs:** Email link request, confirmation credential, existing app session, sign-out request, and configured invited Supabase user ID.
- **Outputs:** Neutral link-request feedback, a secure browser session after verification, sign-in recovery feedback, or an authenticated subject for authorization.
- **Dependencies:** EXT-001; email delivery through EXT-002.
- **Repository Area:** `TBD` (ARC-OQ-002).

#### COMP-004 — SQLite Task Repository

- **Responsibility:** Persist titles, account ownership, creation order, and submission keys. Apply migrations and enforce transactional deduplication.
- **Inputs:** Authorized account ID, validated title, submission key, and read requests.
- **Outputs:** Newly committed or previously committed task, ordered task rows, or repository error.
- **Dependencies:** SQLite runtime and the EXT-003 persistent disk in hosted environments.
- **Repository Area:** `TBD` (ARC-OQ-002).

#### COMP-005 — Backup and Restore Operations

- **Responsibility:** Produce consistent task database snapshots, verify that recoverable copies are current, and restore a compatible database when required.
- **Inputs:** Task database, schema version, backup destination and credentials, and operator recovery instructions.
- **Outputs:** Verified snapshots, backup health and failure signals, and restore-drill evidence.
- **Dependencies:** COMP-004, EXT-003, and EXT-004.
- **Repository Area:** `TBD` (ARC-OQ-002).

### 6.2 Data Flow

1. The operator provisions the single user in Supabase, configures FastAPI with that user's stable Supabase ID, and issues the invitation. A returning user requests a fresh link through the app. Supabase issues the link, and the configured SMTP service delivers it.
2. The browser opens the app's confirmation page. The app completes confirmation with Supabase, verifies the returned identity against the configured user ID, and establishes a browser session only for a match. An expired or used link returns the user to link recovery without granting a new session.
3. On task submission, React sends a title and a key for that logical submission. FastAPI authorizes the request and validates the title. SQLite either commits a new task and its key together or returns the task associated with a matching prior submission. React displays the committed result without requiring a reload.
4. On list open or refresh, FastAPI authorizes the browser and reads the current saved tasks from SQLite in descending insertion order. Both devices read from the same database in the same environment; neither the browser nor Supabase is a task system of record.
5. Backup operations create a consistent snapshot and store it off the instance disk. The operator monitors its recoverability and uses the tested restore runbook after disk loss or an incompatible release rollback.

## 7. Architecture Decisions

### ARD-DEC-001 — Single Deployable Web Application

- **Status:** Proposed
- **Related Requirements:** PRD-FR-002, PRD-FR-003, PRD-NFR-001, PRD-NFR-002

**Decision**

Serve React and the FastAPI interfaces on one origin from the same Render deployment. Keep web, authentication, task orchestration, and storage modules separate within the application.

**Rationale**

A single deployment fits the pilot and avoids cross-origin session configuration while preserving clear component boundaries.

**Consequences**

- Frontend and backend ship together. There is no independent web tier or separate task microservice.

**Alternatives Considered**

- Separate frontend hosting and API deployment: adds cross-origin and release coordination without a pilot requirement for independent scaling.

### ARD-DEC-002 — SQLite on a Render Persistent Disk

- **Status:** Accepted
- **Related Requirements:** PRD-FR-002, PRD-FR-003

**Decision**

Use SQLite on a Render persistent disk attached to a single web instance per hosted environment. Store hosted test and pilot data separately. Store and verify backups off the source disk as described in ARD-OPS-002.

**Rationale**

This satisfies the selected SQLite and Render topology, gives both browsers the same authoritative list, and keeps tasks across ordinary application redeploys.

**Consequences**

- A disk or instance outage can interrupt service. There is no automatic failover or horizontal scaling in the pilot topology.

**Alternatives Considered**

- Managed PostgreSQL and managed SQLite-compatible storage: not selected; the user chose SQLite on a persistent disk attached to the web service.

### ARD-DEC-003 — Managed Invite-Only Authentication

- **Status:** Accepted
- **Related Requirements:** PRD-FR-001, PRD-NFR-001

**Decision**

Use Supabase Auth with public sign-up disabled. The operator provisions and invites the sole account. FastAPI checks the verified Supabase user ID against the configured invited ID. Use transactional SMTP and a verified sender domain. Keep the provider's default link and session durations, record their effective settings before launch, and expose current-browser sign-out.

**Rationale**

The managed service handles email link and session lifecycles without delegating the app's single-account authorization boundary.

**Consequences**

- Sign-in depends on the invited inbox, Supabase Auth, and SMTP delivery. The operator owns provisioning and delivery support.

**Alternatives Considered**

- App-owned links and sessions, Firebase Authentication, and custom shorter durations were not selected.

### ARD-DEC-004 — Retry-Safe Task Creation

- **Status:** Accepted
- **Related Requirements:** PRD-FR-002, PRD-FR-003

**Decision**

Use a client-generated key per logical submission, with a database uniqueness constraint scoped to the invited account. Commit the key and task atomically. Retry the same key with the same title after an uncertain result. A separate intentional submission may have the same title and uses a new key.

**Rationale**

The browser can lose the response after a successful commit. Retrying must recover the result without creating a duplicate or forcing the user to check the list first.

**Consequences**

- Retain each successful submission key with its task. The UI distinguishes retrying an unchanged submission from starting a new one.

**Alternatives Considered**

- Refreshing and asking the user to check for a prior task cannot reliably distinguish duplicates from deliberate reuse of a title.

### ARD-DEC-005 — Isolated Environments and Versioned Operations

- **Status:** Accepted
- **Related Requirements:** PRD-FR-001, PRD-FR-003, PRD-NFR-001

**Decision**

Use local development, a separate hosted test environment, and a live pilot environment. Version the hosted infrastructure in a Render Blueprint. Redeploy the last known-good version when its schema is compatible; use the tested restore procedure otherwise. Use platform logs, request IDs, basic metrics, and operator alerts as specified in Section 12.

**Rationale**

Hosted test can exercise real email, persistence, recovery, and performance without using the pilot account or copying its tasks.

**Consequences**

- The operator manages isolated credentials, configuration, test data, and backup destinations or access boundaries.

**Alternatives Considered**

- Local-only testing and dashboard-only deployment configuration were not selected. A dedicated audit store and distributed tracing were deferred.

### ARD-DEC-006 — Critical-Path Release Gates

- **Status:** Accepted
- **Related Requirements:** PRD-FR-001, PRD-FR-002, PRD-FR-003, PRD-NFR-001, PRD-NFR-002

**Decision**

Require a successful React build, frontend and backend lint, passing critical-path tests, no known high or critical vulnerabilities, and a dependency SBOM. Do not impose a line-coverage percentage.

**Rationale**

The gate focuses on the behaviors that can block pilot access, disclose tasks, or lose or duplicate a saved task.

**Consequences**

- A successful build alone is not enough to release; retain test, scan, and SBOM evidence for the release candidate.

**Alternatives Considered**

- An additional percentage-based threshold and a critical-only security gate were not selected.

## 8. API and Integration Architecture

The app-owned interface names and payloads below are proposed implementation contracts. Provider-specific link mechanics are tracked in ARC-OQ-003.

### ARD-API-001 — Link Request and Email Delivery

- **Type:** REST (app-facing request and Supabase Auth integration; provider delivery via SMTP)
- **Operation/Topic:** `POST /api/v1/auth/links`; Supabase Auth invitation and link-request operations
- **Provider:** COMP-003 and EXT-001
- **Consumers:** COMP-001; pilot operator for initial invitation
- **Authentication:** App link request is unauthenticated and rate limited; initial invitation requires operator access to Supabase.
- **Versioning:** App path `v1`; provider API/SDK compatibility pinned and tested with the release.

**Request/Input Contract**

The browser submits an email address. Supabase may send a link only for the pre-provisioned invited identity and must not create accounts through the app's request path. The operator uses the managed invitation workflow for first access.

**Response/Output Contract**

Return neutral feedback for a well-formed address without disclosing whether it is invited. A fresh link directs the recipient to the configured environment's confirmation page.

**Error Handling**

Report malformed input and throttling without exposing account membership. If a link expires, was used, or does not arrive, the user can request a fresh link; unresolved delivery issues go to the pilot operator. Do not log addresses or link contents.

### ARD-API-002 — Link Confirmation and Browser Sign-Out

- **Type:** REST
- **Operation/Topic:** `GET /auth/confirm`, `POST /api/v1/auth/confirm`, `POST /api/v1/auth/sign-out`
- **Provider:** COMP-003 and EXT-001
- **Consumers:** COMP-001 and the invited browser opening the email link
- **Authentication:** Supabase one-time proof for confirmation; current-browser session for sign-out.
- **Versioning:** App API path `v1`; confirmation landing URL configured per environment.

**Request/Input Contract**

The landing page accepts the configured Supabase proof format. Proposed flow: a browser confirmation action submits that proof for verification; landing-page navigation alone does not consume it. Sign-out acts on the current browser session only.

**Response/Output Contract**

Successful confirmation establishes an app session tied to the verified invited account and redirects to a clean, token-free list URL. Sign-out invalidates the app session, ends the corresponding provider session for that browser, and clears the browser cookie without signing the other device out.

**Error Handling**

Reject invalid, expired, already-used, or wrong-account proofs without issuing credentials. Show the user how to request a fresh link. Use safe error messages and never include the proof or session credentials in logs or subsequent URLs.

### ARD-API-003 — Read Saved Tasks

- **Type:** REST
- **Operation/Topic:** `GET /api/v1/tasks`
- **Provider:** COMP-002
- **Consumers:** COMP-001
- **Authentication:** Valid session for the configured invited Supabase user ID.
- **Versioning:** URL path `v1`.

**Request/Input Contract**

No task filters or account identifiers are accepted. FastAPI resolves the account from the authenticated session.

**Response/Output Contract**

Return `200` and an ordered array of saved task objects with `id` and `title`, newest first. An empty array means the read succeeded and there are no saved tasks. Task responses are not reusable from a browser or intermediary cache after sign-out.

**Error Handling**

Unauthenticated or unauthorized requests return `401` or `403`, with no titles. A read failure is not an empty list; show a load error with a retry action (assumption; ARC-OQ-006). Signing in again is required if the session is no longer valid.

### ARD-API-004 — Create or Recover a Task Submission

- **Type:** REST
- **Operation/Topic:** `POST /api/v1/tasks`
- **Provider:** COMP-002
- **Consumers:** COMP-001
- **Authentication:** Valid session for the configured invited Supabase user ID.
- **Versioning:** URL path `v1`.

**Request/Input Contract**

JSON contains `title`; `Idempotency-Key` carries a client-generated identifier for the submission, not a user-entered task field. Reject blank and whitespace-only titles. The title length limit remains open (ARC-OQ-005). Do not accept a client-supplied owner or task ID.

**Response/Output Contract**

Return `201` with the committed `{id, title}` for a new save, or `200` with the same task for a replay of the same key and title. The UI inserts the committed result once without a refresh and clears the form only after confirmation.

**Error Handling**

Return `401` or `403` without writing for an unauthorized request, `422` for invalid input, and `409` if an existing key is reused for a different title. On a confirmed pre-commit failure, report that the task was not saved; on an uncertain outcome, report that the save could not be confirmed. In either case, retain the title and let the user retry the unchanged submission with its original key. Changing the title starts a new submission; the previous title may already have been saved if its result was uncertain.

## 9. Data Architecture

### DATA-001 — Task and Submission Record

- **Purpose:** Persist the title, stable task ID and insertion order, invited account ID, and request key. The server-generated insertion order provides deterministic newest-first ordering even for closely spaced writes.
- **System of Record:** SQLite task database on the environment's persistent disk.
- **Classification:** Internal. Titles contain routine internal business information only, with no customer, employee, or other sensitive personal data.
- **Retention:** Keep successful tasks and their associated submission keys for the life of the account; no user-facing edit, delete, completion, archive, or automatic hide operation. Backup retention and account-closure handling remain open (ARC-OQ-004).
- **Key Relationships:** Many tasks belong to the one invited DATA-002 identity; the pair of account ID and submission key is unique. Equal titles are allowed across distinct submissions.

### DATA-002 — Invited Identity and Session State

- **Purpose:** Admit only the designated identity and maintain sign-in independently on each browser.
- **System of Record:** Supabase Auth for identity, one-time proof redemption, and managed session lifecycle. FastAPI configuration holds the permitted subject ID; app-side session records, if used, are not task records.
- **Classification:** Confidential identity metadata; restricted authentication credentials.
- **Retention:** Use Supabase defaults for link and session validity and document effective values before launch. Do not retain expired proof or session material in app logs or task backups. App session persistence details remain open (ARC-OQ-003).
- **Key Relationships:** A stable Supabase user ID owns all DATA-001 tasks in that environment. Multiple browser sessions may refer to the same identity.

### Data Migration

- **Required:** No legacy data migration identified.
- **Approach:** Start with an empty pilot list and no import (assumption; ARC-OQ-007). Track SQLite schema migrations in version control, apply them to hosted test before pilot use, and take a verified pre-change backup before a potentially incompatible change.

## 10. Security Architecture

### ARD-SEC-001 — Enforce the Invited Account Boundary

- **Related Requirements:** PRD-FR-001, PRD-NFR-001

The implementation must:

- Verify the current Supabase-backed session and compare its authenticated subject with the configured invited user ID on every task read and write. Fail closed if the session or allowed subject is absent or invalid.
- Disable public sign-up, prevent sign-in link requests from auto-provisioning accounts, and bind confirmation URLs to the intended environment. Provide fresh-link recovery and a visible sign-out that invalidates the current browser's app session.

The implementation must not:

- Trust a user ID or email supplied by the browser as authorization, disclose task titles without authorization, or expose provider administration credentials to the browser.

### ARD-SEC-002 — Protect Browser Sessions and Internal Data

- **Related Requirements:** PRD-FR-001, PRD-FR-002, PRD-FR-003, PRD-NFR-001

The implementation must:

- Use HTTPS and a same-origin secure session transport. Proposed browser contract: `Secure`, `HttpOnly` cookies with an appropriate `SameSite` policy, anti-CSRF protection on state-changing requests, and server-side invalidation of the signed-out browser session. Resolve provider/session adapter details under ARC-OQ-003.
- Render titles as text, use parameterized SQLite queries, prevent session and task response caching, and keep confirmation URLs and credentials out of referrers and telemetry.
- Encrypt data at rest and in transit, including backups. Verify hosted disk encryption and document backup encryption and key handling before launch (ARC-OQ-004).

The implementation must not:

- Record task titles, email addresses, sign-in tokens, or session credentials in application logs. Do not expose task data through diagnostic endpoints or copy pilot task data into hosted test.

### Security Controls

- **Authentication:** Supabase invite-only links, configured with provider defaults; verify one-time use, expiry, fresh-link recovery, and current-browser sign-out in hosted test. Rate-limit link requests without revealing account membership.
- **Authorization:** FastAPI checks the invited subject for every task operation and scopes database reads and writes to it.
- **Secrets Management:** Store provider credentials, session secrets, SMTP credentials, and backup credentials in the appropriate managed secret settings, separate by environment. Keep values out of the Blueprint, source, browser bundle, and logs. Limit operator privileges and document rotation procedures before launch.
- **Encryption:** Require TLS for public HTTPS, provider APIs, SMTP, and remote backups. Verify encryption for the managed persistent disk and the off-instance backup store. Store any server-side session credentials encrypted at rest, separate from task backups.
- **Audit Logging:** Record minimally scoped sign-in, sign-out, and access-denial outcomes with timestamps and request IDs, without identity values or credentials. Use managed operator access to provider-side logs for provisioning and mail troubleshooting.
- **Dependency/CVE Scanning:** Scan locked React and FastAPI dependencies and the deployed runtime or image as applicable. Any known high or critical vulnerability blocks pilot release.
- **SBOM:** Required for the release candidate; generate and retain a dependency SBOM covering frontend and backend dependencies. Tool and format are TBD (ARC-OQ-008).
- **Compliance:** No special compliance obligations were identified for the pilot. Restrict titles to the agreed routine internal information and communicate that restriction during onboarding.

## 11. Reliability, Performance, and Scalability

### ARD-OPS-001 — Hosted API Performance

- **Target:** With 1,000 saved tasks and two signed-in browsers, list reads and task saves each complete within 500 ms at the 95th percentile, measured at the API in hosted test.
- **Validation Method:** Seed the hosted test list to the agreed size, exercise reads and saves from two separate authenticated browser sessions, and capture API elapsed time from request receipt to response completion, including session checks and database work. Report read and save p95 separately, the dataset and request counts, and response errors; verify returned order and stored results. Record the repeatable test workload under ARC-OQ-008 without including email delivery or browser rendering in the API latency measure.

### ARD-OPS-002 — Disk Loss Recovery

- **Target:** Lose no more than 24 hours of committed changes after disk failure and restore service within 4 business hours.
- **Validation Method:** In hosted test, simulate loss of the source disk. Retrieve an independently stored, SQLite-consistent snapshot, restore it to a replacement disk, and verify integrity, the latest recoverable test task, and authenticated read and write. Use timestamped test writes to measure the recovery point relative to simulated failure and record business time from simulated failure to verified restoration.

### ARD-OPS-003 — Persistence and Cross-Device Retrieval

- **Target:** Every successful save in the release acceptance scenarios remains visible in the newest-first list after a compatible redeploy and a new session. A committed task on either device is visible on the other after refresh or reopen.
- **Validation Method:** Save distinct titles in both directions across desktop and mobile sessions and re-read after refresh, reopen, and a compatible hosted test redeploy. Inspect correct ordering and exercise the lost-response retry case to verify that the original task is returned without a second insert.

## 12. Observability

- **Logging:** Use Render/platform and application logs. Include timestamp, environment, request ID, route template, outcome, status and latency where applicable. Capture sanitized sign-in, sign-out, access-denial, and backup events.
- **Metrics:** Track availability, API read/write latency, API error counts, and the status and age of the latest verified backup. Use sign-in and access-denial outcomes to diagnose access issues without per-user labels.
- **Tracing:** Correlate app requests and errors with request IDs. A separate distributed tracing system is not required for the pilot.
- **Alerting:** Notify the pilot operator of downtime or failed backups, including an overdue recoverable backup. Verify delivery by simulating both failure classes in hosted test; routing and trigger configuration are TBD (ARC-OQ-004).
- **Sensitive Data Restrictions:** Exclude task titles, email addresses, sign-in tokens, cookies, authorization headers, and raw request bodies from app logs. Verify platform request logging does not capture confirmation credentials through URLs or query strings.

## 13. Deployment Architecture

- **Environments:** Local development with local data and non-pilot auth configuration; separate hosted test and live pilot with isolated Render services and disks, Supabase project configuration, credentials, callback URLs, and data. Hosted test uses non-pilot inboxes and synthetic titles.
- **Deployment Model:** Build the React assets and serve them alongside FastAPI from one Render web instance per hosted environment. Mount SQLite on the persistent disk, never ephemeral application storage. Deploy compatible schema changes with a verified backup available for rollback; the single-instance model does not promise uninterrupted deploys.
- **Configuration Management:** Version non-secret configuration, documented settings, schema migrations, and operational procedures. Inject environment-specific secrets and values through managed settings. Record effective link and session durations before pilot launch.
- **Rollback:** Redeploy the last known-good application revision when it can use the current schema. For an incompatible rollback, stop writes, preserve the current database where possible, restore a verified compatible snapshot as rehearsed, check the schema, authentication, and task data, and document any lost changes before reopening. Do not overwrite the only recoverable copy.
- **Infrastructure as Code:** Use a version-controlled Render Blueprint for the web instance and persistent disk per hosted environment. Document managed service settings not covered by that Blueprint, including Supabase and SMTP configuration, without putting secrets in the repository.

## 14. Testing Architecture

Required test levels:

- **Unit tests:** Title validation, authorization decisions, UI form retention, and submission-key reuse on retry.
- **Integration tests:** SQLite persistence, new and replayed writes, concurrent replay of one key, different submissions with the same title, deterministic newest-first ordering, session authorization, and snapshot integrity.
- **Contract tests:** App endpoint schemas and statuses; Supabase adapter and email confirmation behavior; no provider or database internals in errors.
- **End-to-end tests:** Hosted test invitation delivery and sign-in, expired and used link recovery, sign-out on one browser without affecting the other, title-only save and list rendering, failed-save retry, uncertain-commit retry, list load failure, and cross-device retrieval in both directions. Check keyboard access and visible form and error states on the agreed desktop and mobile browsers (ARC-OQ-006).
- **Security tests:** Uninvited account denial even if a provider session exists, unauthorized task reads and writes, expired and signed-out sessions, state-changing request protections, non-cacheable private responses, and exclusion of sensitive values from logs. Verify dependency scans and SBOM completeness for the release candidate.
- **Performance tests:** Execute the hosted API test in ARD-OPS-001. Run the hosted test restore and persistence drills in ARD-OPS-002 and ARD-OPS-003 as release evidence.

Minimum quality expectations:

- **Coverage Threshold:** Critical-path coverage rather than a percentage. Passing tests must cover invitation and sign-in recovery, access controls, task save and retry, and repeatable cross-device retrieval.
- **Blocking Security Severity:** Any known high or critical vulnerability in the release scope blocks the pilot release. Generate and retain the dependency SBOM.
- **Required Build/Lint Checks:** Successful React build and passing configured frontend and backend lint checks on the release candidate.

## 15. Architecture Constraints

- **ARC-CON-001** — The implementation must follow the mandated technology stack in Section 5: React for the frontend and FastAPI for the backend.
- **ARC-CON-002** — Each hosted environment must use one Render web instance and its own persistent disk for SQLite. Do not place authoritative task data on an ephemeral filesystem or share a database file between environments.
- **ARC-CON-003** — The product serves one invited account on desktop and mobile web. No public registration, additional accounts, shared lists, native apps, or live cross-device updates.
- **ARC-CON-004** — Task access is create and view only. The title is the only user-entered task field; all saved tasks remain visible for the life of the account.
- **ARC-CON-005** — Task titles are limited to routine internal business information with no customer, employee, or other sensitive personal data. No special compliance requirement was identified.
- **ARC-CON-006** — Keep test and pilot identities, task data, credentials, and backups isolated. Pilot support, email delivery, and backup recovery rely on a designated operator.

## 16. Risks and Trade-offs

| ID | Risk/Trade-off | Impact | Mitigation |
|---|---|---|---|
| ARC-RISK-001 | One web instance and disk per environment | Instance maintenance, deployment, or disk failure can make the list temporarily unavailable | Keep independently recoverable snapshots; rehearse restore against ARD-OPS-002 and alert the operator on downtime or backup failure |
| ARC-RISK-002 | Supabase or SMTP delivery failure | The user cannot start a new session promptly | Verify delivery to the pilot inbox before launch, use a verified sender domain, provide fresh-link recovery, and designate operator support |
| ARC-RISK-003 | Incompatible schema change | Redeploying old code alone cannot restore service; restoring a snapshot can lose subsequent writes | Rehearse migrations and rollback in hosted test, prefer compatible changes, and keep verified pre-change backups |
| ARC-RISK-004 | List and database grow without automatic removal | Larger-than-tested lists may become slower; accidental titles remain visible | Verify the agreed 1,000-task workload, observe latency and storage growth, and explain create-and-view retention at onboarding |
| ARC-RISK-005 | Email preview scanners, misconfigured redirects, or URL logging interfere with sign-in | Links may be consumed before the user acts, or credentials could enter logs | Test invitation and confirmation with the actual mail path, require deliberate confirmation in the proposed flow, restrict redirects, and verify URL redaction |
| ARC-RISK-006 | No quantitative missed-task baseline | The pilot can demonstrate retrieval but cannot establish a measured reduction in missed tasks | Record the qualitative KPI-001 demonstration separately from technical acceptance; do not claim a measured reduction |

## 17. Open Architecture Questions

Owner entries name accountable roles; individual appointments and dates are not yet known.

| ID | Question | Owner | Status | Decision/Due Date |
|---|---|---|---|---|
| ARC-OQ-001 | Name the architecture owner, contributors, approvers, and pilot operator; assign access support and pilot feedback ownership. Record the document update and approval dates when known. | Solution Architect and Product Owner | Open | TBD |
| ARC-OQ-002 | Confirm repository areas for each component, supported runtime versions and dependency locks, SQLite migration tooling, and exact Render service and disk configuration. | Engineering Lead | Open | TBD |
| ARC-OQ-003 | Select the SMTP vendor and sender domain. Verify Supabase invitation and sign-in templates, effective default durations, environment-specific redirects, link confirmation mechanics, and browser-local sign-out. Finalize the app session adapter, storage, revocation, and rate-limit settings. The same-origin cookie-based approach in ARD-SEC-002 is proposed. | Engineering Lead and Pilot Operator | Open | Before hosted sign-in acceptance; date TBD |
| ARC-OQ-004 | Select off-instance backup storage, schedule and retention, integrity checks, encryption and key settings, and alert thresholds and routing. Define the recovery business-hours calendar and account-closure handling. Verify disk encryption and demonstrate ARD-OPS-002. | Pilot Operator and Security Reviewer | Open | Before pilot release; date TBD |
| ARC-OQ-005 | Set the title length limit and trimming rules and define how long the browser preserves a pending title and submission key. In-form retry is settled; draft survival across navigation or browser restart is not assumed. | Engineering Lead and Product Owner | Open | Before task contract acceptance; date TBD |
| ARC-OQ-006 | Confirm desktop and mobile browser versions for acceptance, and finalize the failed-read UI. A distinct error with an explicit retry is the proposed behavior (assumption). | Product Owner and Engineering Lead | Open | Before browser acceptance; date TBD |
| ARC-OQ-007 | Confirm the empty-start, no-import assumption and schedule the qualitative KPI-001 demonstration. | Product Owner | Open | Before pilot rollout; date TBD |
| ARC-OQ-008 | Choose scan and SBOM tools, SBOM format and artifact location, and the reproducible request mix and sample collection for ARD-OPS-001. The blocking severities and performance target are already settled. | Engineering Lead and Security Reviewer | Open | Before pilot release; date TBD |

## 18. Feature Mapping

| Feature | Relevant Components | Decision IDs | Interface IDs | Security IDs |
|---|---|---|---|---|
| FEAT-001 — Private Access | COMP-001, COMP-002, COMP-003 | ARD-DEC-001, ARD-DEC-003, ARD-DEC-005, ARD-DEC-006 | ARD-API-001, ARD-API-002 | ARD-SEC-001, ARD-SEC-002 |
| FEAT-002 — Create and View Tasks | COMP-001, COMP-002, COMP-003, COMP-004, COMP-005 | ARD-DEC-001, ARD-DEC-002, ARD-DEC-003, ARD-DEC-004, ARD-DEC-005, ARD-DEC-006 | ARD-API-003, ARD-API-004 | ARD-SEC-001, ARD-SEC-002 |

## 19. Approval

| Role | Name | Decision | Date |
|---|---|---|---|
| Solution Architect | TBD (ARC-OQ-001) | Pending | TBD (ARC-OQ-001) |
| Security Reviewer | TBD (ARC-OQ-001) | Pending | TBD (ARC-OQ-001) |
| Engineering Lead | TBD (ARC-OQ-001) | Pending | TBD (ARC-OQ-001) |