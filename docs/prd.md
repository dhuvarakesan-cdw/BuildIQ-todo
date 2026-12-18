# Product Requirements Document (PRD)

## Document Metadata

- **Product/Application:** Clinic Online Scheduling
- **Document ID:** PRD-CLINIC-SCHEDULING
- **Version:** TBD
- **Status:** Draft
- **Owner:** TBD
- **Contributors:** TBD
- **Last Updated:** TBD

---

## 1. Executive Summary

Give new and returning patients a way to book eligible visits outside office hours, reschedule eligible appointments they booked online, and opt in to text or email reminders. Staff continue to use the clinic’s existing scheduling system for one daily view of phone and online bookings.

The immediate next steps are to verify that the scheduling system can reserve and change appointments safely and to start measuring after-hours requests that go unbooked. The clinic will set the budget and launch date after vendor review and set the success target after baseline collection.

## 2. Problem Statement

The clinic loses bookings because patients can only book by phone during office hours. Patients who need to arrange care after hours must wait or leave a message instead of securing a time. The clinic does not yet have a usable baseline for how many eligible after-hours requests go unbooked.

## 3. Product Vision

Patients can secure or change an eligible appointment without waiting for the clinic to open. A confirmation means the appointment is reserved in the same schedule staff use to run the clinic day.

## 4. Goals and Success Measures

### 4.1 Goals

- Reduce eligible after-hours phone requests that do not result in a confirmed booking by the end of the next business day.
- Let patients book and reschedule eligible visits without a portal account and choose whether to receive a reminder.
- Give staff one daily schedule in their existing system, without maintaining a separate online calendar.

### 4.2 Success Measures

| ID | Measure | Baseline | Target | Measurement Method |
|---|---|---:|---:|---|
| KPI-001 | Eligible after-hours calls and voicemails that do not result in a confirmed booking by the end of the next business day | TBD; collect before launch (OQ-004) | TBD; set after baseline collection (OQ-004) | Record eligible after-hours phone requests, check for confirmed bookings in the scheduling system by the cutoff, and compare equivalent pre- and post-launch periods using the same counting rules. |
| KPI-002 | Confirmed online bookings outside office hours | Not applicable; no online booking today | No launch target; report separately | Count online confirmations made outside clinic office hours using the confirmation timestamp. Do not add these to KPI-001 or treat a decline in phone requests alone as proof that all demand was met. |

## 5. Scope

### 5.1 In Scope

- Online booking for first visits by new patients and routine visits by returning patients, with immediate confirmation after reservation.
- Account-free booking with contact verification and secure appointment-specific links for online rescheduling.
- One opted-in text or email reminder 24 hours before the visit, subject to the timing rules below.
- One daily schedule in the existing scheduling system for phone and online bookings.
- Pre-launch baseline collection and post-launch measurement.

### 5.2 Out of Scope

- Online booking for visit types other than eligible first and routine visits.
- Online rescheduling of appointments originally booked by phone.
- Replacing the existing scheduling system or adding a separate staff scheduling dashboard.
- Online cancellation is not included in the agreed launch scope; whether to add it remains open (OQ-006).

## 6. Personas and Users

### PERSONA-001 — New Patient

- **Description:** A patient booking a first visit with the clinic.
- **Primary Need:** Find and confirm an eligible first-visit appointment without creating an account.
- **Key Pain Point:** Cannot secure a slot by phone outside office hours.

### PERSONA-002 — Returning Patient

- **Description:** An existing patient booking a routine visit or changing an eligible appointment originally booked online.
- **Primary Need:** Book or move an eligible appointment without waiting for the clinic to open.
- **Key Pain Point:** Booking depends on office-hour phone availability.

### PERSONA-003 — Clinic Scheduling Staff

- **Description:** Staff who take phone bookings and work from the clinic’s daily schedule.
- **Primary Need:** See phone bookings, online bookings, and updated appointment times in one place.
- **Key Pain Point:** A separate online calendar would require staff to reconcile two schedules.

## 7. Assumptions and Dependencies

### Assumptions

- ASM-001 — (assumption) The clinic can identify eligible booking intent from calls and voicemails and match those requests to booking outcomes consistently enough for KPI-001. Validate this during baseline collection.

### Dependencies

- DEP-001 — Vendor review must establish whether the existing scheduling system supports the agreed booking, rescheduling, and daily schedule workflows through built-in features or a supported integration. Capability is not yet verified (OQ-001).
- DEP-002 — The clinic must provide the eligible visit configuration and its existing phone rescheduling cutoff before the online rules can be configured and tested (OQ-002).
- DEP-003 — The clinic must approve the contact-verification, rescheduling-link, and reminder workflows for HIPAA, including applicable vendor agreements (OQ-003).

## 8. Functional Requirements

### PRD-FR-001 — Confirm Online Bookings

- **Priority:** Must
- **Feature:** FEAT-001
- **Persona:** PERSONA-001, PERSONA-002

**Requirement**

The system shall let new patients book eligible first visits and returning patients book eligible routine visits without an account, including outside office hours. It shall verify a contact method before completing the booking and confirm immediately once the clinic scheduling system reserves the slot.

