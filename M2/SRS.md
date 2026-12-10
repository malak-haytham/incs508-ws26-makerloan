# Software Requirements Specification for MakerLoan

Version 2.0

Prepared by: Malak Haytham, Arwa Ismail, Marwan Abdelaal, Renad Hesham, Mohamed Amro

German International University, Winter 2026

Date: 2026-12-06

## Revision History

| Name | Date | Reason For Changes | Version |
|------|------|--------------------|---------|
| Malak Haytham | 2026-11-27 | Added F1 (availability search and reservations): R01–R03, BR-01, assumption A-01 | 0.1 |
| Arwa Ismail | 2026-11-28 | Added F3 (item status and location tracking): R07–R09 | 0.2 |
| Renad Hesham | 2026-11-29 | Added F2 (desk check-out and check-in): R04–R06 | 0.3 |
| Mohamed Amro | 2026-11-29 | Added F4 (overdue handling): R10–R12 with classification and case source | 0.4 |
| Marwan Abdelaal | 2026-11-29 | Added F5 (safety verification): R13–R15 | 0.5 |
| Malak Haytham | 2026-11-30 | Integrated all features; completed sections 1–3, 5 and 6, the classification tables, the traceability table and the appendices | 1.0 |
| Malak Haytham | 2026-12-06 | Milestone 2: deleted F4 (overdue handling, R10–R12); added F6 (equipment catalog management, R16–R20); updated sections 1, 2, 3 and 5, section 4.6 and Appendices A to D | 2.0 |
## 1. Introduction

### 1.1 Purpose

This document says what **MakerLoan** has to do. MakerLoan is a web system for managing equipment loans in a university makerspace. It has five features (F1, F2, F3, F5 and F6) and 17 active requirements (R01–R09, R13–R15 and R16–R20). Feature F4 (overdue handling) and its requirements R10–R12 were deleted in this version. This is version 2.0, written for Milestone 2 of INCS508 Requirements Engineering.

### 1.2 Document Conventions

- Requirements are numbered **R01–R20** and written with "shall". Each is typed as **Functional (FR)**, **Non-functional (NFR)** or **Constraint (C)**. Requirement numbers are never reused or renumbered: R10–R12 were deleted in version 2.0 and their numbers stay unused.
- Requirements changed in version 2.0 are marked at the start of their line with **[new]**, **[modified]** or **[deleted]**. Requirements without a tag are unchanged from version 1.0.
- Business rules are **BR-xx**, assumptions are **A-xx** and open points are **TBD-xx**. Appendix C collects the open points.
- F1 has R01–R03, F2 has R04–R06, F3 has R07–R09, F5 has R13–R15 and F6 has R16–R20. F4 (R10–R12) was deleted in version 2.0.

### 1.3 Intended Audience and Reading Suggestions

| Reader | What to read |
|---|---|
| Makerspace Manager (Mr. Jonas Richter, client and budget owner) | 1.4, 2.2, section 4 |
| Safety Officer (Ms. Grace Okafor) | 5.2, 5.5, F5 |
| Finance (Mr. Paul Becker, asset register) | 2.5, 3.3 |
| University IT (hosting and identity management) | 2.4, 2.5, 3.3, 3.4 |
| Loan desk assistants and borrowers | 2.3, section 4 |
| Developers and testers | Sections 3, 4, 5 and the traceability table in Appendix B |

Section 2 describes the product in general and section 3 the interfaces. Section 4 gives the requirements, feature by feature. Section 5 covers what applies to the whole system. The appendices hold the glossary, the traceability table and the open points.

### 1.4 Product Scope

Today the makerspace runs on paper slips and shared spreadsheets. Items get lost, reservations clash, and it's hard to tell where a piece of equipment is. MakerLoan replaces both with one web system: the equipment catalogue and its upkeep, reservations, check-out and check-in, status tracking and safety checks.

The system supports four business goals:

- **BG1:** Know at any time where each item is and who is responsible for it.
- **BG2:** Let borrowers check availability and reserve equipment without visiting the desk.
- **BG3:** Reduce overdue and lost equipment.
- **BG4:** Make sure safety-relevant equipment is only used by people who are allowed to use it.

Note: BG3 is no longer supported by a feature in version 2.0, because F4 (overdue handling) was deleted.

