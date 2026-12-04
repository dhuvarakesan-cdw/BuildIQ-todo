# Scheduling Release Readiness

**Traceability:** TASK-003 / AC-003 / REQ-002–REQ-004; [PRD](../prd.md),
[architecture](../ard.md), and [vendor qualification](vendor-qualification.md).

**Release decision: HOLD.** No path is qualified, no production approvals are
recorded, and no release evidence has been supplied. An open gate is unresolved,
not a failed test or an approval. A synthetic preview cannot qualify a vendor or
authorize production. Budget and launch date follow vendor review and remain TBD.

## Release Checklist

| Gate | Status | Accountable roles to confirm | Evidence required to close |
| --- | --- | --- | --- |
| Vendor and path (ARC-OQ-001) | Open | Clinic scheduling lead, vendor | Passing vendor qualification record for the selected path on a representative vendor test environment. |
| Privacy and agreements (ARC-OQ-003) | Open | Clinic privacy lead, security reviewer | Approved flows, field and access matrices, security evidence, signed retention and deletion schedules, and executed applicable BAAs before production PHI. |
| Reminder contract (ARC-OQ-004) | Open | Clinic scheduling and privacy leads, messaging vendor | Approved rules and verified vendor behavior for both channels, send boundaries, moved visits, consent changes, delivery status, retries and escalation. Resolve before reminder acceptance testing. |
| Quality and rollout (OQ-007 / ARC-OQ-007) | Open | Engineering lead, clinic operations, clinic security reviewer for vendor evidence | Applicable checks and workflow demonstrations pass; vendor security evidence accepted where applicable; deployment, accessibility, rollout and rollback decisions approved; rollback rehearsal passes. |
| Service readiness (ARC-OQ-005) | Open | Clinic operations, engineering lead | Clinic-approved targets met by representative evidence; monitoring, on-call coverage and vendor escalation exercised before go-live. |
| Baseline readiness (OQ-004 / ARC-OQ-006, FEAT-003) | Open | Clinic operations | Begin planning alongside vendor review; approve counting rules before collection, collect baseline before launch, and set the KPI-001 target after collection. |
| Approval record (ARC-OQ-008) | Open | Clinic project sponsor | Record document version, update date, architecture owner, contributors, named approvers, decisions and approval dates. |

For each gate, record the named owner, due date, candidate version and
environment, restricted evidence reference, result, reviewer and decision date.
Keep each gate open until the accountable reviewer accepts the evidence. Mark a
path-specific check not applicable only with a recorded rationale and reviewer;
do not waive a shared requirement because a vendor operates the component.

## Privacy and Data Handling (ARC-OQ-003)

The inventory below identifies candidate data uses, not approved fields. Apply
PRD-NFR-001 / ARD-SEC-001 to both paths. EXT-001 is the sole authority for
availability, committed appointments and the daily schedule. If custom storage
is needed, use only clinic-approved managed PostgreSQL for minimal operational
state; do not copy the chart or calendar. Treat patient-linked references as
potential PHI. Use synthetic patient data in non-production.

| Flow | Boundary and minimum purpose to approve |
| --- | --- |
| Availability, verification and booking | Patient to the scheduling path; verification contact and proof to the approved verification service as needed; eligibility, matching and reservation fields to EXT-001. Return confirmation only after authoritative commit. Ambiguous returning-patient matches go to phone without creating or merging a record. |
| Rescheduling and staff view | Patient link proof to the scheduling path; limit access to one eligible online appointment using approved expiry and revocation. Read, move and reconcile in EXT-001; clinic staff use the existing daily view. |
| Reminders | Use current appointment and consent from authoritative sources; send only approved template fields to the authorized recipient on the selected text or email channel. Keep provider references and delivery outcomes in restricted processing records when needed; provider acceptance does not prove receipt. |
| Measurement | Authorized clinic staff reconcile eligible after-hours phone requests to EXT-001 confirmations by end of next business day, using the approved minimum reporting fields and deduplication rules. Compare equivalent periods. Report KPI-002 (after-hours online confirmations) separately from KPI-001; publish approved aggregates only. |

