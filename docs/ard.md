# Architecture Requirements Document (ARD)

## Document Metadata

- **Product/Application:** Clinic Online Scheduling
- **Document ID:** ARD-CLINIC-SCHEDULING
- **Version:** TBD (ARC-OQ-008)
- **Status:** Draft
- **Architecture Owner:** TBD (ARC-OQ-008)
- **Contributors:** TBD (ARC-OQ-008)
- **Last Updated:** TBD (ARC-OQ-008)
- **Reference PRD:** `PRD.md`

---

## 1. Architecture Summary

Evaluate the existing scheduling vendor’s built-in module first. If it cannot meet the booking, rescheduling, and privacy requirements, evaluate a supported integration using React, FastAPI, and managed PostgreSQL on clinic-approved managed cloud hosting. **Neither path is approved for implementation until the vendor demonstrates that competing phone and online requests cannot double-book a slot, a failed reschedule preserves the original appointment, and confirmed changes appear in the existing staff schedule.** If neither path can demonstrate those behaviors, return to the clinic for a scope decision; a manual request queue does not meet the approved requirements.

The existing EHR or practice management system remains the authority for appointments and the only daily schedule staff need. Evaluate the scheduling vendor’s messaging service first. Any custom application stores only the operational records needed to support the online workflow, not a second schedule or patient chart.

## 2. Architecture Drivers

- PRD-FR-001 — New patients can book eligible first visits and returning patients can book eligible routine visits without an account. Confirmation follows a verified reservation in the authoritative schedule.
- PRD-FR-002 — A secure, appointment-specific link lets patients move eligible online bookings within the existing phone rescheduling cutoff. A failed move preserves the original appointment.
- PRD-FR-003 — Patients opt in to one reminder by text or email, scheduled 24 hours before the visit; obsolete reminders must not be sent.
- PRD-FR-004 — Staff see confirmed phone and online bookings and changes in the existing daily schedule.
- PRD-NFR-001 — Protect PHI throughout scheduling, messaging, and measurement; document safeguards and verify applicable vendor agreements before launch.
- PRD-NFR-002 — Invalid, expired, or revoked links disclose nothing and cannot change an appointment; valid links are restricted to one appointment.
- CON-001 — HIPAA applies. CON-002 — The existing scheduling system remains authoritative. CON-003 — Budget and launch timing follow vendor review. CON-004 — Online rescheduling uses the existing phone cutoff.
- KPI-001 and KPI-002 — Preserve comparable pre- and post-launch measurement of eligible unbooked after-hours phone requests and report confirmed after-hours online bookings separately.

## 3. Architecture Principles

1. Confirm only what the authoritative scheduling system has committed. Availability shown to a patient is not a reservation.
2. Minimize PHI collection, storage, and disclosure across application, vendor, and reporting boundaries.
3. Reuse established repository and platform patterns where appropriate.
4. Keep presentation, orchestration, domain, integration, and persistence concerns separated.

## 4. System Context

### 4.1 Actors

- **New patient** — Verifies a contact method and books an eligible first visit without an account.
- **Returning patient** — Verifies a contact method and books an eligible routine visit. A patient with an eligible online booking can use its secure link to reschedule before the applicable cutoff.
- **Scheduling staff** — Book by phone, work from the existing daily schedule, and resolve cases referred to the clinic.
- **Clinic operations and privacy leads** — Own scheduling policy, measurement, access and retention approval, and the decision to release.
- **Scheduling and messaging vendors** — Operate the external scheduling and delivery services within their approved responsibilities.

### 4.2 External Systems

| ID | System | Purpose | Interface | Owner |
|---|---|---|---|---|
| EXT-001 | Existing EHR or practice management system | Authoritative patient records, eligible availability, appointment changes, and daily staff schedule | Built-in workflows or supported API; vendor change notifications if available. Exact contracts TBD (ARC-OQ-001). | Clinic owns scheduling data and workflow; scheduling vendor owns product interfaces. |
| EXT-002 | Approved text and email delivery service | Verification, confirmations, and reminders where supported | Vendor messaging interface evaluated first; delivery and status contracts TBD (ARC-OQ-004). | Selected provider operates delivery; clinic approves use, content, and safeguards. |

