# SkillSwap — Peer-to-Peer Skill Exchange & Time-Credit Platform

> **Teach What You Know. Learn What You Love.**  
> **Student Roll No:** `2601040061`

SkillSwap is a responsive peer-to-peer learning platform where students teach skills to one another, earn time credits instead of paying money, and spend those credits to book 1-on-1 sessions—with every credit tracked in an auditable ledger.

---

## Key Features

### 1. Zero-Login Landing Page & Demo Member Switcher
- Opens directly without registration or login.
- Displays the student Roll Number (`2601040061`) prominently on the landing page and in the top-right header next to the Credit Wallet across every page.
- Includes **5 pre-made demo members** (`Alex Rivera`, `Priya Nair`, `Kabir Verma`, `Meera Iyer`, `Rohan Das`), each starting with **10 time credits**, so both learner and mentor flows can be tested seamlessly.

### 2. Overview Dashboard
- Personalized greeting, live summary cards (**Available Credits**, **Upcoming Sessions**, **Skills Teaching**, **Skills Learned**), category-based recommendations, upcoming schedule preview, recent transactions, and popular skills.

### 3. Home (Skill Marketplace)
- **14 seeded skill offers** across **8 categories** (`Programming`, `Web Development`, `Design`, `Languages`, `Business`, `Photography`, `Music`, `Academics`) and 3 levels (`Beginner`, `Intermediate`, `Advanced`), with 30- or 60-minute durations and 1–5 credit costs.
- Live **search** by skill title or mentor name, **Category** and **Level** filters, and **sorting** by credit cost or average rating.
- Offers with zero open future slots display **Fully Booked** and cannot be booked; self-booking is blocked.

### 4. Session Booking & Strict Validation
- Each slot accepts a single learner and deducts credits immediately upon booking while generating a unique booking ID (`BK-XXXX`) and ledger entry.
- Enforces all **5 booking validation blocks** with clear error messages:
  1. Insufficient credits in wallet
  2. Slot already taken or in the past
  3. Maximum of **3 active bookings** per learner at any time
  4. Overlapping session time with an existing active booking
  5. Attempting to book your own offer

### 5. Credit Wallet & Auditable Ledger
- Displays current balance, total earned, total spent, and every `Booking`, `Refund`, and `Earning` transaction with date, amount, and booking reference.
- Guarantees strict ledger reconciliation: **Wallet Balance = Starting Credits (10) + Sum of Ledger Entries**.
- Supports **CSV ledger export** with formula-injection neutralization.

### 6. My Sessions
- Tracks sessions across **All**, **Booked**, **Completed**, and **Cancelled** views.
- Enforces the **2-hour cancellation refund rule** while status is `Booked`:
  - **2 hours or more before start:** 100% credit refund
  - **Less than 2 hours before start:** 50% refund rounded down (`Math.floor(credits * 0.5)`)
  - Frees the booked slot and records the refund in the ledger.
- Allows a learner to submit **one 1–5 star rating** after a session is `Completed`, updating the offer's average rating.

### 7. Mentor Desk
- Mentors can **create new skill offers** with validated title, description, category, level, duration (`30` or `60` min), credit cost (`1–5`), and at least one future time slot.
- Lists incoming bookings sorted by start time.
- Mentors can mark a `Booked` session as **Completed** only after its start time has passed (and never if `Cancelled`), transferring credits to the mentor's wallet on completion.

### 8. Settings, Persistence & Accessibility
- Persists all members, offers, slots, bookings, ratings, roll number, and ledger entries in browser `localStorage` with schema and ledger-integrity verification on load.
- Includes **Dark Mode**, editable **Roll Number**, and a **Reset Demo Data** control.
- Built with keyboard navigation, modal focus trapping, ARIA landmarks/tabs, and WCAG AA contrast.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite
- **Styling & Icons:** Tailwind CSS v4, Lucide React
- **Testing:** Node.js native test runner via `tsx` (`tests/*.test.ts`)

---

## Project Structure

```text
├── index.html
├── package.json
├── public/
├── src/
│   ├── components/       # UI views, navigation, modals, and reusable controls
│   ├── constants/        # Categories, levels, credit bounds, and defaults
│   ├── data/             # Initial demo members, 14 offers, and seed state
│   ├── engine/           # Pure domain rules for booking, cancellation, completion, rating
│   ├── hooks/            # State store, live clock, and toast notifications
│   ├── types/            # TypeScript interfaces and domain types
│   ├── utils/            # Storage validation, sanitization, CSV export, formatters
│   ├── App.tsx
│   └── main.tsx
└── tests/
    ├── skillSwapEngine.test.ts
    └── storageAndSecurity.test.ts
```

---

## Getting Started

### Prerequisites
- Node.js 20+ (or compatible runtime) and `npm`

### Installation & Development
```bash
npm install
npm run dev
```
The app runs on `http://localhost:3000`.

### Scripts
- `npm run dev` — Start the Vite development server on port `3000`
- `npm run build` — Build the production bundle into `dist/`
- `npm run preview` — Preview the production build locally
- `npm run lint` — Run TypeScript type checking (`tsc --noEmit`)
- `npm test` — Run the unit test suite (`tsx --test tests/*.test.ts`)
