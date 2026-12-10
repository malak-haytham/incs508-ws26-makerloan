# MakerLoan — Prototype

The Milestone 2 prototype demonstrates availability and reservations, the loan desk, tracking, safety briefings, and equipment catalog management. Requirements and acceptance criteria are in [the SRS](../SRS.md).

- `backend/` — NestJS + Mongoose API with Swagger documentation
- `frontend/` — React + Vite web app

## Prerequisites
- Node.js 20 or newer
- A MongoDB database (MongoDB Atlas or local) and its connection string. Ask the team lead for the shared one.

## How to run

**1. Database and backend** (see [`backend/README.md`](backend/README.md) for details)
```bash
cd backend
cp .env.example .env     # Windows cmd: copy .env.example .env
# paste MONGO_URI into .env and set the two JWT secrets
npm ci                   # installs exactly the versions in package-lock.json
npm run seed             # synthetic users, catalog, loans, audit events and notifications; local demo database only
npm run start:dev        # API: http://localhost:3000/api  Swagger: http://localhost:3000/api/docs
```

The seed is additive and repeatable: it does not clear collections. It creates fictional demo users, varied equipment (including in-house, safety-required, and retired items), safety briefings, current/future reservations, active/returned loan examples, matching audit history, and an example safety-block notification. Do not run it against the shared database.

**2. Frontend** (in a second terminal; see [`frontend/README.md`](frontend/README.md))
```bash
cd frontend
npm ci
npm run dev              # http://localhost:5173
```

Run order: MongoDB → backend → frontend.

Use `npm ci` rather than `npm install`: `npm install` can rewrite `package-lock.json` with your npm version's metadata, and that change should not be committed.

## Demo accounts (password `Password123`)

| Account | Role | Notes |
|---|---|---|
| `student@giu-uni.de` | Student | Seeded as not safety-certified; in the shared database a briefing has since been recorded, so it is now certified |
| `certified@giu-uni.de` | Student | Safety-certified |
| `staff@giu-uni.de` | Staff | Not safety-certified (use for the safety-block demo) |
| `lecturer@giu-uni.de` | Lecturer | Safety-certified |
| `desk@giu-uni.de` | Desk assistant | Hands out and takes back equipment |
| `manager@giu-uni.de` | Manager | Mr. Richter's role |
| `safety@giu-uni.de` | Safety officer | Ms. Okafor's role |

Backend only: log in via **Auth → POST /api/auth/login** in Swagger; the session cookie is then sent with every request.

## Seeded test cases

- **Availability and reservations.** The Demo Camera Kit is reserved today for Sara Student. The Digital Caliper has a reservation for tomorrow under the same account. The Portable Tripod has a cancelled reservation, and Cem Certified has a fulfilled reservation linked to a returned electronics-kit loan. The Demo Laptop shows as checked out.
- **Loan desk and tracking.** Check out the Demo Camera Kit to a different borrower to verify the reservation conflict, then to Sara to fulfill it. Verify the holder and location in Item tracking. Return it with condition Damaged and a note and confirm it leaves the active loans list. The Jigsaw is an in-house-only checkout rejection case.
- **Safety.** Try issuing the Cordless Drill to Stefan Staff before and after recording a briefing as the safety officer. Cem Certified and Lea Hoffmann have existing briefings. Borrower accounts cannot access the safety records.
- **Catalog.** The retired camera still shows on the staff catalog page, but it is hidden from borrowers in availability, from the default tracking list, and from checkout. In Item tracking, use **Include retired equipment** to inspect its status and location. Sign in as a desk assistant or manager to add, edit and retire a test item. Verify each change with the catalog's five-second availability check. Borrower and safety officer accounts are denied catalog writes.

The login page's **Demo accounts** selector can fill any seeded account. Use a fresh database name when repeating tests that change fixture state, such as fulfilling a reservation or certifying a borrower.

## Features