## 5. Technology Stack

| Layer | Technology | Version/Constraint | Rationale |
|---|---|---|---|
| Frontend | React | Use the repository-supported React stack for any custom frontend; exact version TBD (ARC-OQ-007). | Standard frontend stack for generated applications. |
| Backend | FastAPI | Use the repository-supported FastAPI stack for any custom backend; exact version TBD (ARC-OQ-007). | Standard backend API stack for generated applications. |
| Data | Existing scheduling system; managed PostgreSQL if custom | Scheduling vendor version TBD (ARC-OQ-001); approved PostgreSQL service and version TBD (ARC-OQ-007). No copied schedule or chart. | Keep clinical and scheduling records in their system of record; persist only necessary operational state locally. |
| Hosting | Vendor-operated module or clinic-approved managed cloud for custom components | Provider and deployment configuration TBD (ARC-OQ-007); business associate agreement where required. | Reuse the vendor-operated path when it passes evaluation; avoid clinic-managed infrastructure for the fallback. |

## 6. Logical Architecture

### 6.1 Components

These are logical responsibilities. A qualifying built-in module may implement them without any custom deployment.

#### COMP-001 — Patient Booking and Rescheduling Experience

- **Responsibility:** Present eligible visits and available times, guide contact verification and reminder opt-in, and show authoritative outcomes or phone fallback.
- **Inputs:** Visit type, appointment selection, minimum approved patient and contact details, verification proof, and rescheduling link.
- **Outputs:** Booking or change requests; patient-safe confirmation, failure, or unverified outcome.
- **Dependencies:** COMP-002.
- **Repository Area:** `TBD` for React; vendor-managed if built-in (ARC-OQ-007).

#### COMP-002 — Scheduling Orchestration and Vendor Integration

- **Responsibility:** Enforce eligibility, patient matching, verification, link scope, and cutoff; reserve or move appointments in EXT-001; reconcile uncertain writes.
- **Inputs:** Requests from COMP-001, approved clinic scheduling rules, and authoritative appointment state.
- **Outputs:** Confirmed, rejected, or unverified outcomes; committed appointment references and changes for COMP-004.
- **Dependencies:** EXT-001, COMP-003 where custom state is needed, and EXT-002 where messaging is required.
- **Repository Area:** `TBD` for FastAPI; vendor-managed if built-in (ARC-OQ-007).

#### COMP-003 — Operational State

- **Responsibility:** Store only necessary verification, rescheduling access, reminder preference, and processing records when the custom path is used.
- **Inputs:** Scoped references, verification and consent state, and processing outcomes.
- **Outputs:** Authorized workflow state, retry and reconciliation state, and retention-controlled records.
- **Dependencies:** Clinic-approved managed PostgreSQL on the custom path.
- **Repository Area:** `TBD` for schema and retention configuration; not a separate custom store on the built-in path (ARC-OQ-007).

#### COMP-004 — Appointment Messaging and Reminder Processing

- **Responsibility:** Coordinate delivery of approved messages; schedule opted-in reminders and suppress stale reminders using authoritative appointment state.
- **Inputs:** Verified destination, chosen channel, consent, current appointment reference and time, and available change notifications.
- **Outputs:** Approved messages, send or suppression status, and operational signals.
- **Dependencies:** EXT-001, EXT-002, and COMP-003 when custom.
- **Repository Area:** `TBD` if custom; vendor-managed if built-in (ARC-OQ-007).

#### COMP-005 — Existing Staff Daily Schedule

- **Responsibility:** Show active phone and online bookings and their current times without staff re-entry.
- **Inputs:** Phone entries and committed online bookings or changes in EXT-001.
- **Outputs:** The existing daily staff view and authoritative appointment state.
- **Dependencies:** EXT-001 and the clinic’s existing staff access.
- **Repository Area:** `Not applicable` — existing vendor system.

### 6.2 Data Flow