**Business Rationale**

Patients can secure a visit without waiting for staff, and a confirmation corresponds to an appointment the clinic can honor.

**Acceptance Criteria**

1. Outside office hours, a new patient can complete an eligible first-visit booking and a returning patient can complete an eligible routine booking after successful verification. Each receives confirmation only after the appointment appears in the scheduling system.
2. An ineligible visit type cannot be booked online. Failed contact verification produces no confirmed appointment.
3. If a phone booking takes a slot after it is displayed online, or if the scheduling system is unavailable, the online flow does not display a confirmation for an unreserved slot. It explains that the booking was not confirmed and offers an appropriate retry or phone fallback.
4. When two attempts compete for the same bookable slot, no more than one is confirmed against that slot.

---

### PRD-FR-002 — Reschedule Eligible Online Appointments

- **Priority:** Must
- **Feature:** FEAT-001
- **Persona:** PERSONA-001, PERSONA-002

**Requirement**

The system shall let patients reschedule eligible appointments originally booked online through a secure appointment-specific link, without signing in, subject to the clinic’s existing phone rescheduling cutoff.

**Acceptance Criteria**

1. With a valid link and before the cutoff, a patient can select an eligible replacement slot. On success, the scheduling system shows the new time as the active appointment and the old time is no longer occupied by that appointment.
2. If the replacement slot becomes unavailable or the change fails, no change is confirmed, the original appointment remains active, and the patient sees that the original time was retained.
3. An appointment originally booked by phone, an appointment on the disallowed side of the cutoff, or a request with an invalid link cannot be moved through the online flow. The patient is directed to contact the clinic if they still need help.

---

### PRD-FR-003 — Send Opt-In Reminders

- **Priority:** Must
- **Feature:** FEAT-002
- **Persona:** PERSONA-001, PERSONA-002

**Requirement**

The system shall offer patients the choice to opt in to text or email reminders and send one reminder through the chosen channel 24 hours before the visit. It shall skip the reminder for a visit booked inside that window.

**Acceptance Criteria**

1. For an appointment booked more than 24 hours in advance, the system sends one reminder at the 24-hour mark through the selected channel and does not send through the other channel.
2. A patient who does not opt in receives no reminder. An appointment booked less than 24 hours before its start receives no reminder.
3. When an appointment is moved before a pending reminder is sent, no reminder for the obsolete time is sent. Verify reminder timing for the new time against the clinic-approved rescheduling rules (OQ-005).

---

### PRD-FR-004 — Show One Daily Staff Schedule

- **Priority:** Must
- **Feature:** FEAT-003
- **Persona:** PERSONA-003

**Requirement**

The system shall show phone and online bookings together in the existing scheduling system’s daily view and reflect confirmed reschedules in that same view.

**Acceptance Criteria**

1. After a phone booking and an online booking are confirmed for the same day, a staff member can see both in the existing daily view without opening a second tool or re-entering the online booking.
2. After an online appointment moves, it appears at the new time on the relevant day’s schedule and no longer appears as an active appointment at the old time.

## 9. Non-Functional Requirements

### PRD-NFR-001 — HIPAA Review and Patient Data Protection

- **Category:** Compliance
- **Priority:** Must

**Requirement**

The system shall handle protected health information in booking, rescheduling, reminders, and measurement in accordance with applicable HIPAA requirements and clinic-approved safeguards.

**Acceptance Criteria**

1. Before launch, the clinic documents the data flows, records approval of the applicable administrative and technical safeguards, and verifies that required business associate agreements are in place for vendors handling protected health information.
2. Test confirmations and reminders match the clinic-approved templates and contain no information outside the approved fields. The clinic verifies that opt-in and chosen-channel behavior match its approved communication policy.

### PRD-NFR-002 — Restrict Access Through Rescheduling Links

- **Category:** Security
- **Priority:** Must

**Requirement**

The system shall restrict each rescheduling link to its assigned appointment and enforce the clinic-approved link validity and revocation rules (OQ-003).

**Acceptance Criteria**

1. A link for one appointment cannot reveal or change another appointment.
2. Invalid, expired, and revoked links cannot reveal appointment details or change an appointment.

## 10. User Journeys

### JOURNEY-001 — Book After Hours

1. A new or returning patient selects an eligible visit type and an available time online.
2. The patient verifies a contact method without creating an account.
3. The clinic scheduling system reserves the slot. The patient receives confirmation, and staff see the appointment in their existing schedule.

**Related Requirements:** PRD-FR-001, PRD-FR-004, PRD-NFR-001

### JOURNEY-002 — Move an Online Booking

1. The patient opens the secure link for an eligible appointment originally booked online.
2. Before the clinic’s cutoff, the patient selects a replacement time.
3. The change is confirmed after the scheduling system records the new time. If the change fails, the original appointment remains active.

**Related Requirements:** PRD-FR-002, PRD-FR-004, PRD-NFR-002

### JOURNEY-003 — Receive a Reminder

1. The patient opts in and chooses text or email.
2. For an eligible appointment, the system sends one reminder through the selected channel 24 hours before the visit.
3. A patient who does not opt in or books inside the reminder window receives no reminder.