- **Field and template approval:** Record the exact allowlist per flow and
  system, purpose, source, destination, recipients, and access and retention
  rules. Approve channels and versioned verification, confirmation, change and
  reminder templates and provider payloads before use. Record approval scope,
  reviewer, date and evidence; all remain TBD.
- **Access and encryption:** Review a least-privilege matrix for patients,
  scheduling staff, reporting staff, audit reviewers and administrators, and
  separate service identities for scheduling, verification and messaging where
  used. Record allowed reads, writes and sends, and test denial of unauthorized
  access. Keep production and non-production secrets, endpoints and permissions
  separate; record approved secret storage, rotation and access controls. Verify
  encrypted transport across boundaries and encryption at rest for stores,
  exports and backups, with approved key access and restore evidence.
- **Audit and telemetry:** Verify restricted audit coverage for access and
  denials, verification and link lifecycle, booking and move outcomes,
  reconciliation, consent and sends, administrative changes and retention jobs.
  Record actor or service, time, action, outcome and approved correlation
  reference as needed. Restrict audit read and export permissions, and record
  who reviews audit access. Keep identifiers, contacts, raw links, codes, PHI,
  credentials and payloads out of general logs, metrics, traces and alerts.
- **Agreements:** Maintain a restricted register per PHI-handling vendor or
  service (including scheduling, messaging, cloud and backup where applicable):
  service scope, BAA applicability decision, executed agreement reference,
  effective date, approver and status. No determinations or signatures are
  recorded here; missing applicable agreements block production PHI.

**Deletion approval is open.** Define the expiry event, retention period,
automatic deletion owner and job, and evidence of deletion for each custom
record type: verification attempts, rescheduling grants, write correlation and
reconciliation records, any custom consent/preference records, reminder jobs,
deduplication records, and provider status references. If custom measurement
records exist, approve their schedule separately. Verify backup expiry and that
restores do not reintroduce expired records. Keep audit records on a separate
approved retention and deletion schedule. Confirm vendor retention and deletion
controls and existing EXT-001 policy; do not apply custom deletion to EXT-001.

## Quality, Deployment and Rollout (OQ-007 / ARC-OQ-007)

| Test level | Release evidence |
| --- | --- |
| Unit (custom) | Pass eligibility, cutoff and reminder boundaries, link scope and workflow state transitions. |
| Integration and contract | Use actual vendor test capabilities: prove phone/online contention, original appointment preservation on definite failed moves, read-back on ambiguous writes, supported change events and messaging outcomes. Verify interface versions, duplicate handling and reconciliation semantics where used; for built-in, demonstrate equivalent in-product behavior and record vendor evidence for applicable boundaries. |
| End-to-end (both paths) | Demonstrate after-hours first and routine bookings, account-free verification, ambiguous match fallback, eligible online moves, opted-in reminders and suppression, and prompt visibility in the existing staff view without re-entry. Include staff edits, missed or delayed events, duplicate processing and both reminder channels. |
| Security and privacy (both paths) | Demonstrate appointment isolation, invalid/expired/revoked link handling, approved message content, role/service denials and telemetry exclusions. Technical checks do not replace privacy sign-off or BAAs. |
| Performance and operations (both paths) | Record timed workflows, availability, vendor-inclusive load and reminder timing against approved targets; attach monitoring, escalation and rollback rehearsal results. |

For each workflow record the version/configuration, case, expected and observed
result, owner, date and restricted evidence reference. Require passing evidence
for every critical workflow; there is no numeric line coverage target. Custom
releases require passing repository-supported React/Vite and FastAPI build or
compile and lint checks, an SBOM and dependency and code scan results for the
release candidate. High and Critical findings block custom release until resolved
and verified. No release checks or workflow demonstrations are recorded here.