**In scope:** equipment catalogue, catalogue management (adding, editing and retiring items), availability, reservations, desk check-out and check-in, status and location tracking, safety compliance checks.

**Out of scope:** purchasing new equipment, booking rooms or machines that never leave the makerspace, deep repair management.

### 1.5 References

1. MakerLoan case description and project description, INCS508 Requirements Engineering, German International University (GIU), Winter 2026. This is the source of the stakeholders, business goals BG1–BG4, the five core areas, the scope and the constraints used in this document.
2. IEEE Std 830-1998, *IEEE Recommended Practice for Software Requirements Specifications*, IEEE Computer Society, 1998. The sample SRS documents supplied for the course (Web Publishing System, Book E-Commerce System, Urban Platforms, I2V third-party delivery) are based on it, and this document follows the course SRS template (sections 1 to 6 and appendices).
3. MakerLoan Milestone 1 prototype, repository `incs508-ws26-makerloan` (README with the demo walkthrough, `M1/QA-CHECKLIST.md`, `M1/prototype/docs/F4-OVERDUE.md`).
4. MakerLoan backend API documentation (Swagger), available at `/api/docs` when the prototype backend is running. It lists the endpoints named in Appendix B.

## 2. Overall Description

### 2.1 Product Perspective

MakerLoan is a new system that replaces the paper slips and shared spreadsheets. It does depend on two university systems: university accounts (single sign-on) for identity, and the finance asset register, which equipment records have to follow. University IT handles hosting and identity management. The prototype fakes the university accounts with its own login and a few demo users, and it isn't connected to the asset register.

### 2.2 Product Functions

- **F1 Availability search and reservations:** borrowers search the catalogue, see whether an item is Available, Reserved or Checked Out, and reserve it for a future day.
- **F2 Desk check-out and check-in:** loan desk assistants hand out and take back equipment and record its condition.
- **F3 Item status and location tracking:** loan desk staff can see where an item is, what state it is in and who has it.
- **F4 Overdue handling:** deleted in version 2.0 (R10–R12 are marked deleted in section 4.4).
- **F5 Safety verification:** safety briefings are recorded, and safety-relevant equipment is only checked out to borrowers who are safety-certified.
- **F6 Equipment catalog management:** desk assistants and the manager add, edit and retire items so that the catalogue stays accurate.

### 2.3 User Classes and Characteristics

| User class | Description | What they use |
|---|---|---|
| Borrowers (students, staff including lecturers) | Request and use equipment, usually occasional users | F1 |
| Loan desk assistants | Hand out and take back equipment, frequent users at the desk | F2, F3, F5 (view), F6 |
| Makerspace Manager | Oversees the makerspace | F2, F3, F5 (view), F6 |
| Safety Officer | Records safety briefings and checks compliance | F5 |

Everyone logs in with a university account, and section 5.5 shows what each class may do. Borrowers come in now and then and need a simple search and reservation page. Loan desk assistants are students who use the system all day, often with a queue waiting, so check-out and check-in must take few steps. The manager and the safety officer use it occasionally to review and to record briefings. Desk assistants and the manager also keep the equipment catalogue up to date (F6). This is the team's own picture of the users (assumption A-03).

### 2.4 Operating Environment

MakerLoan runs in a normal web browser on a computer or a phone. The server side is hosted by University IT. We assume the current versions of Chrome, Edge, Firefox and Safari (assumption A-04). The hosting platform, operating system and versions still have to be agreed with University IT (TBD-ALL-2). The prototype uses a MongoDB Atlas database and a Node.js server.

### 2.5 Design and Implementation Constraints

These limits apply to the whole system:

- It has to work with the existing university accounts (single sign-on and identity management).
- It has to follow the finance asset register kept by Finance.
- It has to stay within a fixed budget.
- The prototype is built with a NestJS and TypeScript backend on MongoDB (Mongoose), a React frontend built with Vite, and an API documented in Swagger.
- The backend does all validation and permission checks. The interface only hides what a user may not use.
- Login tokens are kept in secure browser cookies and are never sent in a response body.

The first three come from the case. In version 2.0 no numbered requirement is a constraint: R12, the only one, was deleted together with F4.

### 2.6 User Documentation

The prototype has a README that explains how to run it, and Swagger documents the backend API. There's no separate user manual for Milestones 1 and 2. The demo walkthrough in the README shows each feature in use.

