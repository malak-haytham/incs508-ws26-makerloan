# Software Requirements Specification for MakerLoan

Version 0.1 (draft)
Prepared by: TODO
German International University, Winter 2026

## Revision History

| Name | Date | Reason For Changes | Version |
|------|------|--------------------|---------|
| Malak Haytham | 2026-11-27 | Added F1 (availability search and reservations): R01–R03, BR-01, assumption A-01, open points | 0.1 |
| Marwan Abdelaal | 2026-11-29 | Added F5 case/prototype traceability for R13–R15 and clarified R14 ownership | 0.1 |
| Mohamed Amro | 2026-11-29 | Added F4 (overdue handling): R10–R12, case/prototype traceability, open points | 0.1 |

## 1. Introduction

### 1.1 Purpose
### 1.2 Document Conventions
### 1.3 Intended Audience and Reading Suggestions
### 1.4 Product Scope
### 1.5 References

## 2. Overall Description

### 2.1 Product Perspective
### 2.2 Product Functions
### 2.3 User Classes and Characteristics
### 2.4 Operating Environment
### 2.5 Design and Implementation Constraints

- Overdue reminders are limited to email through the university's existing email service, as specified in R12 (F4).

### 2.6 User Documentation
### 2.7 Assumptions and Dependencies

- **A-01 (F1):** The equipment catalogue is small enough that a search returns results within the time stated in R03. The number of items is to be confirmed with the makerspace manager (see Appendix C).

## 3. External Interface Requirements

### 3.1 User Interfaces
### 3.2 Hardware Interfaces
### 3.3 Software Interfaces
### 3.4 Communications Interfaces

## 4. System Features

### F1: Availability Search and Reservations

**Description.** Borrowers (students, staff and lecturers) look up equipment in the makerspace catalogue, see whether an item is Available, Reserved or Checked Out, and reserve an item for a future day without visiting the loan desk. This supports business goal BG2 and, through the status shown for every item, BG1.

**Business rule used by this feature.** BR-01 (availability status), defined in section 5.5.

**Functional requirements**

| ID | Type | Requirement |
|----|------|-------------|
| R01 | Functional | The system shall let a borrower search the equipment catalogue by item name (partial, case-insensitive match) or by category (exact match) and shall display the availability status of each result as defined in BR-01. |
| R02 | Functional | The system shall let an authenticated borrower reserve an item for one selected future calendar day, provided the item is not Checked Out at the time of the request and has no active reservation for that day. |
| R03 | Non-functional (performance) | The system shall return and display the results of an R01 search within 2 seconds, measured from submitting the query to displaying the results, for at least 95% of searches against the catalogue size stated in assumption A-01. |

**Traceability (prototype)**

| Requirement | Backend | Frontend | How to check |
|-------------|---------|----------|--------------|
| R01 | `GET /api/availability` | Search form and results table on the availability page | Search by name and by category and check the status column |
| R02 | `POST /api/reservations` | Reserve button and date picker | Reserve for a future date; today's date gives 400, a repeat gives 409, a checked-out item gives 400 |
| R03 | `tookMs` in the search response | Timing line under the search form | Compare `tookMs` and the round trip against 2000 ms |

### F2:
### F3: ### F3: Item Status and Location Tracking
This feature allows staff to see where an item is and who currently has it, solving the issue of lost equipment and manual tracking. 

| ID | Requirement Description | Classification | Feature | Traceability |
| :--- | :--- | :--- | :--- | :--- |
| **R07** | The system shall allow authorized loan desk staff to view the current status (Available, Reserved, On Loan, Retired) and physical location of any item in the makerspace catalog. | FR | F3 | Case Problem: "Staff often do not know where an item is". <br> BG1. |
| **R08** | When a check-in or check-out action is completed, the system shall update the item's status and location in the database within 5 seconds. | NFR | F3 | Case Problem: "know at any time where each item is". <br> BG1. |
| **R09** | The system shall record a timestamp and the responsible staff member's ID every time an equipment item's status or location is modified. | FR | F3 | Case Problem: "who is responsible for it". <br> BG1. |
### F4: Overdue Handling

Case statement 7, "Overdue handling": "The system flags overdue loans and sends reminders." This feature supports business goal BG3 (reduce overdue and lost equipment). Stakeholders: loan desk student assistants (see overdue loans), borrowers (receive reminders), University IT (email service and university accounts), Mr. Richter (small, fixed budget).

**Requirements**

| ID | Type | Requirement |
|----|------|-------------|
| R10 | Functional | When a loan's due date and time has passed and the item has not been checked in, the system shall flag the loan as Overdue so that loan desk assistants can see it in the list of active loans. |
| R11 | Non-functional (timeliness) | The system shall send the first reminder for an overdue loan to the borrower within 15 minutes after the loan is flagged as Overdue, for at least 95% of overdue loans in a calendar month, measured as the difference between the flag timestamp and the reminder-sent timestamp in the system log. |
| R12 | Constraint | Overdue reminders shall be sent only by email, through the university's existing email service, to the borrower's university account address. Rationale: borrowers already have university accounts; the budget is small and fixed. |

**Traceability (case and prototype)**