**Related Requirements:** PRD-FR-003, PRD-NFR-001

## 11. Feature Breakdown

### FEAT-001 — Online Booking and Rescheduling

- **Summary:** Verify patient contact, reserve eligible visits, and support secure appointment changes.
- **Priority:** Must
- **Related Requirements:** PRD-FR-001, PRD-FR-002, PRD-NFR-001, PRD-NFR-002
- **Expected Spec File:** `specs/FEAT-001-online-booking-and-rescheduling.spec.md`

### FEAT-002 — Appointment Reminders

- **Summary:** Send one opted-in reminder by text or email at the agreed time.
- **Priority:** Must
- **Related Requirements:** PRD-FR-003, PRD-NFR-001
- **Expected Spec File:** `specs/FEAT-002-appointment-reminders.spec.md`

### FEAT-003 — Unified Daily Schedule

- **Summary:** Keep phone bookings, online bookings, and changes visible in the clinic’s existing daily schedule.
- **Priority:** Must
- **Related Requirements:** PRD-FR-004, PRD-NFR-001
- **Expected Spec File:** `specs/FEAT-003-unified-daily-schedule.spec.md`

## 12. Constraints

- CON-001 — HIPAA applies to the clinic’s scheduling and reminder workflows and to vendors handling protected health information where applicable.
- CON-002 — The existing EHR or practice management system remains the authoritative staff schedule. A manual request queue does not meet the agreed immediate-confirmation requirement.
- CON-003 — No fixed budget or launch date has been set. Set both after vendor review.
- CON-004 — Online rescheduling follows the clinic’s existing cutoff for phone bookings.

## 13. Risks

| ID | Risk | Impact | Likelihood | Mitigation |
|---|---|---|---|---|
| RISK-001 | The existing vendor cannot reserve slots or update appointments reliably enough for immediate confirmation. | High | Unverified | Demonstrate booking, rescheduling, and competing phone and online attempts before committing to the launch plan. Do not present a pending request as confirmed. |
| RISK-002 | A reminder or forwarded link exposes patient information to an unintended recipient. | High | Unverified | Approve message content and link controls before launch; verify opt-in and test that links cannot access unrelated appointments. |
| RISK-003 | Fewer unbooked phone requests reflect patients switching channels rather than less unmet demand. | Medium | Unverified | Keep counting rules consistent, report after-hours online confirmations separately, and describe the limits of KPI-001 when interpreting results. |

## 14. Open Questions

| ID | Question | Owner | Status | Decision/Due Date |
|---|---|---|---|---|
| OQ-001 | Can the vendor support reservation, safe rescheduling, and the unified daily view? Which approach, budget, and launch date will the clinic approve? | Clinic and scheduling vendor | Open | Vendor review, before launch planning is finalized |
| OQ-002 | Which appointment templates and slots qualify for online booking, how are returning patients matched without duplicate records, and what is the exact phone cutoff, including its boundary? | Clinic scheduling lead | Open | Before configuration |
| OQ-003 | What verification methods, link lifetime and revocation rules, approved message fields, data handling controls, and vendor agreements are required? | Clinic privacy lead | Open | Before production use |
| OQ-004 | What baseline and comparison periods, request deduplication rules, observed baseline, and reduction target will the clinic use for KPI-001? | Clinic operations | Open | Agree counting rules before baseline collection; set the target after collection |
| OQ-005 | What happens if a patient moves a visit after a reminder has already been sent, moves it inside the new 24-hour window, or books exactly at the reminder boundary? How should delivery failures be handled? | Clinic scheduling lead | Open | Before reminder acceptance testing |
| OQ-006 | Should online cancellation or proxy booking be considered in a later release, and how should those patients be directed in the meantime? | Clinic operations | Open | Before publishing patient instructions |
| OQ-007 | Will launch be piloted, phased, or clinic-wide, and what accessibility and operational checks must be met before expanding access? | Clinic operations | Open | Before rollout approval |

## 15. Release and Rollout Considerations

- **Target Release:** TBD after vendor review (OQ-001).
- **Rollout Approach:** TBD (OQ-007). Start measuring after-hours requests before launch; verify that phone and online appointments appear together before opening online access to patients.
- **Migration Considerations:** The existing scheduling system remains in use. Verify that existing phone appointments still appear in the daily view and cannot be moved through the online-only rescheduling flow. Any vendor-specific setup or data changes depend on the chosen approach (OQ-001).
- **Training/Support Considerations:** Walk staff through the shared schedule, the phone fallback for ineligible or late changes, and how to respond when a patient sees no confirmation. Assign ownership for reviewing reminders and measuring booking outcomes before launch.

## 16. Definition of Product Success

The product is successful when:

- KPI-001 meets the clinic’s reduction target set after baseline collection, with after-hours online confirmations reported separately.
- All Must-priority requirements are accepted.
- Required quality, security, and compliance outcomes are evidenced.

## 17. Approval

| Role | Name | Decision | Date |
|---|---|---|---|
| Product Owner | TBD | Pending | TBD |
| Business Sponsor | TBD | Pending | TBD |