### 2.7 Assumptions and Dependencies

- **A-01 (F1):** R03 is measured against a catalogue of 7 items, which is the size of the prototype catalogue. The size of the real makerspace catalogue still has to be confirmed with the Makerspace Manager (TBD-F1-1).
- **A-02:** In the prototype, university accounts are simulated by the login.
- **A-03:** The user class descriptions in section 2.3 are the team's understanding and haven't been confirmed with the client.
- **A-04:** The browsers listed in section 2.4 are the team's assumption.
- **A-05:** The Makerspace Manager may also process check-outs and check-ins (see BR-04).
- **Dependency:** University IT provides hosting and identity management.
- **Dependency:** Finance provides the asset register that equipment records must adhere to.

## 3. External Interface Requirements

### 3.1 User Interfaces

MakerLoan is used through a web interface with a sidebar and one page per area. Each user only sees the pages their role may use.

| Page | Used by |
|---|---|
| Overview | everyone |
| Availability and reservations (F1) | everyone, reservations by borrowers only |
| Check-out and check-in (F2) | loan desk assistants, manager |
| Item tracking (F3) | loan desk assistants, manager |
| Safety briefings (F5) | loan desk assistants, manager, safety officer |
| Equipment catalog (F6) | loan desk assistants, manager |

All pages share one colour palette and layout. Errors appear as readable messages on the page. A user who opens a page they aren't allowed to use sees an "access restricted" or "staff only" message.

### 3.2 Hardware Interfaces

The case doesn't mention any dedicated hardware. In the prototype, items are picked by selecting them in the system. Whether the desk uses barcode scanners or label printers is still open (TBD-ALL-5).

### 3.3 Software Interfaces

- **Database:** MongoDB stores users, equipment, loans, reservations and safety briefings.
- **University accounts (SSO):** used for login and identity. Simulated by the prototype login.
- **Finance asset register:** equipment records must follow it. The interface still has to be agreed with Finance, Mr. Paul Becker (TBD-ALL-3). The prototype doesn't connect to it.
- **REST API:** the frontend talks to the backend through a JSON API documented in Swagger.

### 3.4 Communications Interfaces

The frontend and backend talk to each other over HTTP(S) using JSON, and login uses secure cookies.

## 4. System Features

### 4.1 F1: Availability Search and Reservations

#### 4.1.1 Description and Priority

Borrowers (students, staff and lecturers) look up equipment in the makerspace catalogue and see whether each item is Available, Reserved or Checked Out. They can also reserve an item for a future day without going to the loan desk. This supports business goal BG2. Priority: High.

**Business rule used by this feature:** BR-01 (availability status), defined in section 5.5.

#### 4.1.2 Stimulus/Response Sequences

| Stimulus | Response |
|---|---|
| A borrower enters an item name or category and starts a search | The system lists the matching items with their availability status |
| A borrower chooses a future day for an item and confirms | The system creates the reservation, or explains why it cannot (item checked out, already reserved that day, date not in the future) |
| A user who is not a borrower tries to reserve | The system refuses |

#### 4.1.3 Functional Requirements

| ID | Type | Requirement |
|----|------|-------------|
| R01 | Functional | The system shall let a borrower search the equipment catalogue by item name (partial, case-insensitive match) or by category (exact match) and shall display the availability status of each result as defined in BR-01. |
| R02 | Functional | The system shall let an authenticated borrower reserve an item for one selected future calendar day, provided the item is not Checked Out at the time of the request and has no active reservation for that day. |
| R03 | Non-functional (performance) | The system shall return and display the results of an R01 search within 2 seconds, measured from submitting the query to displaying the results, for at least 95% of searches against the catalogue size stated in assumption A-01. |

**Classification and source (case description)**

| ID | Class | Where it comes from in the case | Business goal |
|----|-------|---------------------------------|---------------|
| R01 | FR | Problem: the paper slips and shared spreadsheets make it hard to track equipment. Feature: a searchable catalogue showing what items exist and their real-time availability | BG2 |
| R02 | FR | Problem: scheduling conflicts. Feature: borrowers can reserve items in advance to ensure availability before visiting the desk | BG2 |
| R03 | NFR | BG2 only works if borrowers get an answer without waiting. The figures (2 seconds, 95%) are the team's own target, not stated in the case, and are to be confirmed with the client (A-01, TBD-F1-1) | BG2 |

