# Product Requirements Document (PRD)

## Document Metadata

- **Product/Application:** Private Todo List (working name)
- **Document ID:** PRD-PRIVATE-TODO
- **Version:** Draft
- **Status:** Draft
- **Owner:** TBD
- **Contributors:** TBD
- **Last Updated:** TBD

---

## 1. Executive Summary

Build a private, browser-based todo list for one small-business owner or employee. The user can sign in on desktop or mobile, create a task with just a title, and view the same saved list on either device. The first release focuses on capturing tasks before they get lost and finding them later—not managing them through completion.

## 2. Problem Statement

Tasks get lost across notes, chats, or memory. The business has examples of missed or forgotten tasks but does not track how often this happens. The first release gives one user a dedicated place to record and retrieve tasks.

## 3. Product Vision

Give the user one private list that is easy to add to and easy to return to, regardless of which device they are using.

## 4. Goals and Success Measures

### 4.1 Goals

- Let the user capture a task using only a title.
- Let the user find saved tasks later on either device without keeping separate lists.

### 4.2 Success Measures

| ID | Measure | Baseline | Target | Measurement Method |
|---|---|---|---|---|
| KPI-001 | Evidence that the pilot user can retrieve a task they might otherwise have lost | Examples of missed or forgotten tasks exist; no count is tracked | The pilot user shows a saved task and confirms they would otherwise have lost it | Ask the pilot user to demonstrate finding the task and explain what would likely have happened without the app |

## 5. Scope

### 5.1 In Scope

- One invited account with private access through one-time email sign-in links.
- Title-only task creation and a newest-first list on desktop and mobile browsers.
- Saved tasks retained and available to view for the life of the account. Changes made on another device appear after refreshing or reopening the list.
- Recovery from failed saves and expired or used sign-in links.

### 5.2 Out of Scope

- Public registration, additional user accounts, shared lists, and collaboration.
- Editing, deleting, archiving, or marking tasks complete.
- Additional task fields such as notes or due dates, and automatic live updates between devices.
- Native mobile apps.

## 6. Personas and Users

### PERSONA-001 — Invited Small-Business User

- **Description:** The one owner or employee invited to use the first release.
- **Primary Need:** Capture a task quickly and find it later on desktop or mobile.
- **Key Pain Point:** Tasks scattered across notes, chats, and memory are easy to forget.

## 7. Assumptions and Dependencies

### Assumptions

- ASM-001 — The pilot starts with an empty list; no import from existing notes or chats is planned (assumption).

### Dependencies

- DEP-001 — The invited user needs access to the email inbox used for invitations and sign-in links.
- DEP-002 — The application needs email delivery for invitations and sign-in links, and persistent storage shared across signed-in devices.

## 8. Functional Requirements

### PRD-FR-001 — Invitation and Sign-In

- **Priority:** Must
- **Feature:** FEAT-001
- **Persona:** PERSONA-001

**Requirement**

The system shall grant access to a single invited account and authenticate the invited user on each device through a one-time link sent to the invited email address. The sign-in page shall let the invited user request a fresh link when a previous link expires or has been used.

**Business Rationale**

The user needs private access to the same list on both devices without public registration.

**Acceptance Criteria**

1. The invited user can accept the invitation and open the list. On a second device, a fresh link sent to the invited address opens the same account's list.
2. An expired or previously used link does not start a new signed-in session. The invited user can request a fresh link from the sign-in page and use it to gain access.
3. An uninvited address cannot create an account or gain access to the private list.

---

### PRD-FR-002 — Create a Task

- **Priority:** Must
- **Feature:** FEAT-002
- **Persona:** PERSONA-001

**Requirement**

The system shall allow the signed-in user to create a task with a title as its only input. It shall confirm a successful save by displaying the task at the top of the list. If saving fails, it shall show an error, retain the entered title in the form, and allow the user to retry.

**Business Rationale**

Entering just a title makes capture quick; retaining the title after a failed save avoids making the user retype it.

**Acceptance Criteria**

1. Submitting a valid title without any other task data creates a saved task at the top of the list without requiring a refresh.
2. Submitting an empty or whitespace-only title shows a validation message and creates no task.
3. When the save fails before the task is stored, the title stays in the form, a visible error explains that the task was not saved, and a successful retry after recovery adds the task to the list.

### PRD-FR-003 — View Saved Tasks

- **Priority:** Must
- **Feature:** FEAT-002
- **Persona:** PERSONA-001

**Requirement**

The system shall show all saved tasks in newest-first creation order and keep them available throughout the life of the account. Refreshing or reopening the list shall retrieve tasks saved on another device.

**Business Rationale**

The user needs to retrieve saved tasks on either device without maintaining separate lists.

**Acceptance Criteria**

1. An account with no saved tasks displays an empty list.
2. After the user saves distinguishable tasks in sequence, reopening the list shows them in reverse creation order.
3. With the list open on desktop and mobile, creating a task on one device and then refreshing or reopening the list on the other shows the new task in the correct order. The check passes in both directions.
4. After opening a new signed-in session for the same account, previously saved tasks are still available. The list exposes no edit, delete, archive, or completion actions.

## 9. Non-Functional Requirements