1. COMP-001 requests eligible availability through COMP-002. COMP-002 reads EXT-001; displayed availability does not hold a slot.
2. COMP-002 checks eligibility and contact verification. For returning patients it requires a confident match to one existing record; otherwise it directs the patient to call without creating or merging a record.
3. EXT-001 commits the booking before COMP-001 confirms it. COMP-005 displays the same record. For a reschedule, COMP-002 validates link scope, online origin, eligibility, and cutoff, then invokes a supported move that preserves the original appointment on definite failure. After an ambiguous write, COMP-002 checks EXT-001 before retrying or confirming. If still unknown, the patient is told to call without submitting again; the system does not claim the booking failed or the old time was retained.
4. COMP-004 schedules a reminder only for the opted-in channel. If custom, it uses vendor change notifications when available and always rechecks current appointment state and consent before dispatch. It suppresses obsolete sends, including when it cannot verify current state. Rules for a moved visit and delivery failures remain open (ARC-OQ-004).
5. Clinic operations compares eligible after-hours phone requests against confirmed appointments by the end of the next business day and reports after-hours online confirmations separately. The reporting source and reconciliation method are TBD (ARC-OQ-006).

## 7. Architecture Decisions

### ARD-DEC-001 — Evaluate the Built-In Module First

- **Status:** Accepted
- **Related Requirements:** PRD-FR-001, PRD-FR-002, PRD-FR-003, PRD-FR-004, PRD-NFR-001, PRD-NFR-002

**Decision**

Evaluate the built-in module first against the approved workflows. If it falls short, evaluate a supported integration. Before committing to either, require a test-environment demonstration of cross-channel slot contention, preservation of the original visit on a failed move, and visibility of confirmed bookings and moves in the staff schedule.

**Rationale**

A qualifying built-in module avoids unnecessary custom systems; the demonstration verifies the guarantees that matter regardless of path.

**Consequences**

- The vendor capability, implementation path, budget, and launch date remain TBD (ARC-OQ-001).
- Do not release a fallback that splits the schedule, queues requests as a substitute for confirmations, or cancels the old slot before a replacement is safely committed.

**Alternatives Considered**

- Integration first — not selected as the evaluation order.
- Written guarantees alone — not sufficient for commitment.

### ARD-DEC-002 — Minimize Custom State on Approved Managed Services

- **Status:** Accepted
- **Related Requirements:** PRD-FR-001, PRD-FR-002, PRD-FR-003, PRD-NFR-001, PRD-NFR-002

**Decision**

If custom work is needed, use React and FastAPI on clinic-approved managed cloud hosting, with managed PostgreSQL for necessary operational state. Apply approved retention by record type, delete records automatically at the end of retention, and manage required audit records under a separate policy.

**Rationale**

This supports the account-free workflows while avoiding a replicated chart or calendar and reducing the infrastructure a small clinic operates.

**Consequences**

- Operational references and contact-related records may still be PHI. The clinic must approve the design, service scope, retention, and applicable agreements before production.

**Alternatives Considered**

- A managed key-value store or vendor-only operational storage for custom work — not selected.

### ARD-DEC-003 — Fail Safely on Identity and Uncertain Writes

- **Status:** Accepted
- **Related Requirements:** PRD-FR-001, PRD-FR-002, PRD-NFR-001, PRD-NFR-002

**Decision**

Route uncertain returning-patient matches to the clinic without creating or merging a record. After an ambiguous scheduling write, check EXT-001 before retrying or confirming. If the result is still unknown, instruct the patient to call without resubmitting.

**Rationale**

Contact verification alone is not a patient-record match, and a timeout does not establish whether a reservation or move committed.

**Consequences**

- Vendor evaluation must establish how staff and the system can distinguish a committed write, a definite failure, and an unresolved outcome (ARC-OQ-001).

**Alternatives Considered**

- Staff identity review inside the online booking flow or automatic retry before reconciliation — not selected.

### ARD-DEC-004 — Prefer Vendor Messaging and Verify Reminder Freshness

- **Status:** Accepted
- **Related Requirements:** PRD-FR-003, PRD-NFR-001

**Decision**