None of the three F1 requirements is a constraint (C). The constraints for the whole system are in section 2.5.

### 4.2 F2: Desk Check-out and Check-in

#### 4.2.1 Description and Priority

Loan desk assistants process the loans. They hand equipment to a borrower with a due date, record the item's condition, and confirm the return when the item comes back. This supports BG1. Priority: High.

#### 4.2.2 Stimulus/Response Sequences

| Stimulus | Response |
|---|---|
| The desk assistant selects a borrower, an item and a due date and confirms check-out | The system records the loan and marks the item as Checked Out, or refuses (safety briefing missing, item for in-house use only, due date not in the future, item already out) |
| The desk assistant checks an item in and records its condition | The system closes the loan, records the condition and makes the item available again |

#### 4.2.3 Functional Requirements

R04 (FR, F2): The system shall allow authorized loan desk staff to check out an item to a borrower, recording the borrower, the item, the due date, the item's condition at hand-out, and who issued the loan and when.

R05 (FR, F2): The system shall allow authorized loan desk staff to check in a borrowed item, recording its condition on return (good, damaged or missing parts, with an optional note), closing the loan and making the item available again.

[modified] R06 (FR, F2): The system shall show authorized loan desk staff the items that are currently on loan, with the item, the borrower, the due date and the status of each loan.

**Classification and source (case description)**

| ID | Class | Where it comes from in the case | Business goal |
|----|-------|---------------------------------|---------------|
| R04 | FR | Problem: lost items on paper slips. Feature: a digital workflow for assistants to process loans | BG1 |
| R05 | FR | Feature: record item condition and confirm returns | BG1 |
| R06 | FR | Business goal: know at any time where each item is and who is responsible for it | BG1 |

None of the three F2 requirements is a constraint (C). The rules that check-out enforces (future due date, in-house items refused, safety briefing needed, a reserved item only to the borrower who reserved it, an item already out refused) are not separate requirements. The safety rule is written once, as R14 in F5.

### 4.3 F3: Item Status and Location Tracking

#### 4.3.1 Description and Priority

This feature lets staff see where an item is and who has it. It addresses lost equipment and manual tracking. It supports BG1. Priority: Medium.

#### 4.3.2 Stimulus/Response Sequences

| Stimulus | Response |
|---|---|
| Loan desk staff open an item | The system shows its status, location and current holder |
| Loan desk staff change an item's status or location | The system saves the change |
| A check-out or check-in is completed | The system updates the item's status and location |

#### 4.3.3 Functional Requirements

| ID | Type | Requirement |
|----|------|-------------|
| R07 | Functional | The system shall allow authorized loan desk staff to view the current status (Available, Reserved, On Loan, Retired) and physical location of any item in the makerspace catalog. |
| R08 | Non-functional | When a check-in or check-out action is completed, the system shall update the item's status and location in the database within 5 seconds. |
| R09 | Functional | The system shall record a timestamp and the responsible staff member's ID every time an equipment item's status or location is modified. |

Source of each requirement (case description): R07 "Staff often do not know where an item is" (BG1). R08 "know at any time where each item is" (BG1). R09 "who is responsible for it" (BG1). "On Loan" means the same as "Checked Out" in BR-01 (see the glossary).

### 4.4 F4: Overdue Handling (deleted in version 2.0)

F4 was deleted in Milestone 2. Its requirements R10–R12 are kept below with their original version 1.0 text and the tag [deleted]. The system no longer flags overdue loans or sends reminders, and the prototype no longer contains F4. The numbers R10–R12 are not reused.

#### 4.4.1 Description and Priority

Original description (version 1.0): The system checks loans against their due date, flags the ones that are overdue and reminds the borrower, so the desk doesn't have to chase people by hand. This supports BG3. Priority: Medium.

Reason for deletion: in the team's prioritization F4 had the highest risk and only modest value. Access to the university email service was still open, the reminder target in R11 was the team's own figure, and staff can still see each loan's due date in the list of items currently on loan (R06).

#### 4.4.2 Stimulus/Response Sequences

None in version 2.0. The two version 1.0 sequences (a loan passing its due date is flagged and the borrower is reminded; staff open the overdue page) no longer apply.

