# Scheduling Vendor Qualification and Decision Gate

**Traceability:** FEAT-001 / REQ-001 / TASK-001 / AC-001; [PRD](../prd.md)
(OQ-001) and [architecture](../ard.md) (ARD-DEC-001, ARD-OPS-001, ARC-OQ-001).

**Current decision: HOLD — neither path is qualified.** No vendor, version,
test environment or evidence was supplied. Both paths are **Not run**, not
failed. Do not commit to implementation. Refer the current lack of a qualified
path to clinic review for an evidence owner and next steps; no review or sign-off
has been recorded.

## Vendor Evidence Record

Complete a separate record for each candidate: the vendor-operated built-in
module first, then a supported custom integration if the built-in path does not
qualify. Use the actual vendor product in an approved, representative test
environment with non-production test records and the clinic's staff scheduling
workflow. Record the vendor, product/module and release or API version, test
tenant/environment and production-relevant configuration, test date, operator,
clinic witness and restricted evidence reference. A synthetic preview, mocks,
unit tests and vendor assurances alone cannot qualify either path, even if all
simulated outcomes pass.

| Required record | What to capture for each candidate | Current evidence |
| --- | --- | --- |
| Read and reserve | Supported workflow or interface and contract revision; eligible availability and appointment reads, freshness, reservation commit signal, conflict behavior and shared exclusion with staff writes. | Not supplied |
| Safe move | Supported move contract, slot and cutoff rules, preservation on rejection, and when the original slot is released. Prove the replacement commits before or atomically with release of the original. | Not supplied |
| Change notification | Supported event or in-product mechanism, coverage of staff and online changes, delivery/order/duplicate behavior and read-back for delayed or missed changes. Document unsupported capabilities and demonstrate any supported alternative relied on. | Not supplied |
| Correlation and duplicate suppression | Approved operation reference or vendor trace mechanism, idempotency/deduplication scope and duration, and behavior on replay, duplicate notifications and concurrent writes. | Not supplied |
| Authoritative read-back | Supported way to link a write attempt to its outcome in EXT-001; identify committed, definitively not committed and indeterminate states. Record freshness bounds, when absence is conclusive (if ever), and who owns reconciliation. | Not supplied |
| Configuration and backfill | Required modules, approved templates, permissions, matching/eligibility rules, cutoff and any targeted backfill, with owner, scope and verification. Verify existing phone appointments stay visible and are not eligible for online moves. No bulk migration is assumed. | Not supplied |

The clinic scheduling lead owns qualification with the scheduling vendor, which
provides the environment, supported contracts and fault controls. Engineering
records evidence and reproduces it on the candidate configuration; clinic staff
verify the existing daily schedule. The privacy lead and security reviewer own
data safeguards. Capture only approved minimum fields, templates, channels and
recipients; restrict evidence access. Keep identifiers, contacts, raw links,
codes, PHI, credentials and payloads out of general telemetry and this document.
Before production, obtain clinic approval for retention and deletion, separate
audit retention and applicable BAAs (PRD-NFR-001 / ARD-SEC-001).

## Required Demonstrations

For each case, record the setup, order/timing, observed patient outcome, staff
daily-view outcome, authoritative read-back, evidence reference and result for
each path. Use **Pass** only when real vendor evidence matches both expected
outcomes, **Fail** for a demonstrated mismatch, and **Not run** when the case
was not exercised or qualifying evidence is missing. For timeout tests, arrange
the three outcomes in the vendor environment and document how each was verified;
a simulated result from a local stub does not count.

| Case | Exercise and expected patient outcome | Expected authoritative daily view in EXT-001 | Built-in | Custom |
| --- | --- | --- | --- | --- |
| Phone vs online | Show an eligible slot online, then race a staff phone booking against online reservation for that slot. Reproduce the phone win after online display; the losing online patient gets no confirmation. | At most one active reservation for the contested slot. Show a separate confirmed online booking alongside the phone booking on the same day, without re-entry. | Not run | Not run |
| Online vs online | Race two eligible online patients for one slot; only the committed winner is confirmed. Replay that operation using the supported duplicate-suppression mechanism; no second booking or confirmation. | Exactly one active booking for the winning patient, none for the losing request. | Not run | Not run |
| Rejected replacement | Start with a confirmed online appointment, then let another booking take the eligible replacement before the move commits. After verification, tell the patient the change failed and the original time is retained. | Original remains active and unchanged; replacement remains with its winner. | Not run | Not run |
| Successful cross-day move | Move an eligible online appointment to another day before the cutoff; confirm the new time only after authoritative verification. | Compare both dates: new time is active, old time is no longer active for that appointment, and other entries are unchanged. | Not run | Not run |
| Timeout with commit | Lose the write response after the vendor commits. Correlate and read back the committed booking or move before confirming; do not resubmit. | One committed result. For a move, compare both days and verify no active original remains. | Not run | Not run |
| Timeout without commit | Lose the response without a vendor commit. Report no confirmation after proving non-commit; for a move, verify the original before saying it was retained. Allow retry only after definitive non-commit under the supported contract. | No new booking or replacement attributable to the attempt; the original stays active for a move. | Not run | Not run |
| Timeout, still unknown | Prevent conclusive read-back after the response times out. Report that the outcome cannot be verified and direct the patient to clinic staff for reconciliation; no confirmation, claim of failure, blind retry or resubmission. | Record what the view actually shows, or that it is unavailable; a missing or stale entry is not proof of non-commit. Compare the patient outcome with authoritative state when access returns. | Not run | Not run |

Run all timeout cases for both reservation and move. The existing daily view
is the staff comparison point, not a second calendar. Never cancel an original
appointment before replacement commit. Staff help for an indeterminate write is
reconciliation, not a manual request queue in place of confirmed scheduling.

## Path Decision and Escalation

1. **Built-in qualifies:** Select the vendor-operated path only when all required
   demonstrations pass and the supported contracts, configuration and evidence
   meet the clinic's requirements. Record the clinic's approval before committing.
2. **Built-in does not qualify:** Evaluate the supported custom integration against
   the same gate. If it qualifies and the clinic approves, use EXT-001 as the
   authority. Custom React/FastAPI hosting and any necessary operational state in
   managed PostgreSQL require clinic approval (ARC-OQ-007); no copied chart or
   schedule. Preview work is not production approval.
3. **Neither qualifies:** Keep implementation commitment blocked. The clinic
   scheduling lead sends the failed and unrun cases, evidence gaps and impact to
   clinic review. The clinic may obtain additional vendor evidence, revise scope
   explicitly and requalify, or defer. Do not silently replace confirmed booking
   with a manual queue or change the source of truth.

For each review, record both path dispositions, evidence references, selected
path or hold, blockers, scope implications, action owner and due date. Record the
named approver, decision date and approval reference when available; approval
metadata remains open (ARC-OQ-008). Budget and launch date follow vendor review.
Clinic operations begins FEAT-003 baseline planning in parallel (OQ-004 /
ARC-OQ-006), without implying either path is approved.
