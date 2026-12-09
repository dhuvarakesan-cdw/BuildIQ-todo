# Architecture Requirements Document (ARD)

> Every material architecture decision or constraint has a stable ID that feature specifications can reference.

## Document Metadata

- **Product/Application:** Personal Task Management Application
- **Document ID:** ARD-PTMA
- **Version:** 0.1
- **Status:** Draft
- **Architecture Owner:** TBD — see ARC-OQ-001
- **Contributors:** TBD — see ARC-OQ-002
- **Last Updated:** 2026-11-25
- **Reference PRD:** `PRD.md`

---

## 1. Architecture Summary

The Personal Task Management Application will be implemented as a frontend-only single-page React application using Vite, JavaScript, CSS, React Hooks, and browser `localStorage`. The application will run entirely in the user’s browser, with no backend service, no external database, no authentication system, no external integrations, and no task-data transmission outside the browser.

The architecture centers on a custom React Hook that owns task state, derived views, validation, ordering, filtering, and `localStorage` synchronization. Presentation components render task creation, editing, deletion confirmation, task list, dashboard summary, search, filters, status controls, and responsive layouts. A thin browser-storage adapter isolates serialization, parsing, malformed-data handling, and the `localStorage` key contract from UI components.

Key drivers are simplicity, local persistence, accessibility, privacy, responsive behavior, and reliable core task workflows. Static assets will be built through CI and deployed to static hosting such as Netlify, Vercel, GitHub Pages, or equivalent. Rollback will occur by redeploying a previous immutable static artifact.

## 2. Architecture Drivers

- PRD-FR-001 — Users must be able to create tasks with required title and optional description, due date, and priority.
- PRD-FR-002 — Users must be able to view locally saved tasks with default ordering and task actions.
- PRD-FR-003 — Users must be able to edit existing tasks through inline or modal editing.
- PRD-FR-004 — Users must confirm deletion before a task is removed.
- PRD-FR-005 — Users must update task status across Pending, In Progress, and Completed.
- PRD-FR-006 — Users must assign Low, Medium, or High priority.
- PRD-FR-007 — Users must set optional due dates and see overdue indicators for incomplete overdue tasks.
- PRD-FR-008 — Users must see dashboard totals and counts by status.
- PRD-FR-009 — Users must search tasks by title and description.
- PRD-FR-010 — Users must filter tasks by status, priority, and due date.
- PRD-FR-011 — Tasks must persist in browser `localStorage` and restore after refresh or reopening in the same browser.
- PRD-FR-012 — The UI must work cleanly across mobile, tablet, and desktop screen widths.
- PRD-NFR-001 — Controls must be keyboard usable and text/background contrast must be readable.
- PRD-NFR-002 — Task data must stay in browser `localStorage` and must not be sent to backend APIs, external databases, or third-party integrations.
- PRD-NFR-003 — The system must be a frontend-only React.js application using JavaScript, CSS, React Hooks, and `localStorage`.
- CON-001 — The application must be frontend-only.
- CON-002 — The application must not use a backend or external database.
- CON-003 — Task data must be persisted using browser `localStorage`.
- CON-004 — The implementation stack is React.js, JavaScript, CSS, React Hooks, and `localStorage`.
- CON-005 — The product is for a small-business context, with a general individual user as the primary persona.

## 3. Architecture Principles

1. Keep all task data local to the user’s browser and avoid any architecture path that transmits task data externally.
2. Use simple browser-native persistence and React state patterns before adding libraries or services.
3. Reuse established repository and platform patterns where appropriate.
4. Keep presentation, orchestration, domain, integration, and persistence concerns separated.
5. Make accessibility, validation, and error states part of the component architecture rather than after-the-fact fixes.
6. Fail safely when browser storage is missing, malformed, or cleared so the application remains usable.

## 4. System Context

### 4.1 Actors

- General Individual Task Manager — Creates, views, edits, deletes, searches, filters, prioritizes, and updates personal daily tasks in the browser.
- Browser Runtime — Executes the React application, provides DOM APIs, and provides browser `localStorage`.
- Static Hosting Platform — Serves built static frontend assets over the web.
- CI/CD System — Installs dependencies, runs checks, builds static assets, produces release artifacts, and deploys to static hosting.

### 4.2 External Systems