### PRD-NFR-001 — Private Account Access

- **Category:** Security
- **Priority:** Must

**Requirement**

The system shall restrict task reads and writes to an authenticated session for the invited account.

**Acceptance Criteria**

1. Without an authenticated session, neither the app nor its task read operations disclose saved titles.
2. Without an authenticated session, a task creation attempt is rejected and the saved list remains unchanged.

### PRD-NFR-002 — Desktop and Mobile Usability

- **Category:** Accessibility
- **Priority:** Must

**Requirement**

The system shall make sign-in, task creation, and list viewing usable in desktop and mobile web browsers. The specific browser support matrix is open (OQ-004).

**Acceptance Criteria**

1. On a desktop browser and on a mobile browser, the user can request a sign-in link, open the list, submit a title, and read the resulting task without installing an app.

## 10. User Journeys

### JOURNEY-001 — Sign In and Capture a Task

1. The user accepts the invitation and signs in using a one-time email link. If the link has expired or already been used, the user requests a replacement from the sign-in page.
2. The user enters a title and submits it. If saving fails, the user sees an error and can retry without retyping.
3. On success, the new task appears at the top of the list.

**Related Requirements:** PRD-FR-001, PRD-FR-002, PRD-NFR-001, PRD-NFR-002

### JOURNEY-002 — Find a Task on Another Device

1. The user saves a task on one device.
2. On the other device, the user signs in if needed, then opens or refreshes the list.
3. The user finds the task in the same private list, ordered newest first.

**Related Requirements:** PRD-FR-001, PRD-FR-003, PRD-NFR-001, PRD-NFR-002

## 11. Feature Breakdown

### FEAT-001 — Private Access

- **Summary:** Invite one user and support one-time email sign-in with link recovery.
- **Priority:** Must
- **Related Requirements:** PRD-FR-001, PRD-NFR-001, PRD-NFR-002
- **Expected Spec File:** `specs/FEAT-001-private-access.spec.md`

### FEAT-002 — Create and View Tasks

- **Summary:** Save title-only tasks and show the same persistent, newest-first list across devices.
- **Priority:** Must
- **Related Requirements:** PRD-FR-002, PRD-FR-003, PRD-NFR-001, PRD-NFR-002
- **Expected Spec File:** `specs/FEAT-002-create-and-view-tasks.spec.md`

## 12. Constraints

- CON-001 — The first release is for one invited account on desktop and mobile web browsers.
- CON-002 — Task actions are limited to create and view. Saved tasks remain visible for the life of the account.
- CON-003 — No fixed deadline, budget cap, required technology or hosting provider, or special compliance requirement has been identified.

## 13. Risks

| ID | Risk | Impact | Likelihood | Mitigation |
|---|---|---|---|---|
| RISK-001 | Delayed or undelivered email can block sign-in | High (assumption) | Not assessed | Verify invite and sign-in delivery to the pilot inbox; allow fresh link requests and identify a support contact before rollout |
| RISK-002 | An accidental or mistyped task stays visible because there is no edit or delete action | Medium (assumption) | Not assessed | Explain the create-and-view limitation during onboarding and collect feedback during the pilot |
| RISK-003 | The qualitative pilot demonstrates retrieval but cannot quantify a reduction in missed tasks | Medium (assumption) | Not assessed | Report the demonstrated outcome without claiming a measured reduction |

## 14. Open Questions

| ID | Question | Owner | Status | Decision/Due Date |
|---|---|---|---|---|
| OQ-001 | How is the initial invitation issued, and who handles access support if email delivery fails? | TBD | Open | TBD |
| OQ-002 | What are the link expiry and session duration, and how does the user sign out on a shared device? | TBD | Open | TBD |
| OQ-003 | Is there a title length limit, and how should retries behave if a save may have succeeded before the connection dropped? | TBD | Open | TBD |
| OQ-004 | Which desktop and mobile browser versions should be covered by launch acceptance testing? | TBD | Open | TBD |
| OQ-005 | What should the list show, and how can the user recover, when saved tasks cannot be loaded? | TBD | Open | TBD |
| OQ-006 | When will pilot feedback be collected, and who will record the demonstration for KPI-001? | TBD | Open | TBD |

## 15. Release and Rollout Considerations

- **Target Release:** First release; no fixed date.
- **Rollout Approach:** Invite one owner or employee to the pilot. Verify the sign-in and create-and-view journeys on desktop and mobile, then collect the qualitative outcome in KPI-001.
- **Migration Considerations:** Start with an empty list; no import is planned (assumption).
- **Training/Support Considerations:** Explain how to request a fresh sign-in link, refresh to see tasks added on another device, and what create-and-view only means. Support ownership and pilot feedback timing remain open (OQ-001, OQ-006).

## 16. Definition of Product Success

The product is successful when:

- The pilot user demonstrates finding a saved task they confirm they would otherwise have lost.
- All Must-priority requirements are accepted.
- Required quality and security outcomes are evidenced, including cross-device retrieval and private account access. No special compliance outcomes have been identified.

## 17. Approval

| Role | Name | Decision | Date |
|---|---|---|---|
| Product Owner | TBD | Pending | TBD |
| Business Sponsor | TBD | Pending | TBD |