#### 4.4.3 Functional Requirements

[deleted] R10 (FR, F4): When a loan's due date and time has passed and the item has not been checked in, the system shall flag the loan as Overdue so that loan desk assistants can see it in the list of active loans.

[deleted] R11 (NFR, F4): The system shall send the first reminder for an overdue loan to the borrower within 15 minutes after the loan is flagged as Overdue, for at least 95% of overdue loans in a calendar month, measured as the difference between the flag timestamp and the reminder-sent timestamp in the system log.

[deleted] R12 (C, F4): Overdue reminders shall be sent only by email, through the university's existing email service, to the borrower's university account address.

**Classification and source (case description), as in version 1.0**

| ID | Class | Where it comes from in the case | Business goal |
|----|-------|---------------------------------|---------------|
| R10 | FR | Case statement 7: "The system flags overdue loans and sends reminders" | BG3 |
| R11 | NFR (timeliness) | Case statement 7. The 15 minutes and 95% are the team's own target, not from the case | BG3 |
| R12 | C | Case statement 7. The case leaves the notification channel open; the team chose email because borrowers already have university accounts (a known constraint) and the budget is small and fixed | BG3 |

Effect of the deletion: R06 no longer shows an Overdue status (R06 is [modified] in section 4.2), R12 was the only constraint among the requirements (section 2.5), and TBD-F4-1 and TBD-F4-2 are closed (Appendix C). BG3 is no longer supported by a feature (section 1.4).

### 4.5 F5: Safety Verification

#### 4.5.1 Description and Priority

The system makes sure safety-relevant equipment (power tools, for example) only goes to people who have a safety briefing on record. Authorized staff (loan desk assistants, managers and safety officers) record the briefings, and check-out of safety-relevant equipment is blocked for anyone who isn't safety-certified. This supports BG4. Priority: High.

#### 4.5.2 Stimulus/Response Sequences

| Stimulus | Response |
|---|---|
| A safety officer records a completed briefing for a borrower | The system saves who recorded it and when, and marks the borrower as certified |
| The desk checks out safety-relevant equipment to a borrower without a briefing | The system refuses the check-out |
| An unauthorised user opens the safety pages or calls their functions | The system refuses |

#### 4.5.3 Functional Requirements

R13 (FR, F5): When an authorized staff member records a completed safety briefing, the system shall save the borrower, the recording staff member, and the completion date and time, and shall mark the borrower as safety-certified.

[modified] R14 (FR, F5): When an equipment item's catalog record indicates that a safety briefing is required, the system shall reject check-out if the borrower is not safety-certified.

R15 (NFR, F5): The system shall allow only desk assistants, managers, or safety officers to record briefings or view briefing records and borrower certification status; other roles shall receive an authorization error (HTTP 403).

**Classification and source (case description)**

| ID | Class | Where it comes from in the case | Business goal |
|----|-------|---------------------------------|---------------|
| R13 | FR | Feature: system records safety briefings for users | BG4 |
| R14 | FR | Feature: safety-relevant equipment can only be loaned to users with a valid safety briefing; the F6 catalog flag identifies equipment that requires one | BG4 |
| R15 | NFR (security, access control) | BG4: make sure safety-relevant equipment is only used by people who are allowed to use it. The case does not name the roles; the three roles are the team's choice | BG4 |

None of the three F5 requirements is a constraint (C). R14 belongs to F5, but it is enforced when the desk checks an item out in F2 (R04), so it isn't repeated as an F2 requirement.

### 4.6 F6: Equipment Catalog Management

#### 4.6.1 Description and Priority

Desk assistants and the makerspace manager keep the equipment catalogue up to date. They can add new items, edit item details and retire items that are no longer in use, so that borrowers always search an accurate catalogue (F1). This supports business goal BG1. Priority: Medium (to be confirmed with the client).

**Business rules used by this feature:** BR-01 (availability status), BR-03 (in-house items) and BR-04 (who may do what), defined in section 5.5.

#### 4.6.2 Stimulus/Response Sequences

| Stimulus | Response |
|---|---|
| A desk assistant or the manager enters the details of a new item and confirms | The system adds the item to the catalogue with the status Available |
| A desk assistant or the manager submits a new item without a name or a category | The system refuses and explains which detail is missing |
| A borrower or the safety officer tries to add an item | The system refuses |