| ID | System | Purpose | Interface | Owner |
|---|---|---|---|---|
| EXT-001 | Browser `localStorage` | Persist task data in the same browser profile | Browser Storage API | User browser / browser vendor |
| EXT-002 | Static hosting platform | Serve built static application assets | Static HTTP hosting | TBD — see ARC-OQ-003 |
| EXT-003 | CI/CD platform | Run quality gates and deploy immutable static artifacts | CI pipeline | TBD — see ARC-OQ-004 |

## 5. Technology Stack

| Layer | Technology | Version/Constraint | Rationale |
|---|---|---|---|
| Frontend | React.js with JavaScript, React Hooks, and CSS | React version TBD by implementation; must use plain JavaScript, CSS, and Hooks | Satisfies PRD-NFR-003 and keeps the app lightweight and frontend-only |
| Backend | None | Backend services are prohibited | Satisfies PRD-NFR-002, PRD-NFR-003, CON-001, and CON-002 |
| Data | Browser `localStorage` | Persist all task records under a versioned application key | Satisfies PRD-FR-011, PRD-NFR-002, and CON-003 |
| Hosting | Static hosting such as Netlify, Vercel, GitHub Pages, or equivalent | Must serve static assets without backend task APIs | Fits frontend-only deployment and supports immutable artifact rollback |
| Build Tooling | Vite with React and plain JavaScript | Use Vite application build output as deployable static artifact | Fast local development and simple static production builds |
| Testing | Unit/component/E2E tooling selected by implementation | Must support unit tests, component workflow tests, E2E smoke test, accessibility checks, and coverage reporting | Validates Must requirements and release quality gates |
| Supply Chain | Dependency audit and SBOM generation | Block high and critical dependency vulnerabilities; generate SBOM for releases | Supports security and supply-chain control expectations |

## 6. Logical Architecture

### 6.1 Components

#### COMP-001 — App Shell

- **Responsibility:** Compose the single-page application layout, route-free screen structure, global error boundary behavior, and responsive page regions.
- **Inputs:** Browser page load, task state from COMP-002, user interactions from child components.
- **Outputs:** Rendered application shell containing dashboard, forms, controls, and task list.
- **Dependencies:** COMP-002, COMP-003, COMP-004, COMP-005, COMP-006, COMP-007.
- **Repository Area:** `src/App.jsx`

#### COMP-002 — Task State Hook

- **Responsibility:** Own canonical task state, task CRUD operations, status changes, validation orchestration, derived dashboard counts, ordering, search, filtering, and persistence synchronization.
- **Inputs:** User commands from UI components; initial persisted data from COMP-007.
- **Outputs:** Current task list, derived filtered/sorted views, dashboard counts, validation errors, and mutation handlers.
- **Dependencies:** COMP-007, COMP-008.
- **Repository Area:** `src/hooks/useTasks.js`

#### COMP-003 — Task Form and Editor

- **Responsibility:** Render create and edit forms for title, description, due date, priority, and status; enforce accessible labels and submit/cancel behavior.
- **Inputs:** Form mode, existing task values for edit, validation results, submit/cancel handlers.
- **Outputs:** Create-task and update-task commands to COMP-002.
- **Dependencies:** COMP-002, COMP-008.
- **Repository Area:** `src/components/TaskForm.jsx`

#### COMP-004 — Task List

- **Responsibility:** Render sorted and filtered tasks, task action controls, status controls, priority and due-date display, overdue indicators, and empty-result states.
- **Inputs:** Derived visible task list, active search/filter state, task action handlers.
- **Outputs:** Edit, delete, and status-update commands to COMP-002.
- **Dependencies:** COMP-002, COMP-006, COMP-008.
- **Repository Area:** `src/components/TaskList.jsx`

#### COMP-005 — Dashboard Summary

- **Responsibility:** Display total task count and counts for Pending, In Progress, and Completed tasks.
- **Inputs:** Derived dashboard counts from COMP-002.
- **Outputs:** Accessible dashboard summary UI.
- **Dependencies:** COMP-002.
- **Repository Area:** `src/components/Dashboard.jsx`

#### COMP-006 — Search and Filter Controls

- **Responsibility:** Render search input and filters for status, priority, and due-date category.
- **Inputs:** Current search text, selected filters, available status/priority/due-date options.
- **Outputs:** Search and filter state changes to COMP-002.
- **Dependencies:** COMP-002, COMP-008.
- **Repository Area:** `src/components/SearchFilters.jsx`

