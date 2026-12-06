# MakerLoan — Prototype

A working prototype of MakerLoan for Milestone 1. It demonstrates the five selected features (F1–F5) and the requirements R01–R15 from the SRS (`../SRS.md`).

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

The seed is additive and repeatable: it does not clear collections. It creates fictional demo users, varied equipment (including in-house, safety-required, and retired items), safety briefings, current/future reservations, active/returned loan examples, matching audit history, and example safety/overdue notifications. Do not run it against the shared database.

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

## Features

| Feature | Backend folder | Frontend folder | Owner | Requirements |
|---|---|---|---|---|
| F1 Availability search and reservations | `backend/src/features/f1-availability-reservations` | `frontend/src/features/f1-availability-reservations` | Malak Haytham | R01–R03 |
| F2 Check-out and check-in at the desk | `backend/src/features/f2-checkout-checkin` | `frontend/src/features/f2-checkout-checkin` | Renad Hesham | R04–R06 |
| F3 Item status and location tracking | `backend/src/features/f3-status-tracking` | `frontend/src/features/f3-status-tracking` | Arwa Ismail | R07–R09 |
| F4 Overdue handling | `backend/src/features/f4-overdue` | `frontend/src/features/f4-overdue` | Mohamed Amro | R10–R12 |
| F5 Safety briefing verification | `backend/src/features/f5-safety` | `frontend/src/features/f5-safety` | Marwan Abdelaal | R13–R15 |

## Demo walkthrough (full loan lifecycle)

About 10 minutes. Start the backend and frontend, open http://localhost:5173 and keep Swagger (http://localhost:3000/api/docs) in a second tab. The sidebar shows each role only the pages it can use.

**Before you start:** pick a take-home item that shows **Available** in step 1 (for example *Arduino Starter Kit*). The demo database is shared, so items another member is testing may show as Checked Out.

| # | Who logs in | Page | Do this | What you should see | Req. |
|---|---|---|---|---|---|
| 1 | `student@giu-uni.de` | Availability & reservations | Search by name (e.g. "kit"), then by category | Each result has Available, Reserved or Checked Out; the timing line shows the search time against 2 s | R01, R03 |
| 2 | `student@giu-uni.de` | Availability & reservations | Reserve the chosen item for **tomorrow**; try today's date; open "My reservations" | Tomorrow is accepted; today is refused (400); the reservation is listed and can be cancelled | R02 |
| 3 | `desk@giu-uni.de` | Check-out & check-in | Check out a safety item (*Cordless Drill*) to **Stefan Staff** (`staff@`) | Refused: "Borrower has no valid safety briefing for this item" (403) | R14 |
| 4 | `safety@giu-uni.de` | Safety briefings | Look up Stefan Staff's status and the briefing history; (optional) use "Log a completed briefing" for him | Status *not certified*; a recorded briefing stores borrower, staff member and time, and certifies him | R13, R15 |
| 5 | `desk@giu-uni.de` | Check-out & check-in | Check out the chosen item to Sara Student (`student@`). For the overdue step use Swagger **POST /api/loans/checkout** with a `dueDate` about one minute ahead (the page only offers whole days) | Loan created; it appears under "Items currently out" with borrower and due date. In-house items (e.g. *Jigsaw*) are refused | R04, R06 |
| 6 | `desk@giu-uni.de` | Item tracking | Select the item | Status **ON_LOAN**, location "With borrower", current holder = Sara Student | R07, R08 |
| 7 | `desk@giu-uni.de` | Overdue loans | Wait until the due time has passed (the job runs every minute) or press **Run overdue check now** | The loan is listed as **OVERDUE** with the flag time, **EMAIL** to `student@giu-uni.de`, the reminder time and the delay (≤ 15 min). The "R11 this month" card shows the percentage. The Desk page shows an **OVERDUE** badge on the same loan | R10, R11, R12 |
| 8 | `desk@giu-uni.de` | Check-out & check-in | Check the item in, condition *Good* | Loan returned; it leaves "Items currently out" and the Overdue page | R05 |
| 9 | `desk@giu-uni.de` | Item tracking | Select the item again; optionally change its location (e.g. "Shelf A") | Status **AVAILABLE**, location "Makerspace shelf"; an update stores who changed it | R07, R09 |
| 10 | `student@giu-uni.de` | Availability & reservations | Search again; cancel the reservation from step 2 | The item is Available again; the reservation is cancelled | R01, R02 |

**Access checks (any time):** as `student@`, the Desk, Tracking, Overdue and Safety pages are hidden, and calling their endpoints in Swagger returns 403; logged out, they return 401.

**Clean-up:** check in every loan you created and cancel test reservations, so the shared database stays usable for the next person.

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
| R10 | F4 | FR | Every-minute job and `POST /api/overdue/run` (flag); `GET /api/overdue`; status OVERDUE in `GET /api/loans/active` | Overdue loans page; OVERDUE badge in the desk table |
| R11 | F4 | NFR | Same job sends the first reminder; `GET /api/overdue/timeliness` | Overdue loans page: "Reminder sent", "Delay" and "R11 this month" |
| R12 | F4 | C | Email is the only reminder channel, sent to the borrower's university address (simulated); `GET /api/overdue` | Overdue loans page: "Reminder sent to" column |
| R13 | F5 | FR | `POST /api/safety/briefings` | Safety briefings: record briefing form and history |
| R14 | F5 | FR | `POST /api/loans/checkout` (safety gate), `GET /api/safety/status/:borrowerId` | Check-out & check-in; Safety briefings |
| R15 | F5 | NFR | `GET /api/safety/borrowers`, `GET /api/safety/briefings`, `GET /api/safety/status/:borrowerId`, `POST /api/safety/briefings` (role guards) | Safety briefings |

## Notes
- Never commit `.env` files; they contain database credentials.
- Work on your own branch and open a pull request into `Itr1`.
- AI-assisted work is logged in `../../AI-USE.md`.