#### 4.6.3 Functional Requirements

[new] R16 (FR, F6): The system shall let an authenticated desk assistant or the manager add a new item to the equipment catalogue by entering its name, its category, whether it is a take-home item (may leave the makerspace) or an in-house item (stays in the makerspace), and whether it requires a safety briefing, and shall create the item with the status Available.

[new] R17 (FR, F6): The system shall allow authorized loan desk staff to edit an existing catalog item's category, whether the item is in-house or take-home, and whether the item needs a safety briefing, and shall show the item's new values as its current details.

[new] R18 (FR, F6): The system shall allow authorized staff to retire an equipment item, removing it from the public catalog and preventing it from being reserved or checked out.

[new] R19 (NFR, F6): The system shall allow only loan desk assistants and the Makerspace Manager to add, edit or retire equipment catalog items; any other role shall receive an authorization error (HTTP 403), and the catalog shall stay unchanged.

[new] R20 (NFR, F6): The system shall reflect each successful catalog addition, edit, or retirement in availability search results within 5 seconds after the catalog change is saved.

**Classification and source (case description)**

| ID | Class | Where it comes from in the case | Business goal |
|----|-------|---------------------------------|---------------|
| R16 | FR | Scope: the equipment catalog is in scope, and the makerspace must digitise it instead of paper slips and spreadsheets. The manager, Mr. Jonas Richter, owns the catalogue. Feature F6 was added in Milestone 2 | BG1 |
| R17 | FR | Scope: the equipment catalog is in scope. The case leaves the inventory categories and which items need a safety briefing open, so staff must be able to edit them. | BG1 |
| R18 | FR | F6 feature: retiring equipment to keep the catalog up to date. | BG1 |
| R19 | NFR (security, access control) | BG1: the catalogue is the record of what exists, so only the staff who run the desk and the makerspace may change it. Loan desk assistants process equipment and the Makerspace Manager (Mr. Jonas Richter) owns the catalogue. The case does not name the roles; the two roles are the team's choice (BR-04) | BG1 |
| R20 | NFR (timeliness) | BG1 requires staff to know where each item is; the 5-second threshold is the team's own target and must be confirmed with the client | BG1 |

## 5. Other Nonfunctional Requirements

### 5.1 Performance Requirements

Performance targets are stated next to their features: R03 (F1, search time, 2 seconds), R08 (F3, status update, 5 seconds) and R20 (F6, catalogue change visible in search, 5 seconds).

### 5.2 Safety Requirements

Equipment whose catalog record marks it as requiring a safety briefing may only be loaned to people with a valid safety briefing recorded (BG4, BR-02). F5 records the briefings and F2 refuses check-out without one. What counts as a valid briefing, and whether it expires, still has to be confirmed with the Safety Officer, Ms. Grace Okafor (TBD-ALL-4). Until then the prototype treats a recorded briefing as valid with no expiry date. The case gives no expiry, so we haven't made one up.

### 5.3 Security Requirements

These rules apply to the whole system and aren't counted among R01–R20:

- Every function needs a logged-in university account.
- The backend checks permissions on every request. Hiding a page in the interface is only a convenience.
- Passwords are stored only as hashes and are never returned.
- Login tokens are kept in secure browser cookies.
- Check-outs and check-ins are written to an audit log.
- Item and loan updates at check-out and check-in are atomic, so two desks can't check out the same item or return the same loan twice.

### 5.4 Software Quality Attributes

We state no other quality attributes. The case gives no figures for usability, availability or maintainability, and we haven't invented any. R03, R08 and R20 are the only measurable quality targets, and their figures are the team's own.

### 5.5 Business Rules

**BR-01 Availability status.** Every item in the catalogue has one of three statuses:

- **Checked Out:** the item is currently on loan.
- **Reserved:** the item is not Checked Out and has an active reservation for the current day.
- **Available:** the item is neither Checked Out nor Reserved.

Retired items are not shown.

**BR-02 Safety briefing.** Equipment whose catalog record indicates that a safety briefing is required may only be checked out to a borrower who has a valid safety briefing recorded (BG4). *Source: project description.*

**BR-03 In-house items.** Items marked for in-house use stay in the makerspace and are not checked out; take-home items may leave the makerspace. *Source: project description (catalogue shows in-house or take-home).*