#### COMP-007 — Local Storage Adapter

- **Responsibility:** Encapsulate `localStorage` key naming, schema versioning, JSON serialization, parsing, write operations, and malformed-data handling.
- **Inputs:** Task collection from COMP-002; browser `localStorage` data.
- **Outputs:** Parsed task collection, write success/failure state, safe empty list fallback for malformed data.
- **Dependencies:** EXT-001.
- **Repository Area:** `src/services/taskStorage.js`

#### COMP-008 — Task Domain Utilities

- **Responsibility:** Provide pure utilities for task validation, UUID assignment, due-date classification, overdue detection, default sorting, search matching, filtering, and dashboard count calculation.
- **Inputs:** Task objects, current date, search text, filter values.
- **Outputs:** Validation results, generated task objects, sorted/filtered task arrays, due-date categories, dashboard counts.
- **Dependencies:** Browser UUID capability or implementation-selected UUID helper.
- **Repository Area:** `src/utils/tasks.js`

#### COMP-009 — Static Asset Build

- **Responsibility:** Produce deployable static HTML, CSS, and JavaScript assets from the Vite React application.
- **Inputs:** Source code, package dependencies, build configuration.
- **Outputs:** Versioned static build artifact.
- **Dependencies:** EXT-003.
- **Repository Area:** `vite.config.js`

### 6.2 Data Flow

1. Browser loads static assets from EXT-002 and starts COMP-001.
2. COMP-001 initializes COMP-002.
3. COMP-002 requests persisted task data from COMP-007.
4. COMP-007 reads `localStorage`, parses the versioned task payload, returns valid tasks, or returns an empty list if data is missing or malformed.
5. User creates or edits a task through COMP-003.
6. COMP-003 sends submitted task fields to COMP-002.
7. COMP-002 uses COMP-008 to validate required title, assign or preserve UUID, normalize status, priority, and due-date values, and update canonical task state.
8. COMP-002 sends the updated task collection to COMP-007.
9. COMP-007 serializes and writes the task collection to `localStorage`.
10. COMP-002 derives dashboard counts, sorted task list, search results, filters, and due-date categories through COMP-008.
11. COMP-004, COMP-005, and COMP-006 render the current derived state.
12. User status updates and delete confirmations flow from COMP-004 to COMP-002, then through COMP-007 to persist changes.

## 7. Architecture Decisions

### ARD-DEC-001 — Frontend-Only Single-Page React Application

- **Status:** Accepted
- **Related Requirements:** PRD-NFR-003, PRD-NFR-002, PRD-FR-012

**Decision**

Implement the application as a frontend-only React single-page application using JavaScript, CSS, React Hooks, and no backend runtime.

**Rationale**

The approved PRD mandates a frontend-only stack and explicitly excludes backend services, accounts, external databases, collaboration, notifications, and external integrations.

**Consequences**

- Simplifies development, hosting, deployment, and operations.
- Prevents cross-device sync, server-side recovery, centralized audit logging, and backend-based analytics.
- Requires clear local-only data handling and safe behavior when browser storage is cleared.

**Alternatives Considered**

- Backend API with database — rejected because PRD-NFR-002, PRD-NFR-003, CON-001, and CON-002 prohibit backend services and external databases.
- Server-rendered application — rejected because the PRD requires a simple React frontend-only application.

### ARD-DEC-002 — Vite React Build Setup

- **Status:** Accepted
- **Related Requirements:** PRD-NFR-003, PRD-FR-012

**Decision**

Use Vite with React and plain JavaScript as the build and development setup.

**Rationale**

Vite provides a lightweight development server and static production build that fits the frontend-only architecture and static-hosting deployment model.

**Consequences**

- Enables fast local development and simple static artifact generation.
- Keeps the architecture aligned with JavaScript rather than TypeScript unless implementation later adds TypeScript through a separate approved decision.
- Requires CI to run Vite build as a release gate.

**Alternatives Considered**

- Create React App — not selected because Vite is the chosen lightweight build setup.
- No mandated build tool — not selected because the architecture benefits from a consistent build and deployment artifact.

### ARD-DEC-003 — Central Custom Hook for Task State