**Decisions to record (all open):** Engineering must settle supported runtime,
framework and vendor API versions, repository and API conventions, reproducible
build/lint commands and tool versions, CI evidence locations, and SBOM and
scanning tools before custom implementation. For custom hosting, approve managed
cloud and any PostgreSQL service, select infrastructure-as-code tooling, and
version non-secret environment configuration. For built-in, capture the vendor
release and configuration and its change and rollback controls; do not introduce
custom infrastructure. For either path, approve an accessibility test scope and
record keyboard, focus, error feedback and assistive-technology results. Clinic
operations chooses pilot, phased or clinic-wide rollout and records entry and
expansion criteria, stop conditions, change authority and rollback approval.
Verify phone and online appointments appear together before opening online access.

**Vendor security evidence (ARC-OQ-007) — open.** For each vendor-operated
component, including on the built-in path, the clinic security reviewer and
engineering lead must define what dependency/CVE scan results and SBOMs, or
vendor-provided equivalents, the clinic will accept. Record required coverage,
recency and criteria for disposition of High and Critical findings. Keep the
quality gate open until the clinic security reviewer verifies that the evidence
covers the candidate vendor release and meets those criteria, and records the
evidence reference, findings disposition, acceptance decision and date. Missing
or insufficient evidence keeps the gate open.

## Service Targets and Monitoring (ARC-OQ-005)

Clinic operations and engineering must agree and record numeric targets with
vendor input before launch approval. All values, thresholds and coverage are
TBD; record the agreed definition, measurement method and evidence beside each.

| Target | Decision and evidence needed |
| --- | --- |
| End-to-end latency | Define start/end points, percentile and limits for availability lookup, booking confirmation and rescheduling. Measure patient workflows including vendor response time. |
| Availability | Set the objective, covered hours/time zone (including after-hours access), observation window and outage/maintenance rules. Verify with synthetic workflows or equivalent approved evidence. |
| Peak workload | Agree representative concurrency, durations and volumes for concurrent staff and online reads/writes and reminders. Include EXT-001 and messaging calls, vendor limits, bursts and recovery. |
| Reminder tolerance | Approve early/late tolerance around the 24-hour target and clarify the exact cutoff and moved-visit rules. Demonstrate one send on the selected channel for eligible opt-ins and none for ineligible or obsolete sends. |

Use aggregate counts/rates and bounded outcome categories: slot conflicts per
write attempt; open unknown writes, oldest age and resolution outcomes; and
reminder submissions, provider acceptance, delivery where reported, failures,
suppressions, overdue processing and duplicates. Measure workflow latency and
vendor unavailability separately. Keep these signals separate from the clinic
KPIs and use no patient-level labels. For each alert record trigger threshold,
evaluation window, severity, primary and backup recipients, coverage hours and
time zone, after-hours handoff, response deadline, escalation path and vendor
support channel and hours. Explicitly exercise alerts for unresolved writes,
vendor outages and overdue reminders before go-live.

## Rollback Rehearsal (ARC-OQ-007)

**Runbook approval and rehearsal are open.** Confirm who can suspend service,
invoke vendor support or revert a deployment/configuration, and who approves
resumption. Rehearse on the approved test environment with clinic staff and the
vendor as needed; record timings, evidence, unresolved cases and sign-off.

1. On a suspected integrity or privacy failure, suspend affected online writes
   and affected reminder sends and retries. Keep phone scheduling and the daily
   staff view working in EXT-001, and direct patients to call rather than resubmit.
2. Securely account for in-flight bookings, moves and sends. Read back scheduling
   writes in EXT-001; classify them as committed, definitively not committed or
   unknown. Verify reminder eligibility against current appointment and consent,
   and check provider status separately. Escalate unresolved work without blind
   replay or claiming an unverified failure or success.
3. Revert only the approved deployment or configuration. Preserve confirmed
   appointments and confirmations already issued; do not undo committed EXT-001
   writes or restore a stale schedule. Verify phone and online records and current
   appointment times in the staff view. Suppress stale or duplicate sends.
4. Resume only with clinic authorization after evidence shows the affected
   workflows are safe, in-flight work is reconciled or isolated from replay with
   an assigned owner, and monitoring and escalation are active.