Evaluate vendor messaging first. For custom reminder processing, consume vendor change notifications when available and recheck the current appointment before every send. The customization must not depend on receipt of a notification to prevent an obsolete reminder.

**Rationale**

Staff edits can make scheduled work stale even when event delivery is delayed or unavailable.

**Consequences**

- A custom sender needs authoritative reads at dispatch and must not send without verifying current state. Follow-up timing and failure handling remain open (ARC-OQ-004).

**Alternatives Considered**

- Polling as the sole change signal even when vendor notifications are supported — not selected as the preferred path.
- Selecting a separate messaging provider first — deferred pending vendor evaluation.

### ARD-DEC-005 — Isolate Custom Environments and Gate Releases

- **Status:** Accepted
- **Related Requirements:** PRD-FR-001, PRD-FR-002, PRD-FR-003, PRD-FR-004, PRD-NFR-001, PRD-NFR-002

**Decision**

Separate non-production and production, use synthetic patient data outside production, and version infrastructure configuration. For custom releases, require passing React and FastAPI build and lint checks, tests for every critical workflow, dependency scanning, and an SBOM. Block releases with High or Critical findings.

**Rationale**

This allows representative validation without exposing real patient records and gives the clinic explicit release evidence.

**Consequences**

- A vendor test environment is needed for the commitment demonstration. No numeric line-coverage threshold was selected.

**Alternatives Considered**

- Mandating additional environment tiers or a numeric line-coverage floor, or releasing with unresolved High findings by exception — not selected.

## 8. API and Integration Architecture

### ARD-API-001 — Patient Scheduling Interface

- **Type:** REST for the custom path (assumption); vendor-managed interface if built-in.
- **Operation/Topic:** Availability, verification, booking, and rescheduling; exact routes TBD (ARC-OQ-007).
- **Provider:** COMP-002.
- **Consumers:** COMP-001.
- **Authentication:** No patient account. Verified contact proof for booking; a scoped, valid rescheduling link for changes. Verification mechanism and link policy TBD (ARC-OQ-003).
- **Versioning:** Custom API versioning and vendor compatibility strategy TBD (ARC-OQ-007).

**Request/Input Contract**

Eligible visit type and slot reference, minimum approved patient and contact fields, verification proof, reminder preference, or appointment-specific proof and replacement slot for a move. Required fields and validation rules follow ARC-OQ-002 and ARC-OQ-003.

**Response/Output Contract**

Available slots, verification result, or an explicit confirmed, rejected, or unverified outcome with approved patient-facing information and next steps. An invalid link returns no appointment data.

**Error Handling**

A lost slot produces a safe reselect or phone fallback. A definite move failure preserves the original booking. An ambiguous result follows ARD-DEC-003; the interface must not treat a timeout as a definitive failure or invite duplicate submission.

### ARD-API-002 — Authoritative Scheduling Interface

- **Type:** TBD — supported vendor API and optional change events, or built-in platform operations (ARC-OQ-001).
- **Operation/Topic:** Read availability, match or register patients using approved rules, reserve, move, read current state, and receive available change notifications. Vendor routes or topics TBD (ARC-OQ-001).
- **Provider:** EXT-001.
- **Consumers:** COMP-002 and COMP-004.
- **Authentication:** Vendor-approved service authentication or internal module permissions; specifics TBD (ARC-OQ-001, ARC-OQ-003).
- **Versioning:** Supported vendor versions and change notification policy TBD (ARC-OQ-001).

**Request/Input Contract**

Approved patient matching inputs and opaque vendor references for patient, slot, or appointment. Submit only clinic-approved fields needed for the operation.

**Response/Output Contract**

Authoritative availability and appointment state, evidence of committed writes, and supported conflict and failure signals. Where available, change events identify the affected appointment for recheck.

**Error Handling**

Verify that cross-channel writes cannot double-book and failed moves cannot strand a patient without the original visit. Reconcile ambiguous writes before retrying. Exact request correlation, duplicate suppression, and reconciliation mechanisms must be proven with the vendor (ARC-OQ-001).

### ARD-API-003 — Approved Message Delivery Interface