- **Status:** Accepted
- **Related Requirements:** PRD-FR-001, PRD-FR-002, PRD-FR-003, PRD-FR-004, PRD-FR-005, PRD-FR-008, PRD-FR-009, PRD-FR-010, PRD-FR-011, PRD-NFR-003

**Decision**

Use a central custom React Hook to own canonical task state, mutation handlers, derived views, validation orchestration, and `localStorage` synchronization.

**Rationale**

The app has shared task data across forms, list, dashboard, search, filters, and persistence. A custom Hook centralizes behavior without adding external state-management complexity.

**Consequences**

- Reduces duplicated task logic across components.
- Makes task workflows easier to unit test.
- Keeps UI components primarily presentational.
- Can become large if implementation does not extract pure domain utilities and storage adapter behavior.

**Alternatives Considered**

- Component-local state with direct `localStorage` access — rejected because it would duplicate persistence and derivation logic.
- External state library — rejected as unnecessary for the lightweight frontend-only scope.
- React Context plus custom Hook — not selected for first release because a single app-level Hook can be passed to composed components without introducing global context.

### ARD-DEC-004 — Versioned Local Storage Persistence

- **Status:** Accepted
- **Related Requirements:** PRD-FR-011, PRD-NFR-002, PRD-NFR-003

**Decision**

Persist all task records as a versioned JSON payload under an application-specific `localStorage` key through a dedicated storage adapter.

**Rationale**

The PRD requires local persistence in `localStorage`. A versioned payload and adapter isolate browser storage behavior and leave room for future local schema evolution without introducing a backend or database.

**Consequences**

- Supports refresh and same-browser reopen persistence.
- Keeps task data local to the browser profile.
- Does not protect against user-cleared storage, private browsing storage behavior, or device changes.
- Requires malformed-data handling to avoid rendering failures.

**Alternatives Considered**

- IndexedDB — not selected because `localStorage` is mandated and sufficient for the small first-release scope.
- Session storage — rejected because persistence after browser reopen is required.
- External database — rejected by PRD-NFR-002, PRD-NFR-003, and CON-002.

### ARD-DEC-005 — UUID Task Identity

- **Status:** Accepted
- **Related Requirements:** PRD-FR-001, PRD-FR-003, PRD-FR-004, PRD-FR-005, PRD-FR-011

**Decision**

Assign each task a generated UUID at creation time and store the UUID with the task object.

**Rationale**

Stable identifiers prevent UI and persistence errors when tasks are sorted, filtered, edited, or deleted.

**Consequences**

- Keeps identity stable independent of task array position.
- Supports reliable updates and deletes across derived views.
- Requires browser UUID capability or an implementation-selected UUID helper.

**Alternatives Considered**

- Array index as identity — rejected because filtering and sorting can change indexes.
- Incrementing numeric IDs — not selected because it requires extra persisted metadata.
- Timestamp IDs — not selected because UUIDs reduce collision risk and better express identity.

### ARD-DEC-006 — Safe Malformed Storage Handling

- **Status:** Accepted
- **Related Requirements:** PRD-FR-011, PRD-NFR-002

**Decision**

If stored task data is missing, malformed, unreadable, or schema-invalid, the app must remain usable by starting with an empty task list and surfacing a non-blocking user-visible error state where appropriate.

**Rationale**

Browser storage can be manually edited, cleared, or corrupted. A frontend-only app must fail safely without blocking the user from managing tasks.

**Consequences**

- Prevents broken startup caused by invalid JSON or invalid task shapes.
- May hide recoverable data from the active UI when stored data is malformed.
- Requires tests for missing, invalid, and malformed storage payloads.

**Alternatives Considered**

- Blocking error until manual storage cleanup — rejected because it harms usability.
- Silent automatic reset without user-visible state — rejected because it can obscure data-loss causes.
- Best-effort partial recovery — not selected for first release because it increases complexity beyond the PRD scope.

### ARD-DEC-007 — Due-Date Category Filtering

- **Status:** Accepted
- **Related Requirements:** PRD-FR-007, PRD-FR-010

**Decision**

Support due-date filters for No due date, Overdue, Due today, Upcoming, and All due dates.

**Rationale**

The PRD requires due-date filtering but leaves exact categories open. These categories support the required overdue behavior and common daily task workflows without date-range complexity.

