@FEAT-000
Feature: FEAT-000 Vendor Qualification and Conditional Foundation
  The existing clinic scheduling system is the only authority for appointments.
  A local custom preview cannot qualify a vendor or approve a production release.

  @FAC-001 @external-evidence
  Scenario: The clinic evaluates real vendor evidence before committing
    Given the clinic reviews the vendor-operated option first in a representative vendor test environment
    When the scheduling lead checks the supported contracts, configuration, and recorded demonstrations
    Then a case passes only when both the patient outcome and authoritative daily view match expectations
    And a demonstrated mismatch is failed and missing qualifying evidence is not run
    And the candidate qualifies only when every required demonstration and supporting contract meets the gate
    And recorded clinic approval is required before committing to the qualified path

  @FAC-001 @simulation
  Scenario: The clinic distinguishes qualifying, failed, and not-run sample evaluations
    Given sample evaluations represent a complete passing record, a demonstrated mismatch, and missing qualifying evidence
    When the clinic rehearses the commitment decision with the sample records
    Then the results are qualifying, failed, and not run respectively in the rehearsal only
    And if the built-in option does not qualify the supported custom option faces the same gate
    And if neither option qualifies the decision stays on hold for clinic review

  @FAC-001 @simulation
  Scenario: A phone booking wins after the time was shown online
    Given an eligible time is shown online and a separate online appointment is already confirmed for that day
    When staff book the displayed time by phone before the online reservation commits
    Then the losing online visitor receives no confirmation
    And the phone booking is the only active booking at the contested time
    And staff see the phone and separate online appointments together in the existing daily view without re-entry

  @FAC-001 @simulation
  Scenario: Two online reservations cannot claim the same time
    Given two eligible online visitors choose the same available time
    When their reservations compete and the winning operation is replayed
    Then only the committed winner receives confirmation and replay sends no second confirmation
    And the existing daily view shows exactly one active appointment at that time

  @FAC-001 @simulation
  Scenario: A rejected move preserves the original appointment
    Given a confirmed online appointment is eligible to move to another time
    When another booking takes the replacement time before the move commits
    Then the visitor is told the move failed and the original time was retained only after authoritative verification
    And the existing daily view shows the unchanged original appointment and the winner at the replacement time

  @FAC-001 @simulation
  Scenario: A successful move updates the existing view on both days
    Given a confirmed online appointment can move to an available time on another day before the cutoff
    When the authoritative scheduling system commits the move
    Then the visitor receives the new time only after authoritative verification
    And the original time is released no earlier than replacement commit
    And the existing daily view shows the appointment at the new time only, with unrelated entries unchanged

  @FAC-001 @simulation
  Scenario: Read-back confirms timed-out booking and move attempts
    Given separate simulations start with an eligible new booking and an eligible move to a different day
    When each scheduling response times out after the authoritative system commits the change
    Then each visitor receives confirmation only after their attempt is matched to the committed result
    And each daily view shows the committed result once, with no active original time for the move
    And neither write is resubmitted

  @FAC-001 @simulation
  Scenario: Read-back proves timed-out booking and move attempts did not commit
    Given separate simulations start with an eligible new booking and an eligible move to a different day
    When each scheduling response times out and authoritative read-back proves neither change committed
    Then neither visitor receives confirmation and the daily views show no change from either attempt
    And the visitor who requested the move is told the original time is retained only after it is verified
    And any retry is allowed only after definitive proof and under the supported contract

  @FAC-001 @simulation
  Scenario: An unrelated booking at the requested time does not confirm a timed-out reservation
    Given an eligible visitor's reservation response times out
    When the authoritative read-back shows a different committed reservation at the requested time
    Then the visitor is told their reservation cannot be verified and is directed to clinic staff for reconciliation
    And the reservation is not confirmed, declared failed, or retried based on the unrelated booking
    And the existing daily view shows only the unrelated booking at that time

  @FAC-001 @simulation
  Scenario: Timed-out booking and move attempts remain unresolved
    Given separate simulations start with an eligible new booking and an eligible move to a different day
    When each scheduling response times out and authoritative read-back is inconclusive
    Then each visitor is told the outcome cannot be verified and is directed to clinic staff for reconciliation
    And there is no confirmation, definitive failure, or retry while the outcome remains unknown
    And a stale or unavailable daily view is not proof of failure
    And staff compare each actual result with the patient outcome once authoritative access returns

  @FAC-002 @local-preview
  Scenario: The conditional custom shell runs without clinic records
    Given the custom preview is applicable and starts without vendor credentials or live patient data
    When a visitor opens the local appointment scheduling preview
    Then the shell identifies the visitor as a sample visitor and explains it cannot book or change appointments
    And it does not give production access or claim vendor qualification

  @FAC-002 @local-preview
  Scenario: A keyboard visitor skips navigation and operates the theme control
    Given a visitor opens the local scheduling preview using only a keyboard
    When the visitor tabs to the skip link and activates it with Enter
    Then the link is visible while focused and activation moves focus to the main preview content
    When the visitor reloads the preview and tabs through the sample navigation to Dark mode
    Then the controls receive focus in order with a visible focus indication
    When the visitor presses Space on Dark mode
    Then the preview changes to dark mode and exposes the pressed state without losing focus

  @FAC-002 @local-preview
  Scenario: The local API reports its own health without contacting a vendor
    Given the local preview API is running without vendor credentials or live patient data
    When a client sends a GET request to /api/health without a request body or credentials
    Then the API responds with HTTP 200 and a JSON status of ok
    And the response reports only local process health, not vendor or release readiness

  @FAC-003 @simulation
  Scenario: Each kind of missing required evidence blocks production on its own
    Given separate sample release reviews lack privacy and agreement evidence, operational readiness evidence, applicable custom quality evidence, or applicable vendor-operated quality evidence
    And each review records every other required gate as satisfied
    When the clinic evaluates each sample candidate for production
    Then each candidate stays on hold for its own evidence gap
    And a successful synthetic preview cannot close any of those gates

  @FAC-003 @external-evidence
  Scenario: Production decisions require real clinic sign-off
    Given the clinic has selected a qualified path for production review
    When the accountable reviewers assess release evidence and path-specific exceptions
    Then missing privacy, operational readiness, or applicable quality approvals keep production on hold
    And a check deemed not applicable has a recorded rationale and reviewer without waiving a shared requirement
    And only recorded clinic approvals supported by real evidence can close production gates