| Requirement | Case / business goal | Backend | Frontend | How to check |
|-------------|----------------------|---------|----------|--------------|
| R10 | Case statement 7; BG3 | Every-minute job and `POST /api/overdue/run` (flag); `GET /api/overdue`; `OVERDUE_FLAGGED` audit entry | Overdue loans page ("Flagged overdue" column); `OVERDUE` badge in the F2 active-loans table | Check out an item with a due time a minute ahead; after it passes, the loan shows as Overdue on both pages. A loan checked in before its due time is never flagged |
| R11 | Case statement 7; BG3 | Same job sends the first reminder; `OVERDUE_REMINDER_SENT` audit entry with flag time, sent time and delay; `GET /api/overdue/timeliness` | "Reminder sent" and "Delay" columns; "R11 this month" card | Delay per loan is shown against 15 minutes; the timeliness endpoint returns the month's percentage and whether 95% is met |
| R12 | Case statement 7; BG3; constraints: university accounts, fixed budget | Email is the only reminder channel; address is the borrower's university account; email is simulated (log, notification and audit entry) | "Reminder sent to" column (EMAIL and address) | Every reminder record has channel `email` and the borrower's university address |

### F5: Safety Briefing Verification

Safety staff record completed briefings so the loan desk can verify a borrower's training before lending safety-relevant equipment. This feature supports business goal BG4.

**Functional requirements**

| ID | Type | Requirement |
|----|------|-------------|
| R13 | Functional | When an authorized staff member records that a borrower completed a safety briefing, the system shall store the borrower, the recording staff member, and the completion date and time, and mark the borrower as safety-certified. |
| R14 | Functional | When equipment requires a safety briefing, the system shall reject checkout if the selected borrower is not safety-certified. |

**Traceability (case and prototype)**

| Requirement | Case / business goal | Backend | Frontend | How to check |
|-------------|----------------------|---------|----------|--------------|
| R13 | BG4 — Safety briefing verification | `POST /api/safety/briefings`; `SafetyBriefing` record and audit log | F5 Record briefing form and briefing history | Record a briefing; verify borrower, staff member, server completion time, certification, and audit entry |
| R14 | BG4 — Safety briefing verification | F2 `POST /api/loans/checkout` safety gate; F5 `GET /api/safety/status/:borrowerId` | F2 Desk checkout and F5 certification status | An uncertified borrower is rejected for safety-controlled equipment before state changes; certified borrowers and non-safety equipment pass |

R14 is an F5 requirement enforced by the F2 checkout operation. It is distinct from R04 (recording a check-out), R05 (recording a check-in), and R06 (listing active loans); the shared checkout endpoint does not make these requirements duplicates.

## 5. Other Nonfunctional Requirements

### 5.1 Performance Requirements

- The search response time is specified in R03 (F1).
- The time to send the first overdue reminder is specified in R11 (F4).

### 5.2 Safety Requirements
### 5.3 Security Requirements

| ID | Type | Requirement |
|----|------|-------------|
| R15 | Non-functional (security) | The system shall permit only desk assistants, managers, and safety officers to view briefing records or borrower certification, or to record briefing completion. Any other authenticated role shall receive HTTP 403. |

**Traceability (case and prototype)**

| Requirement | Case / business goal | Backend | Frontend | How to check |
|-------------|----------------------|---------|----------|--------------|
| R15 | BG4 — Safety briefing verification | `GET /api/safety/borrowers`, `GET /api/safety/briefings`, `GET /api/safety/status/:borrowerId`, `POST /api/safety/briefings`; role guards | F5 safety staff page | Allowed roles can view and record; borrower roles receive 403 and unauthenticated requests receive 401 |
### 5.4 Software Quality Attributes
### 5.5 Business Rules

**BR-01 Availability status.** Every item in the catalogue has one of three statuses:

- **Checked Out:** the item is currently on loan.
- **Reserved:** the item is not Checked Out and has an active reservation for the current day.
- **Available:** the item is neither Checked Out nor Reserved.

Retired items are not shown.

## 6. Other Requirements

## Appendix A: Glossary

- **Borrower:** a student, staff member or lecturer who borrows equipment.
- **Active reservation:** a reservation that has not been cancelled and has not yet been fulfilled by a check-out.

## Appendix B: Analysis Models

Member 3: ### Traceability Matrix

| Requirement | Prototype UI / Endpoint |
| :--- | :--- |
| **R07** | `GET /api/tracking/all` and `GET /api/tracking/:id` <br> Frontend: F3Page.tsx (View Equipment Box) |
| **R08** | `PATCH /api/tracking/:id` <br> Frontend: F3Page.tsx (Update Status Form) |
| **R09** | `PATCH /api/tracking/:id` (Updates `lastModifiedBy` field and returns it in the response) |
## Appendix C: To Be Determined List

- **TBD-F1-1:** Number of items in the catalogue (assumption A-01), to be confirmed with the makerspace manager.
- **TBD-F1-2:** Pickup time and how long a reservation is held.
- **TBD-F1-3:** Cancelling a reservation and viewing "my reservations". The prototype provides both, but R01–R03 do not cover them.
- **TBD-F1-4:** University accounts and single sign-on are simulated by the prototype login.
- **TBD-F4-1:** Whether a reminder is repeated after the first one, and how often. R11 covers only the first reminder; the prototype sends only one.
- **TBD-F4-2:** Whether a grace period applies after the due date and time. R10 has none, and the prototype flags a loan as soon as the due time has passed.
- **TBD-F4-3:** The connection to the university's email service (R12). The prototype simulates sending; University IT must provide access.