**Consequences**

- Makes due-date filtering specific and testable.
- Requires consistent date normalization and current-date handling.
- Avoids custom date-range UI in the first release.

**Alternatives Considered**

- Exact date picker only — not selected because it does not directly support overdue and upcoming task focus.
- Overdue and due today only — not selected because it omits no-date and future-date filtering.
- Date range — not selected because it adds complexity not required by the PRD.

### ARD-DEC-008 — Static Hosting with Immutable Artifact Rollback

- **Status:** Accepted
- **Related Requirements:** PRD-NFR-003, PRD-FR-012

**Decision**

Deploy CI-built static assets to a static hosting provider and support rollback by redeploying a previous immutable static artifact.

**Rationale**

The frontend-only architecture needs only static asset hosting. Immutable artifacts make release and rollback behavior simple and auditable without backend state migrations.

**Consequences**

- Simplifies release operations.
- Avoids server runtime management.
- Rollback affects application code only; it cannot recover task data deleted or changed in a user’s browser.

**Alternatives Considered**

- Manual local build copied to hosting — rejected because it weakens repeatability.
- Developer-machine direct deployment — rejected because it bypasses quality gates.
- Backend application hosting — rejected because no backend is required or allowed.

## 8. API and Integration Architecture

### ARD-API-001 — Browser Local Storage Task Store

- **Type:** File
- **Operation/Topic:** `localStorage.getItem`, `localStorage.setItem`, `localStorage.removeItem` using key `ptma.tasks.v1`
- **Provider:** COMP-007
- **Consumers:** COMP-002
- **Authentication:** None; browser-profile scoped storage only
- **Versioning:** Versioned JSON envelope with schema version `1`

**Request/Input Contract**

Writes must store a JSON envelope with this logical shape:

```json
{
  "schemaVersion": 1,
  "tasks": [
    {
      "id": "uuid",
      "title": "string",
      "description": "string",
      "dueDate": "YYYY-MM-DD or null",
      "priority": "Low | Medium | High | null",
      "status": "Pending | In Progress | Completed",
      "createdAt": "ISO-8601 timestamp",
      "updatedAt": "ISO-8601 timestamp"
    }
  ]
}
```

**Response/Output Contract**

Reads must return a validated task array to COMP-002. Missing storage returns an empty array. Malformed or schema-invalid storage returns an empty array with a non-blocking error state available to the UI.

**Error Handling**

JSON parse errors, unavailable storage, quota errors, and schema validation failures must not crash the app. Write failures must leave in-memory state usable and expose a user-visible non-blocking persistence error. Retrying occurs on the next user-initiated mutation. Idempotency is based on stable task UUIDs and full collection replacement under the storage key.

## 9. Data Architecture

### DATA-001 — Task

- **Purpose:** Represents a personal daily task created, tracked, searched, filtered, edited, deleted, and persisted locally.
- **System of Record:** Browser `localStorage` key `ptma.tasks.v1` in the user’s browser profile.
- **Classification:** Confidential
- **Retention:** Retained until the user deletes the task, clears browser storage, uses a browser mode that discards storage, or storage is otherwise removed by the browser/user.
- **Key Relationships:** Belongs to one browser profile; no user account, backend user, shared workspace, or external system relationship.

### DATA-002 — Task View State

- **Purpose:** Represents active search text and selected filters for status, priority, and due-date category.
- **System of Record:** In-memory React state.
- **Classification:** Internal
- **Retention:** Retained only for the active application session unless implementation explicitly persists UI preferences through a later approved decision.
- **Key Relationships:** Applies to the derived view of DATA-001 records.

### DATA-003 — Dashboard Summary

- **Purpose:** Represents derived total, Pending, In Progress, and Completed task counts.
- **System of Record:** Derived from DATA-001 by COMP-002 and COMP-008.
- **Classification:** Internal
- **Retention:** Not independently persisted.
- **Key Relationships:** Aggregates current DATA-001 records.

### Data Migration

- **Required:** No
- **Approach:** No backend or database migration is required for the first release. Local schema versioning must be included in the `localStorage` payload so future browser-local migrations can be added if needed.

## 10. Security Architecture

### ARD-SEC-001 — Local-Only Privacy Boundary

- **Related Requirements:** PRD-NFR-002, PRD-NFR-003

The implementation must:

- Store task data only in browser `localStorage`.
- Avoid backend APIs, external databases, third-party task-data integrations, and external telemetry that transmits task content.
- Keep task operations fully functional without authentication or accounts.
- Treat task titles and descriptions as confidential user-entered content.

The implementation must not:

- Send task titles, descriptions, due dates, priority, status, or dashboard counts to a backend, analytics service, logging service, or external integration.
- Add login, account creation, collaboration, task assignment, notifications, or sync behavior in the first release.

### ARD-SEC-002 — Frontend Input and Rendering Safety

- **Related Requirements:** PRD-FR-001, PRD-FR-003, PRD-NFR-001, PRD-NFR-002

The implementation must:

- Validate task title presence before create and update operations.
- Render user-entered task content as text, not executable HTML.
- Handle malformed `localStorage` content without executing it or injecting it into the DOM.
- Preserve keyboard access and visible focus states for security-relevant actions such as delete confirmation.

The implementation must not:

- Use unsanitized HTML injection for task title or description rendering.
- Store secrets, API keys, credentials, or tokens in the frontend bundle or `localStorage`.

### ARD-SEC-003 — Supply-Chain Controls

- **Related Requirements:** PRD-NFR-003

The implementation must:

- Run dependency/CVE scanning in CI.
- Block releases for high and critical dependency vulnerabilities.
- Generate an SBOM for releases.
- Keep dependencies minimal and consistent with the lightweight React scope.

The implementation must not:

- Introduce backend SDKs, database clients, analytics trackers, or external integration libraries that conflict with the local-only privacy boundary.

### Security Controls

- **Authentication:** None; accounts and authentication are out of scope and must not be implemented.
- **Authorization:** None; data is scoped to the browser profile and there is no multi-user authorization model.
- **Secrets Management:** No application secrets are required; secrets must not be embedded in static frontend code or `localStorage`.
- **Encryption:** Use HTTPS from static hosting for asset delivery where hosting supports it; task data at rest relies on browser/device storage controls and is not application-encrypted in first release.
- **Audit Logging:** No server-side audit logging exists; do not persist detailed task lifecycle audit logs because the app is local-only and privacy-sensitive.
- **Dependency/CVE Scanning:** CI must block high and critical dependency vulnerabilities.
- **SBOM:** Required for release artifacts.

## 11. Reliability, Performance, and Scalability

### ARD-OPS-001 — Local Persistence Reliability

- **Target:** 100% of create, edit, delete, and status-update acceptance tests persist the expected current task list after browser refresh in the same browser profile.
- **Validation Method:** Automated or manual browser persistence tests using `localStorage` refresh/reopen scenarios from PRD-FR-011.

### ARD-OPS-002 — Malformed Storage Resilience

- **Target:** The application starts without crashing when `ptma.tasks.v1` is missing, invalid JSON, or schema-invalid.
- **Validation Method:** Unit tests for COMP-007 and browser/component tests that inject malformed storage before app startup.

### ARD-OPS-003 — Task List Interaction Performance

- **Target:** Core interactions remain responsive with 500 locally stored tasks.
- **Validation Method:** Performance test or scripted browser scenario that loads 500 tasks and exercises create, edit, status update, search, filter, and dashboard updates.

### ARD-OPS-004 — Responsive Layout Reliability

- **Target:** No horizontal layout overflow caused by application layout during core flows at representative mobile, tablet, and desktop viewport widths.
- **Validation Method:** Responsive UI tests and manual acceptance checks aligned to PRD-FR-012.

### ARD-OPS-005 — Accessibility Readiness

- **Target:** Keyboard-only users can reach and activate task creation, edit, delete, status update, search, filter, and dashboard-visible controls, with visible focus states.
- **Validation Method:** Automated accessibility checks plus keyboard-only manual acceptance testing aligned to PRD-NFR-001.

## 12. Observability

- **Logging:** Production builds must avoid routine console logging of task data. Development-only logs may be used but must not be required for user workflows.
- **Metrics:** No external runtime metrics collection by default, because task-data transmission and external integrations are out of scope.
- **Tracing:** No distributed tracing, because there is no backend or service-to-service architecture.
- **Alerting:** No runtime alerting by default. CI failures for build, tests, lint, accessibility checks, security audit, and SBOM generation act as release alerts.
- **Sensitive Data Restrictions:** Task titles, descriptions, due dates, statuses, priorities, and dashboard counts must not be sent to telemetry, logs, analytics, or external services.