- **Type:** TBD — vendor delivery API or built-in messaging interface (ARC-OQ-004).
- **Operation/Topic:** Submit an approved message and obtain available delivery status; exact routes or topics TBD (ARC-OQ-004).
- **Provider:** EXT-002.
- **Consumers:** COMP-002 and COMP-004.
- **Authentication:** Provider-approved service authentication or internal platform permissions; specifics TBD (ARC-OQ-003, ARC-OQ-004).
- **Versioning:** Provider-supported contract and compatibility policy TBD (ARC-OQ-004).

**Request/Input Contract**

Approved template, chosen destination and channel, and minimum approved fields. Reminder dispatch requires current consent and appointment state.

**Response/Output Contract**

Submission or failure status and a provider reference where available. Provider acceptance is not proof of receipt by the patient.

**Error Handling**

Prevent duplicate reminder submissions for the same eligible send. Handle ambiguous delivery results without blind replay. Retry, expiry, and escalation policy TBD (ARC-OQ-004); do not automatically switch the chosen channel.

## 9. Data Architecture

The classifications below are proposed labels (assumption); the privacy lead confirms them and the corresponding controls in ARC-OQ-003. Treat patient-linked operational data as potentially PHI even when it contains only references.

| ID | Entity / Purpose | System of Record | Classification | Retention | Key Relationships |
|---|---|---|---|---|---|
| DATA-001 | Patient and appointment records, availability, and booking origin | EXT-001 | Restricted for patient-linked records | Existing clinic policy; exact periods TBD (ARC-OQ-003) | Patient to appointments; appointment to eligible slot and online or phone origin. |
| DATA-002 | Contact verification and scoped rescheduling access | Built-in module or minimal custom records in COMP-003 | Restricted | Expiry, revocation, and deletion by type; values TBD (ARC-OQ-003) | Verification attempt to contact proof; rescheduling grant to one online appointment. |
| DATA-003 | Reminder preference, processing, and reconciliation state | Built-in module or COMP-003; provider owns its delivery status | Restricted | Automatic deletion for custom records on approved schedules; periods and vendor retention TBD (ARC-OQ-003, ARC-OQ-004) | Appointment reference to selected channel, consent, current reminder job, and delivery status. |
| DATA-004 | Security and workflow audit evidence | Approved vendor audit facilities and/or custom audit store | Restricted where patient-linked; otherwise Internal | Separate approved audit policy; period TBD (ARC-OQ-003) | Security or workflow event to actor or service, outcome, and approved correlation reference. |
| DATA-005 | Pre- and post-launch measurement | Clinic-approved reporting process; tooling TBD (ARC-OQ-006) | Restricted for patient-linked reconciliation; aggregate output Internal | Clinic-approved reporting retention TBD (ARC-OQ-003, ARC-OQ-006) | Eligible phone request to booking outcome; online confirmation timestamp to office-hours classification. |

### Data Migration

- **Required:** No bulk migration (assumption based on keeping EXT-001). Confirm whether vendor configuration or a narrow metadata backfill is needed (ARC-OQ-001).
- **Approach:** Retain existing appointments in place. Validate that phone appointments remain visible to staff and cannot be moved through the online-only workflow. Do not copy existing charts or calendars into PostgreSQL.

## 10. Security Architecture

### ARD-SEC-001 — HIPAA Safeguards and Vendor Boundaries

- **Related Requirements:** PRD-NFR-001

The implementation must:

- Document PHI data flows across booking, rescheduling, payment-free appointment messaging, and measurement; record clinic approval of applicable administrative and technical safeguards and verify required business associate agreements before production use.
- Limit access, application records, message content, and provider payloads to clinic-approved fields and uses. Apply approved retention and separate audit retention.

The implementation must not:

- Replicate charts or schedules in custom storage or place PHI, credentials, verification codes, or raw rescheduling links in general logs or traces.
- Send patient information through unapproved vendors, templates, or channels.

### ARD-SEC-002 — Account-Free Verification and Appointment-Scoped Access

- **Related Requirements:** PRD-FR-001, PRD-FR-002, PRD-NFR-001, PRD-NFR-002

The implementation must:

- Verify a contact method before booking and validate rescheduling access server-side against the specific appointment, its online origin, and clinic-approved expiry and revocation rules.
- Deny invalid, expired, and revoked links without disclosing appointment details. Keep ambiguous patient matching on the clinic fallback path.

The implementation must not:

- Treat contact verification as sufficient to match a returning patient, or allow a link to read or change another appointment.

### Security Controls

- **Authentication:** Patient contact verification and scoped link proof; staff use the existing scheduling system’s approved identity controls. Exact methods, staff access evidence, and service authentication TBD (ARC-OQ-003).
- **Authorization:** Appointment-scoped patient access and least-privilege staff and service permissions. Role and permission review TBD (ARC-OQ-003).
- **Secrets Management:** Proposed baseline (assumption): approved managed secret storage for custom service credentials, separate by environment; access and rotation policy TBD (ARC-OQ-003).
- **Encryption:** Proposed baseline (assumption): encrypted transport and encryption at rest for PHI-bearing storage and backups; platform settings and key ownership TBD (ARC-OQ-003).
- **Audit Logging:** Proposed baseline (assumption): record access decisions, scheduling mutation outcomes, consent changes, and privileged actions using approved references. Event coverage, audit access, and retention TBD (ARC-OQ-003).
- **Dependency/CVE Scanning:** Required for custom application dependencies; High and Critical findings block release. Tools and required evidence for vendor-operated components TBD (ARC-OQ-007).
- **SBOM:** Required for custom releases; format and vendor evidence TBD (ARC-OQ-007).

## 11. Reliability, Performance, and Scalability

### ARD-OPS-001 — Booking and Rescheduling Integrity

- **Target:** Zero duplicate confirmations for a contested slot, zero loss of the original visit on a definite failed move, and zero claims of success for unverified writes in acceptance scenarios.
- **Validation Method:** Demonstrate simultaneous phone and online contention, rejected replacement slots, and timeouts with both committed and uncommitted results. Compare patient outcomes to the existing staff schedule.

### ARD-OPS-002 — Patient Response Time, Availability, and Peak Load

- **Target:** Numeric response-time thresholds for booking and rescheduling, an availability percentage and measurement window, and a representative peak workload are TBD (ARC-OQ-005). Set and approve them before launch using vendor commitments and expected clinic demand.
- **Validation Method:** Measure end-to-end patient workflows, run a representative load test including vendor calls, and use synthetic workflow checks or equivalent approved evidence to assess availability over the agreed window.

### ARD-OPS-003 — Reminder Correctness

- **Target:** One reminder on the chosen channel at 24 hours before an eligible appointment booked more than 24 hours in advance; zero reminders without opt-in, for appointments booked inside the window, or for obsolete times. Send-time tolerance and boundary and reschedule cases are TBD (ARC-OQ-004, ARC-OQ-005).
- **Validation Method:** Use controlled time and delivery tests for both channels, suppressed sends, duplicate processing, delayed or missed change notifications, and staff edits before dispatch.

## 12. Observability

- **Logging:** Proposed baseline (assumption): collect structured workflow outcomes and vendor failure categories, with approved correlation references for booking, rescheduling, verification, and notification operations.
- **Metrics:** Proposed baseline (assumption): monitor confirmation and failure counts, conflicts, unresolved writes, workflow latency, availability, and reminder send and suppression outcomes. Keep operational metrics separate from KPI-001 and KPI-002.
- **Tracing:** Proposed baseline (assumption): correlate custom API, background processing, and vendor calls without capturing payloads. Vendor-side visibility TBD (ARC-OQ-005, ARC-OQ-007).
- **Alerting:** Alert thresholds, recipients, escalation, and coverage hours are TBD (ARC-OQ-005); include unresolved writes, vendor unavailability, and overdue reminder processing in the operating review.
- **Sensitive Data Restrictions:** Exclude patient identifiers, contact details, raw links, verification codes, and message bodies from general telemetry. Use separately controlled audit records for any approved patient-linked evidence (ARD-SEC-001).

## 13. Deployment Architecture