**BR-04 Who may do what.**

| Function | Borrowers | Desk assistant | Manager | Safety officer |
|---|---|---|---|---|
| Search the catalogue (R01) | yes | yes | yes | yes |
| Reserve an item (R02) | yes | no | no | no |
| Check out and check in (F2) | no | yes | yes | no |
| View and update item status and location (F3) | no | yes | yes | no |
| Manage the equipment catalog (F6, R16–R19) | no | yes | yes | no |
| View safety briefings and certification status (F5, R15) | no | yes | yes | yes |
| Record a safety briefing (F5, R13, R15) | no | yes | yes | yes |

The manager may also process check-outs and check-ins (assumption A-05).

## 6. Other Requirements

The system keeps data on users (with role and safety status), equipment (with status, location, condition and whether it is in-house or take-home), reservations, loans and safety briefings. We found no further requirements (internationalisation, legal, reuse), and the case doesn't mention any.

## Appendix A: Glossary

| Term | Definition |
|---|---|
| Active reservation | A reservation that has not been cancelled and has not yet been fulfilled by a check-out |
| Audit log (system log) | A record of who did what and when, kept for check-out and check-in |
| Available | An item that is neither Checked Out nor Reserved (BR-01) |
| Borrower | A student, staff member or lecturer who borrows equipment |
| Catalogue | The list of all equipment that exists in the makerspace |
| Check-in | The desk process of taking an item back and recording its condition |
| Check-out | The desk process of handing an item to a borrower with a due date |
| Checked Out | An item that is currently on loan (BR-01). "On Loan" (used in F3) means the same |
| In-house item | An item that must stay in the makerspace |
| Loan | The record of an item handed to a borrower, from check-out until check-in |
| Loan desk assistant | The student assistant who hands out and takes back equipment |
| Makerspace Manager | The person in charge of the makerspace and the project client (Mr. Jonas Richter) |
| Overdue | A loan that has passed its due date and time and has not been returned. Overdue handling (F4) was deleted in version 2.0 |
| Reserved | An item that is not Checked Out and has an active reservation for the current day (BR-01) |
| Retired item | An item that has been taken out of use in the equipment catalogue (F6). Retired items are not shown in the catalogue (BR-01) |
| Safety briefing | A short safety instruction a borrower must complete before using safety-relevant equipment |
| Safety-relevant equipment | Equipment that needs a valid safety briefing, for example power tools |
| Safety Officer | The person who ensures safety compliance (Ms. Grace Okafor) |
| SSO | Single sign-on: login with the existing university account |
| Take-home item | An item that may leave the makerspace |

## Appendix B: Analysis Models

### Traceability: requirements to prototype