## 13. Deployment Architecture

- **Environments:** Development, preview/test, and production static environments.
- **Deployment Model:** CI builds static Vite assets and deploys an immutable versioned artifact to static hosting such as Netlify, Vercel, GitHub Pages, or equivalent.
- **CI/CD:** Pipeline must install dependencies, run required build/lint/test/security checks, generate SBOM for releases, build static assets, and deploy to preview/test or production based on release workflow.
- **Configuration Management:** Use build-time static configuration only where required. No runtime backend configuration or secrets are required.
- **Rollback:** Redeploy the previous known-good immutable static artifact. Rollback does not migrate or restore user `localStorage` data.
- **Infrastructure as Code:** Use host-supported configuration files where available; otherwise document manual static-host settings. Final host-specific IaC details remain open under ARC-OQ-003.

## 14. Testing Architecture

Required test levels:

- Unit tests
- Integration tests
- Contract tests
- End-to-end tests
- Security tests
- Performance tests, where applicable

Minimum quality expectations:

- **Coverage Threshold:** 80% line coverage for changed application code.
- **Blocking Security Severity:** High and critical dependency vulnerabilities block release.
- **Required Build/Lint Checks:** Dependency install, lint, unit tests for hooks/utilities, component workflow tests, localStorage adapter contract tests, one end-to-end smoke test, automated accessibility checks, Vite production build, dependency audit, and SBOM generation for releases.

Testing responsibilities:

- Unit tests must cover COMP-008 utilities for validation, sorting, filtering, due-date classification, overdue detection, and dashboard counts.
- Unit tests must cover COMP-007 storage reads, writes, missing storage, malformed JSON, schema-invalid payloads, and write failure behavior.
- Component tests must cover task creation, edit, delete confirmation, status update, search, filters, empty-result state, dashboard count updates, keyboard focus, and accessible labels.
- Contract tests must validate ARD-API-001 storage envelope shape and schema version handling.
- End-to-end smoke tests must cover creating a task, refreshing the browser, confirming persisted restoration, updating status, searching/filtering, and deleting with confirmation.
- Security tests must verify no configured backend task API calls, no external task-data transmission, dependency audit thresholds, and safe rendering of user-entered text.
- Performance tests must validate responsiveness with 500 locally stored tasks.

## 15. Architecture Constraints

- ARC-CON-001 — The application must remain frontend-only with no backend services.
- ARC-CON-002 — The application must not use an external database.
- ARC-CON-003 — Task data must be persisted using browser `localStorage`.
- ARC-CON-004 — The implementation stack must use React.js, JavaScript, CSS, React Hooks, and `localStorage`.
- ARC-CON-005 — The application must not implement accounts, authentication, collaboration, task assignment, notifications, reminders, external integrations, recurring tasks, backend sync, or cross-device sync in the first release.
- ARC-CON-006 — Task data must not be transmitted to backend APIs, external databases, analytics, telemetry, logging services, or third-party integrations.
- ARC-CON-007 — The first release must support mobile, tablet, and desktop responsive layouts.
- ARC-CON-008 — Controls must be keyboard usable and text/background contrast must be readable.
- ARC-CON-009 — Dependency scanning must block high and critical vulnerabilities, and release artifacts must include an SBOM.
- ARC-CON-010 — Static hosting must serve built assets only and must not introduce a backend task API.

## 16. Risks and Trade-offs

| ID | Risk/Trade-off | Impact | Mitigation |
|---|---|---|---|
| ARC-RISK-001 | Browser-local storage can be cleared by users, browser settings, or private browsing behavior. | Users may lose task data permanently. | Keep local-only behavior explicit in architecture and UI copy if approved; ensure deleted/cleared storage results in safe empty state. |
| ARC-RISK-002 | No backend means no cross-device sync, backup, account recovery, or centralized audit trail. | Users expecting cloud task management may be disappointed. | Keep accounts, sync, and backend storage clearly out of scope and avoid UI language implying sync. |
| ARC-RISK-003 | `localStorage` stores data as plain browser-accessible text. | Personal task content may be exposed to anyone with access to the same browser profile/device. | Classify task data as confidential, avoid external transmission, and do not store secrets. |
| ARC-RISK-004 | Search, filters, sorting, and dashboard derivations can diverge if implemented in multiple places. | Inconsistent counts or task views could break acceptance criteria. | Centralize derived logic in COMP-002 and COMP-008 with unit coverage. |
| ARC-RISK-005 | Static-host selection is not finalized. | Deployment configuration and IaC details may vary by provider. | Use provider-neutral static artifact architecture and track final host decision in ARC-OQ-003. |
| ARC-RISK-006 | Accessibility can regress as UI components evolve. | Keyboard or contrast requirements may fail release acceptance. | Require automated accessibility checks plus keyboard-only manual acceptance testing. |