- **Environments:** Separate non-production and production for custom components; synthetic patient data outside production. Require a vendor test environment for the commitment demonstration.
- **Deployment Model:** Vendor-operated if built-in passes evaluation; otherwise approved managed cloud for custom React, FastAPI, operational storage, and any custom reminder processing. No cutover until vendor and privacy gates pass.
- **Configuration Management:** Version non-secret infrastructure configuration. Manage environment-specific endpoints, credentials, and permissions separately. Approved scheduling rules and messaging settings must be change-controlled; mechanism TBD (ARC-OQ-007).
- **Rollback:** Proposed baseline (assumption): suspend new online writes and affected reminder processing if integrity cannot be assured, keep phone scheduling available, and reconcile in-flight work with EXT-001 before restarting. Any software or vendor configuration rollback must preserve confirmed appointments. Runbook and rehearsal TBD (ARC-OQ-007).
- **Infrastructure as Code:** Version infrastructure configuration for the custom path; tool and standards TBD (ARC-OQ-007). No custom infrastructure if the built-in module meets requirements.

## 14. Testing Architecture

Required test levels:

- **Unit tests:** For custom code, cover eligibility, cutoff and reminder boundaries, link scope, and state transitions.
- **Integration tests:** Exercise real vendor test interfaces for competing writes, preservation of the original booking, timeout reconciliation, and messaging.
- **Contract tests:** Verify supported scheduling and messaging contracts, including outcome interpretation and change events where used.
- **End-to-end tests:** Verify after-hours first and routine bookings, account-free verification, ambiguous identity fallback, rescheduling, opted-in reminders, and the existing staff view. Require workflow evidence on either path.
- **Security tests:** Verify cross-appointment isolation, invalid/expired/revoked links, approved messaging content, and sensitive-data exclusions. Confirm privacy approvals and vendor agreements separately from technical tests.
- **Performance tests:** Validate the timed workflows, availability evidence, and representative peak load against the targets in ARD-OPS-002.

Minimum quality expectations:

- **Coverage Threshold:** Every critical workflow has passing tests for custom releases; no numeric line-coverage threshold was selected. The vendor path must demonstrate the required workflows and integrity gates.
- **Blocking Security Severity:** High and Critical findings block custom releases.
- **Required Build/Lint Checks:** Passing React and FastAPI build and lint checks for custom code using repository-supported commands; exact commands TBD (ARC-OQ-007). Dependency scanning and an SBOM are also required for custom releases.

## 15. Architecture Constraints

- ARC-CON-001 — The implementation must follow the mandated technology stack in Section 5: React for any custom frontend and FastAPI for any custom backend.
- ARC-CON-002 — Meet applicable HIPAA requirements, document approved safeguards, and put business associate agreements in place where required before production handling of PHI.
- ARC-CON-003 — The existing scheduling system is the sole authority for availability, committed appointments, and the daily staff schedule. A manual queue or a second calendar does not meet the approved scope.
- ARC-CON-004 — Online booking is limited to eligible first visits and routine returning-patient visits. Online rescheduling is limited to eligible appointments originally booked online and follows the existing phone cutoff. Online cancellation is outside agreed launch scope.
- ARC-CON-005 — Budget and launch date remain unresolved until vendor review. No production release without the applicable vendor, security, and clinic approval gates.
- ARC-CON-006 — Any clinic-operated custom components use clinic-approved managed cloud services, synthetic non-production data, and minimum operational persistence without chart or schedule replication.

## 16. Risks and Trade-offs

| ID | Risk/Trade-off | Impact | Mitigation |
|---|---|---|---|
| ARC-RISK-001 | Neither vendor path supports safe cross-channel reservations and moves. | Blocks the approved launch workflow. | Verify in a test environment before committing. If neither qualifies, escalate to the clinic rather than silently substituting request intake. |
| ARC-RISK-002 | A write commits despite a timeout, or a vendor outage prevents reconciliation. | A patient may submit twice or misunderstand the appointment state. | Read back before any retry or confirmation; direct unresolved cases to staff without resubmission. |
| ARC-RISK-003 | A stale reminder goes out after a staff edit, or a forwarded link or message exposes information. | Patient confusion or unauthorized disclosure. | Recheck before dispatch, require scoped and revocable links, and approve minimum message content and safeguards. |
| ARC-RISK-004 | Vendor services limit visibility or capacity, even when core workflows function. | Incidents are harder to diagnose, and after-hours access may miss launch targets. | Establish support ownership, validate timed workflows and representative load, and document rollback and monitoring evidence. |
| ARC-RISK-005 | A decline in unbooked phone requests reflects channel switching rather than lower unmet demand. | Product results may be overstated. | Keep measurement definitions comparable, report online confirmations separately, and state the limitation. |

