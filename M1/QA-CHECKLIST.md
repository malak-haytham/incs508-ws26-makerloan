# M1 QA Checklist

This checklist covers the five selected features and all 15 unique requirements in the [SRS](./SRS.md). Every requirement is assigned to exactly one feature. Classification uses `FR` (functional), `NFR` (non-functional), and `C` (constraint).

## Coverage checks

- [ ] Exactly five features are covered: F1–F5.
- [ ] Exactly 15 requirement IDs are covered: R01–R15, once each.
- [ ] Every requirement has one classification and one feature owner.
- [ ] Each requirement traces to its implementation and a demonstrable check.
- [ ] R14 is owned by F5 and enforced at the F2 checkout endpoint; it is not duplicated as an F2 requirement.

## Requirement checks

| ID | Feature | Classification | Requirement check | Prototype trace | Demonstration |
|---|---|---|---|---|---|
| R01 | F1 — Availability search and reservations | FR | Search by partial case-insensitive name or exact case-insensitive category and show availability. | `GET /api/availability`; F1 search form and results table | Search by a partial name and by category; verify each result's status. |
| R02 | F1 — Availability search and reservations | FR | Let a borrower reserve an eligible item for one future calendar day. | `POST /api/reservations`; F1 Reserve control and date picker | Reserve for a future date; verify today's date, a checked-out item, and a duplicate reservation are rejected. |
| R03 | F1 — Availability search and reservations | NFR — Performance | Return and display search results within 2 seconds for at least 95% of searches against the catalogue size in assumption A-01. | `tookMs` in `GET /api/availability`; F1 timing line | Measure the displayed timing across a representative run against the A-01 catalogue size and verify the 2-second target and 95% threshold. |
| R04 | F2 — Check-out and check-in | FR | Record a desk check-out with the selected borrower and due date. | `POST /api/loans/checkout`; F2 Desk checkout form | Check out a take-home item; verify the loan records the borrower and due date. |
| R05 | F2 — Check-out and check-in | FR | Let desk staff check in a returned item and record its condition. | `POST /api/loans/:id/checkin`; F2 check-in form | Check in an active loan with a condition; verify the return and condition are saved. |
| R06 | F2 — Check-out and check-in | FR | Show desk staff which items are out, who has them, and when they are due. | `GET /api/loans/active`; F2 active-loans table | Verify the active-loans row shows item, borrower, due date, and status. |
| R07 | F3 — Item status and location tracking | FR | Let authorized desk staff view an item's current status and physical location. | `GET /api/tracking/:id`; F3 item details | Select an item and verify its current status and location are displayed. |
| R08 | F3 — Item status and location tracking | NFR — Performance | Persist status and location changes within 5 seconds after check-in or check-out. | F2 `POST /api/loans/checkout` and `POST /api/loans/:id/checkin`; F2 Desk workflow | Check out or check in an item; verify its status and location are updated within 5 seconds. |
| R09 | F3 — Item status and location tracking | FR | Record the timestamp and staff member responsible for each status or location change. | `PATCH /api/tracking/:id`; equipment `lastModifiedBy` and timestamps | Make a change; verify the database records the modifying staff ID and update timestamp. |
| R10 | F4 — Overdue handling | FR | Flag a loan as overdue after its due date/time if it has not been checked in. | Scheduled F4 job and `POST /api/overdue/run`; Overdue page and F2 active-loans table | Let a loan pass its due time or run the job; verify it is flagged as overdue. |
| R11 | F4 — Overdue handling | NFR — Timeliness | Send the first overdue reminder within 15 minutes for at least 95% of overdue loans in a calendar month. | `GET /api/overdue/timeliness`; flag/reminder timestamps and delay | Run the overdue check; verify reminder delay and monthly percentage against the 15-minute/95% targets. |
| R12 | F4 — Overdue handling | C | Send overdue reminders only by email to the borrower's university account address. | F4 reminder channel and recipient metadata; Overdue page | Verify the reminder records `email` and the borrower's university address. Email delivery is simulated in this prototype. |
| R13 | F5 — Safety briefing verification | FR | Record the borrower, recording staff member, and completion time, and mark the borrower safety-certified. | `POST /api/safety/briefings`; F5 Record briefing form and history | Record a briefing; verify the borrower, staff member, server timestamp, certification, and audit entry. |
| R14 | F5 — Safety briefing verification | FR | Reject checkout of equipment requiring a safety briefing when the borrower is not safety-certified. | F2 `POST /api/loans/checkout` safety gate; F5 `GET /api/safety/status/:borrowerId` | Log in as `desk@giu-uni.de` and select `staff@giu-uni.de` (Stefan Staff) as the borrower for the Cordless Drill. Confirm the borrower is uncertified and checkout returns 403 before loan or equipment state changes. `student@giu-uni.de` is certified in the shared database, so do not use that account for the block demo. Verify certified borrowers and non-safety equipment pass. |
| R15 | F5 — Safety briefing verification | NFR — Security | Restrict briefing and borrower certification access/recording to desk assistants, managers, and safety officers. | F5 safety endpoints and role guards; F5 safety staff page | Verify allowed roles succeed, borrower roles receive 403, and unauthenticated requests receive 401. |

## Feature and case/goal trace

| Feature | Requirements | Case / business goal trace |
|---|---|---|
| F1 — Availability search and reservations | R01–R03 | BG2; availability status also supports BG1, as stated in the SRS. |
| F2 — Check-out and check-in | R04–R06 | Desk check-out/check-in workflow; the checked-in F2 source does not name a BG identifier. |
| F3 — Item status and location tracking | R07–R09 | BG1: staff need to know an item's location and who is responsible for it. |
| F4 — Overdue handling | R10–R12 | Case statement 7; BG3 (reduce overdue and lost equipment). |
| F5 — Safety briefing verification | R13–R15 | BG4; R14 is an F5 safety requirement enforced by F2 checkout. |