## 17. Open Architecture Questions

| ID | Question | Owner | Status | Decision/Due Date |
|---|---|---|---|---|
| ARC-OQ-001 | Who is the named architecture owner for this ARD? | TBD | Open | TBD |
| ARC-OQ-002 | Who are the engineering, security, and product contributors/reviewers for this ARD? | TBD | Open | TBD |
| ARC-OQ-003 | Which exact static hosting provider will be used: Netlify, Vercel, GitHub Pages, or equivalent? | TBD | Open | TBD |
| ARC-OQ-004 | Which exact CI/CD platform will run build, test, security, SBOM, and deploy workflows? | TBD | Open | TBD |
| ARC-OQ-005 | What is the target release date or release window? | TBD | Open | TBD |
| ARC-OQ-006 | Should users receive an explicit in-app notice that data is stored locally only and may be removed if browser storage is cleared? | Product Owner | Open | TBD; assumption: architecture supports this notice but does not require it until product decision is made. |
| ARC-OQ-007 | Which exact React, test, lint, accessibility, and SBOM tool versions will be used? | Engineering Lead | Open | TBD; assumption: implementation will select versions compatible with Vite, React, JavaScript, and CI quality gates. |

## 18. Feature Mapping

| Feature | Relevant Components | Decision IDs | Interface IDs | Security IDs |
|---|---|---|---|---|
| FEAT-001 | COMP-002, COMP-003, COMP-007, COMP-008 | ARD-DEC-001, ARD-DEC-003, ARD-DEC-004, ARD-DEC-005, ARD-DEC-006 | ARD-API-001 | ARD-SEC-001, ARD-SEC-002 |
| FEAT-002 | COMP-002, COMP-004, COMP-008 | ARD-DEC-001, ARD-DEC-003, ARD-DEC-005 | ARD-API-001 | ARD-SEC-001, ARD-SEC-002 |
| FEAT-003 | COMP-002, COMP-004, COMP-005, COMP-008 | ARD-DEC-001, ARD-DEC-003, ARD-DEC-004, ARD-DEC-005 | ARD-API-001 | ARD-SEC-001 |
| FEAT-004 | COMP-002, COMP-004, COMP-006, COMP-008 | ARD-DEC-001, ARD-DEC-003, ARD-DEC-007 | ARD-API-001 | ARD-SEC-001, ARD-SEC-002 |
| FEAT-005 | COMP-002, COMP-005, COMP-008 | ARD-DEC-001, ARD-DEC-003 | ARD-API-001 | ARD-SEC-001 |
| FEAT-006 | COMP-002, COMP-004, COMP-006, COMP-008 | ARD-DEC-001, ARD-DEC-003, ARD-DEC-007 | ARD-API-001 | ARD-SEC-001, ARD-SEC-002 |
| FEAT-007 | COMP-002, COMP-007, COMP-008 | ARD-DEC-001, ARD-DEC-004, ARD-DEC-005, ARD-DEC-006 | ARD-API-001 | ARD-SEC-001, ARD-SEC-002 |
| FEAT-008 | COMP-001, COMP-003, COMP-004, COMP-005, COMP-006 | ARD-DEC-001, ARD-DEC-002, ARD-DEC-008 | ARD-API-001 | ARD-SEC-002, ARD-SEC-003 |

## 19. Approval

| Role | Name | Decision | Date |
|---|---|---|---|
| Solution Architect | TBD — see ARC-OQ-001 | Pending | TBD |
| Security Reviewer | TBD — see ARC-OQ-002 | Pending | TBD |
| Engineering Lead | TBD — see ARC-OQ-002 | Pending | TBD |