## 17. Open Architecture Questions

| ID | Question | Owner | Status | Decision/Due Date |
|---|---|---|---|---|
| ARC-OQ-001 | Which vendor, version, test environment, and implementation path pass the commitment demo? Confirm supported slot and move guarantees, API and event contracts, write reconciliation, configuration or backfill needs, budget, and launch date. | Clinic scheduling lead and scheduling vendor | Open | Before implementation commitment |
| ARC-OQ-002 | What visit templates, slot rules, patient matching and new-patient record handling, and exact phone rescheduling cutoff apply? | Clinic scheduling lead | Open | Before workflow configuration and contract testing |
| ARC-OQ-003 | What verification and link controls, staff and service permissions, secure storage and transport settings, audit requirements, retention periods, approved data and message fields, and business associate agreements apply? | Clinic privacy lead and security reviewer | Open | Before production handling of PHI |
| ARC-OQ-004 | Does vendor messaging satisfy both channels? Confirm provider contracts, notification and delivery status support, consent changes, send boundary and moved-visit behavior, and retry or escalation policy. | Clinic scheduling lead, privacy lead, and messaging vendor | Open | Before reminder acceptance testing |
| ARC-OQ-005 | What numeric latency, availability, peak workload, and reminder tolerance targets apply? Who owns monitoring, thresholds, escalation, and vendor incident support? | Clinic operations and engineering lead | Open | Targets before launch approval; operating runbook before go-live |
| ARC-OQ-006 | Which reporting source, minimum fields, deduplication rules, comparison windows, and reduction target will support KPI-001 and KPI-002? | Clinic operations | Open | Counting rules before baseline collection; target after collection |
| ARC-OQ-007 | If custom, which approved cloud and PostgreSQL services, versions, repository paths, API routes and versioning, build and lint commands, scan and SBOM tools, and infrastructure-as-code and rollback practices apply? On either path, what vendor evidence, rollout, accessibility, and rollback checks are required? | Engineering lead and clinic operations | Open | Design details before implementation; operating evidence before release |
| ARC-OQ-008 | Confirm the document version, update date, architecture owner, contributors, named approvers, and approval dates. | Clinic project sponsor | Open | At architecture review |

## 18. Feature Mapping

| Feature | Relevant Components | Decision IDs | Interface IDs | Security IDs |
|---|---|---|---|---|
| FEAT-001 | COMP-001, COMP-002, COMP-003, COMP-004 | ARD-DEC-001, ARD-DEC-002, ARD-DEC-003, ARD-DEC-005 | ARD-API-001, ARD-API-002, ARD-API-003 | ARD-SEC-001, ARD-SEC-002 |
| FEAT-002 | COMP-003, COMP-004 | ARD-DEC-001, ARD-DEC-002, ARD-DEC-004, ARD-DEC-005 | ARD-API-002, ARD-API-003 | ARD-SEC-001 |
| FEAT-003 | COMP-002, COMP-005 | ARD-DEC-001, ARD-DEC-003, ARD-DEC-005 | ARD-API-002 | ARD-SEC-001 |

## 19. Approval

| Role | Name | Decision | Date |
|---|---|---|---|
| Solution Architect | TBD (ARC-OQ-008) | Pending | TBD (ARC-OQ-008) |
| Security Reviewer | TBD (ARC-OQ-008) | Pending | TBD (ARC-OQ-008) |
| Engineering Lead | TBD (ARC-OQ-008) | Pending | TBD (ARC-OQ-008) |