| Feature | Backend folder | Frontend folder | Owner | Requirements |
|---|---|---|---|---|
| F1 Availability search and reservations | `backend/src/features/f1-availability-reservations` | `frontend/src/features/f1-availability-reservations` | Malak Haytham | R01–R03 |
| F2 Check-out and check-in at the desk | `backend/src/features/f2-checkout-checkin` | `frontend/src/features/f2-checkout-checkin` | Renad Hesham | R04–R06 |
| F3 Item status and location tracking | `backend/src/features/f3-status-tracking` | `frontend/src/features/f3-status-tracking` | Arwa Ismail | R07–R09 |
| F4 Overdue handling (deleted in Milestone 2; code removed) | none | none | Mohamed Amro | R10–R12 (deleted) |
| F5 Safety briefing verification | `backend/src/features/f5-safety` | `frontend/src/features/f5-safety` | Marwan Abdelaal | R13–R15 |
| F6 Equipment catalog | `backend/src/features/f6-equipment-catalog` | `frontend/src/features/f6-equipment-catalog` | Team | R16–R20 |

## Demo walkthrough (full loan lifecycle)

About 10 minutes. Start the backend and frontend, open http://localhost:5173 and keep Swagger (http://localhost:3000/api/docs) in a second tab. The sidebar shows each role only the pages it can use.

**Before you start:** pick a take-home item that shows **Available** in step 1 (for example *Arduino Starter Kit*). Use a freshly seeded local demo database for predictable starting states.

| # | Who logs in | Page | Do this | What you should see | Req. |
|---|---|---|---|---|---|
| 1 | `student@giu-uni.de` | Availability & reservations | Search by name (e.g. "kit"), then by category | Each result has Available, Reserved or Checked Out; the timing line shows the search time against 2 s | R01, R03 |
| 2 | `student@giu-uni.de` | Availability & reservations | Reserve the chosen item for **tomorrow**; try today's date; open "My reservations" | Tomorrow is accepted; today is refused (400); the reservation is listed and can be cancelled | R02 |
| 3 | `desk@giu-uni.de` | Check-out & check-in | Check out a safety item (*Cordless Drill*) to **Stefan Staff** (`staff@`) | Refused: "Borrower has no valid safety briefing for this item" (403) | R14 |
| 4 | `safety@giu-uni.de` | Safety briefings | Look up Stefan Staff's status and the briefing history; (optional) use "Log a completed briefing" for him | Status *not certified*; a recorded briefing stores borrower, staff member and time, and certifies him | R13, R15 |
| 5 | `desk@giu-uni.de` | Check-out & check-in | Check out the chosen item to Sara Student (`student@`). | Loan created; it appears under "Items currently out" with borrower and due date. In-house items (e.g. *Jigsaw*) are refused | R04, R06 |
| 6 | `desk@giu-uni.de` | Item tracking | Select the item | Status **ON_LOAN**, location "With borrower", current holder = Sara Student | R07, R08 |
| 7 | `desk@giu-uni.de` | Check-out & check-in | Check the item in, condition *Good* | Loan returned; it leaves "Items currently out" | R05 |
| 8 | `desk@giu-uni.de` | Item tracking | Select the item again; optionally change its location (e.g. "Shelf A") | Status **AVAILABLE**, location "Makerspace shelf"; an update stores who changed it | R07, R09 |
| 9 | `student@giu-uni.de` | Availability & reservations | Search again; cancel the reservation from step 2 | The item is Available again; the reservation is cancelled | R01, R02 |

**Access checks (any time):** as `student@`, the Desk, Tracking, Safety and Equipment catalog pages are hidden, and calling their endpoints in Swagger returns 403; logged out, they return 401.

**Clean-up:** check in every loan you created and cancel test reservations, if you want to keep using the same local demo database.

## Traceability: requirements ↔ prototype

Types follow the SRS (`../SRS.md`): FR = functional, NFR = non-functional, C = constraint. Endpoints are listed in Swagger at http://localhost:3000/api/docs.