| Requirement | Prototype (backend and frontend) | How to check |
|---|---|---|
| R01 | `GET /api/availability`; search form and results table on the Availability page | Search by name and category and check the status column |
| R02 | `POST /api/reservations`; reserve button and date picker | Reserve for a future date; today's date gives 400, a repeat gives 409, a checked-out item gives 400 |
| R03 | `tookMs` in the search response; timing line under the search form | Compare `tookMs` and the round trip against 2000 ms |
| R04 | `POST /api/loans/checkout`; "Check out an item" card on the Check-out page (/desk); helper lists `GET /api/loans/borrowers` and `GET /api/loans/available-equipment` | Log in as desk@, pick a borrower, an item and a future due date; the item becomes On Loan |
| R05 | `POST /api/loans/{id}/checkin`; check-in panel on /desk | Check the loan in with a condition; the loan becomes Returned and the item Available |
| R06 | `GET /api/loans/active`; "Items currently out" table on /desk | Compare the table with the items that are On Loan |
| R07 | `GET /api/tracking/:id` and `GET /api/tracking/all`; Item tracking page | Open an item and check status and location |
| R08 | The status and location update happens inside `POST /api/loans/checkout` and `POST /api/loans/{id}/checkin` (F2); the Check-out page | Check out or check in an item and compare the item's update time with the loan time (within 5 seconds) |
| R09 | `PATCH /api/tracking/:id`; equipment `lastModifiedBy` and update timestamp | Change an item's location as desk@ and check that the staff ID and the time are recorded |
| R10 (deleted) | Removed in version 2.0 together with F4 | Not applicable |
| R11 (deleted) | Removed in version 2.0 together with F4 | Not applicable |
| R12 (deleted) | Removed in version 2.0 together with F4 | Not applicable |
| R13 | `POST /api/safety/briefings`; Record briefing form and history on the Safety briefings page | Record a briefing and check the borrower, the staff member, the time and the certification |
| R14 | Safety check inside `POST /api/loans/checkout` (F2); `GET /api/safety/status/:borrowerId` (F5) | Check out a power tool to an uncertified borrower: refused before anything changes; to a certified borrower: allowed |
| R15 | Role checks on the F5 safety endpoints; Safety briefings page | Desk, manager and safety officer succeed; a student gets 403; a logged-out user gets 401 |
| R16 | `POST /api/catalog` (add item) and `GET /api/catalog`; "Add an item (R16)" form on the Equipment catalog page (/catalog) | Log in as desk@, add an item: it appears in the table and in the availability search with status Available; a borrower gets 403 |
| R17 | `PATCH /api/catalog/:id`; "Edit an item (R17)" form on the Equipment catalog page (/catalog) | Log in as desk@, select an item, change its category and save: the table shows the new category, and the timing line confirms the change in the availability search |
| R18 | `PATCH /api/catalog/:id/retire`; "Retire" button on the Equipment catalog page (/catalog) | Log in as desk@, click Retire on an item: the item's status changes to RETIRED, and it disappears from the F1 search and F3 tracking dropdown |
| R19 | Role checks (desk assistant and manager only) on `POST /api/catalog`, `PATCH /api/catalog/:id` and `PATCH /api/catalog/:id/retire`; the Equipment catalog page (/catalog) is hidden from other roles | As desk@ or manager@ the three calls succeed; as student@ or safety@ each returns 403 and the catalog is unchanged; logged out they return 401 |
| R20 | The Add, Edit and Retire actions on the Equipment catalog page (`/catalog`) and `GET /api/availability`; the R20 timing line on the page | Log in as desk@, add, edit or retire an item and search for it in Availability: the change shows within 5 seconds (check the timing line) |

## Appendix C: To Be Determined List

- **TBD-F1-1:** Number of items in the real makerspace catalogue (the prototype has 7, assumption A-01), to be confirmed with the Makerspace Manager.
- **TBD-F1-2:** Pickup time and how long a reservation is held.
- **TBD-F1-3:** Cancelling a reservation and viewing "my reservations". The prototype provides both, but R01–R03 do not cover them.
- **TBD-F1-4:** University accounts and single sign-on are simulated by the prototype login.
- **TBD-F4-1:** Closed in version 2.0: F4 (overdue handling) was deleted.
- **TBD-F4-2:** Closed in version 2.0: F4 (overdue handling) was deleted.
- **TBD-ALL-1:** Priority (High, Medium, Low) of each feature, to be confirmed with the client.
- **TBD-ALL-2:** Hosting platform and environment agreed with University IT.
- **TBD-ALL-3:** Interface to the finance asset register (Finance, Mr. Paul Becker).
- **TBD-ALL-4:** What counts as a valid safety briefing and how long it lasts (Safety Officer).
- **TBD-ALL-5:** Whether the desk uses barcode scanners or label printers (client).

## Appendix D: Requirements Classification Summary

| ID | Feature | Class | Business goal |
|----|---------|-------|---------------|
| R01 | F1 | FR | BG2 |
| R02 | F1 | FR | BG2 |
| R03 | F1 | NFR | BG2 |
| R04 | F2 | FR | BG1 |
| R05 | F2 | FR | BG1 |
| R06 | F2 | FR | BG1 |
| R07 | F3 | FR | BG1 |
| R08 | F3 | NFR | BG1 |
| R09 | F3 | FR | BG1 |
| R10 | F4 (deleted) | FR | BG3 |
| R11 | F4 (deleted) | NFR | BG3 |
| R12 | F4 (deleted) | C | BG3 |
| R13 | F5 | FR | BG4 |
| R14 | F5 | FR | BG4 |
| R15 | F5 | NFR | BG4 |
| R16 | F6 | FR | BG1 |
| R17 | F6 | FR | BG1 |
| R18 | F6 | FR | BG1 |
| R19 | F6 | NFR | BG1 |
| R20 | F6 | NFR | BG1 |