| Requirement | Feature | Type (FR/NFR/C) | Backend endpoint (Swagger) | Frontend screen |
|---|---|---|---|---|
| R01 | F1 | FR | `GET /api/availability` | Availability & reservations: search form and results table |
| R02 | F1 | FR | `POST /api/reservations`, `GET /api/reservations/mine`, `PATCH /api/reservations/:id/cancel` | Availability & reservations: Reserve button, date picker, My reservations |
| R03 | F1 | NFR | `GET /api/availability` (`tookMs` in the response) | Availability & reservations: timing line under the search form |
| R04 | F2 | FR | `POST /api/loans/checkout` (form data: `GET /api/loans/borrowers`, `GET /api/loans/available-equipment`) | Check-out & check-in: "Check out an item" form |
| R05 | F2 | FR | `POST /api/loans/:id/checkin` | Check-out & check-in: Check in panel (condition and note) |
| R06 | F2 | FR | `GET /api/loans/active` | Check-out & check-in: "Items currently out" table |
| R07 | F3 | FR | `GET /api/tracking/all`, `GET /api/tracking/:id` | Item tracking |
| R08 | F3 | NFR | `POST /api/loans/checkout` and `POST /api/loans/:id/checkin` (they update the item's status and location); result visible in `GET /api/tracking/:id` | Check-out & check-in page; Item tracking shows the updated status and location |
| R09 | F3 | FR | `PATCH /api/tracking/:id` | Item tracking: update form |
| R10 (deleted) | F4 | FR | Removed in Milestone 2 together with F4 | None |
| R11 (deleted) | F4 | NFR | Removed in Milestone 2 together with F4 | None |
| R12 (deleted) | F4 | C | Removed in Milestone 2 together with F4 | None |
| R13 | F5 | FR | `POST /api/safety/briefings` | Safety briefings: record briefing form and history |
| R14 | F5 | FR | `POST /api/loans/checkout` (safety gate), `GET /api/safety/status/:borrowerId` | Check-out & check-in; Safety briefings |
| R15 | F5 | NFR | `GET /api/safety/borrowers`, `GET /api/safety/briefings`, `GET /api/safety/status/:borrowerId`, `POST /api/safety/briefings` (role guards) | Safety briefings |
| R16 | F6 | FR | `POST /api/catalog` | Equipment catalog: Add equipment |
| R17 | F6 | FR | `PATCH /api/catalog/:id` | Equipment catalog: Edit equipment form |
| R18 | F6 | FR | `PATCH /api/catalog/:id/retire` | Equipment catalog: Retire |
| R19 | F6 | NFR | `POST /api/catalog`, `PATCH /api/catalog/:id`, `PATCH /api/catalog/:id/retire` (role guards: desk assistant and manager only; other roles get 403 and the catalog is unchanged) | Equipment catalog: page and sidebar link shown only to desk assistants and managers; other roles see "Access restricted" |
| R20 | F6 | NFR | `GET /api/availability` (catalog changes appear in search results within 5 seconds) | Equipment catalog: Add, Edit and Retire actions; Availability & reservations: timing line under the search form |

## Browser acceptance results

The December 9, 2026 pass ran in Chromium against a fresh local MongoDB seed. Browser actions exercised the workflows below. API assertions checked authorization responses and persisted fields that the screens do not display.

- **Accounts and permissions.** All seven demo accounts signed in with the expected role. The suite checked 28 protected role and page combinations, navigation visibility, direct URL access, invalid credentials, and sign-out.
- **R01–R03.** Verified partial case-insensitive name search, exact category search, use and availability filters, future-date validation, reservation history, cancellation, and same-slot conflicts. Two simultaneous submissions produced one HTTP 201 and one HTTP 409. The seven-item catalogue benchmark returned and displayed 30 of 30 searches within two seconds, with a maximum observed time of 63 ms. The larger seeded catalogue also passed 30 of 30 searches.
- **R04–R09.** Verified checkout, the active loans list, reservation fulfillment, all three return conditions, and duplicate-return rejection. Tracking showed status and location after both loan actions within five seconds. The checkout, return, and manual tracking changes recorded the responsible staff member and timestamp.
- **R13–R15.** Verified that recording a briefing saves the borrower, recorder, and time and enables a previously blocked checkout. Borrower accounts received HTTP 403 for reading or recording briefing data.
- **R16–R20.** Verified add, edit, retire, cancelled retirement, catalog write guards, and the five-second availability verification after each catalog change. Retired items were excluded from availability and rejected for reservation and checkout. Desk staff could inspect retired status and location using the tracking filter.
- **Responsive UI.** Checked all six workspace routes at 393 px, the mobile navigation drawer, and theme persistence. The suite observed zero uncaught page errors.

These results are for a local prototype and its demo fixtures. R10–R12 were deleted in the Milestone 2 SRS.

## Notes
- Never commit `.env` files; they contain database credentials.
- Work on your own branch and open a pull request into `Itr2`.
- AI-assisted work is logged in `../../AI-USE.md`.