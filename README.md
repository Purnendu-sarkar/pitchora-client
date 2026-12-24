# Pitchora

**Find your turf. Book your hour. Play your game.**

Pitchora is a full-stack Smart Turf Booking platform for Dhaka sports venues. It replaces phone calls and manual DM scheduling with real-time hourly slot availability, owner approval holds, SSLCommerz checkout verification, PDF invoices, role analytics dashboards, and verified player reviews.

---

## Live Links

- **Live Web App (Vercel):** https://pitchora-client.vercel.app
- **Backend API (Render):** https://pitchora-server.onrender.com
- **API Health Check:** https://pitchora-server.onrender.com/api/v1/health

*(Render free tier spins down after inactivity; the first request after sleep may take ~30–50 seconds while the server wakes.)*

---

## Problem Statement

Booking sports turfs in Dhaka typically relies on phone calls, spreadsheets, and WhatsApp threads—leading to unverified slot availability, accidental double bookings, chasing advance payments, and no centralized audit trail for venue owners or administrators.

Pitchora solves this with a role-separated platform that provides:
- Instant hourly slot discovery in **Asia/Dhaka** time (`AVAILABLE`, `BOOKED`, `PAST`).
- Database-backed slot locking (`slotKey`) so two players can never book the same hour simultaneously.
- An owner approval window followed by server-verified online payment before confirmation.

---

## User Roles

| Role         | Capabilities |
| ------------ | ------------ |
| `PLAYER`     | Browse and filter approved turfs, save wishlist favorites, check slot availability, request bookings, pay via SSLCommerz, download PDF invoices, rate & review completed bookings |
| `TURF_OWNER` | List new turfs and manage venue images (Cloudinary), approve or reject incoming booking requests, mark completed matches, view payouts and 7-day revenue analytics |
| `ADMIN`      | Moderate pending/rejected/suspended turfs, manage user roles and account status (with self-block/last-admin guards), search/cancel bookings, audit all platform payments |

---

## Key Features

### Authentication & Access Control
- Email/password registration and login (`bcryptjs` cost 10) plus Google OAuth 2.0 sign-in.
- Server-issued JWTs in `httpOnly` cookies (`pitchora_token`, 7-day TTL) verified fresh against PostgreSQL on every request so blocks and role updates apply immediately.
- Next.js edge proxy redirects unauthenticated dashboard visits to `/login?next=...` and restores the user's intended page cleanly.

### Turf Discovery & Management
- Server-side search, area/sport/price filtering, sorting (`newest`, `price_asc`, `price_desc`, `name_asc`), and pagination on `APPROVED` turfs.
- Owner CRUD (`POST` / `PATCH` / `DELETE`) with automatic slug generation and re-approval when an already approved turf is edited.
- Cloudinary multi-image upload manager (up to 8 images/turf, 5 MB limit) and clean SVG fallback placeholders.

### Hourly Booking & Concurrency Protection
- Hourly slot grid (`openingHour` to `closingHour`) aligned to `Asia/Dhaka` (`UTC+06:00`).
- Lifecycle transitions enforced server-side: `PENDING_APPROVAL` → `APPROVED` (30-min hold) → `CONFIRMED` (`PAID`) → `COMPLETED`, alongside `REJECTED`, `CANCELLED`, and lazy `EXPIRED` cleanup.
- Unique PostgreSQL index on active `slotKey` (`<turfId>:<YYYY-MM-DD>:<startHour>`) guarantees zero double bookings under concurrent requests (`409 Conflict`).

### Online Payment, PDF Invoice & Emails
- SSLCommerz hosted checkout (sandbox) where price always comes from the server's `totalPrice` snapshot.
- Server-side verification via SSLCommerz Validation API (`val_id`, `tran_id`, amount, `BDT`) shared idempotently between the browser callback and IPN handler.
- On-demand PDF invoice download (`pdfkit`) for `PAID` bookings (`GET /api/v1/bookings/:id/invoice`).
- Branded transactional emails via Brevo HTTPS API primary (`BREVO_API_KEY`, needed because Render blocks outbound SMTP), Nodemailer SMTP fallback for local development, and safe log-and-skip when neither is configured—sending welcome emails on registration, confirmation emails on any admin role change (`PLAYER` / `TURF_OWNER` / `ADMIN`), and booking payment confirmations.

### Dashboards, Charts & Admin Tables
- Dedicated overview dashboards for `PLAYER`, `TURF_OWNER`, and `ADMIN` backed by parallel PostgreSQL aggregates and zero-filled 7-day Dhaka Recharts charts.
- Shared sortable `DataTable` component across Admin Users, Admin Bookings, and Payment History pages with server pagination and horizontal container scrolling on mobile.

### Reviews, Wishlist & Notifications
- Verified reviews gated by a `COMPLETED` booking on that turf (1 review per player per turf, editable/deletable by the author) with live rating summaries and 5→1 distribution bars.
- Player-only optimistic wishlist hearts across cards and detail views plus a dedicated `/dashboard/player/wishlist` page.
- Dashboard header notification bell (30-second TanStack Query polling + mutation invalidations) plus full `/dashboard/notifications` inbox with unread filtering and mark-all-read.

---

## Tech Stack

| Layer     | Technology |
| --------- | ---------- |
| Frontend  | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui + Base UI |
| Data/UI   | TanStack Query v5, React Hook Form + Zod v4, Recharts, Lucide React, Sonner |
| Backend   | Node.js 20+, Express 5, TypeScript, Zod, JWT (`httpOnly` cookie), Helmet, CORS, Rate Limit |
| Database  | PostgreSQL (Neon), Prisma 7 (`@prisma/adapter-pg` + `pg`) |
| Services  | SSLCommerz Sandbox Gateway, Cloudinary, Google OAuth 2.0, PDFKit, Brevo API / Nodemailer |
| Hosting   | Vercel (`pitchora-client`), Render (`pitchora-server`), Neon PostgreSQL |

---

## Demo Accounts

All three hero demo roles are pre-seeded for testing (no self-registration is permitted for `ADMIN`):

| Role         | Email                              | Password        |
| ------------ | ---------------------------------- | --------------- |
| `ADMIN`      | `dsr102.purnendu@gmail.com`        | `HeroAdmin@123` |
| `TURF_OWNER` | `hellopurnendusarkar590@gmail.com` | `HeroOwner@123` |
| `PLAYER`     | `saikat21112@gmail.com`            | `HeroPlayer@123`|

*(Additional realistic Bangladeshi player and owner accounts are also seeded across Dhaka venues—e.g., `player@pitchora.com` / `Player@123`, `owner@pitchora.com` / `Owner@123`, and `admin@pitchora.com` / `Admin@123`.)*

---

## Booking & Payment Flow

1. **Browse & Inspect:** Player searches `/turfs`, opens `/turfs/[slug]`, and inspects live slot availability for a date.
2. **Request Slot:** Logged-in player submits a 1-hour slot (`PENDING_APPROVAL`). Database `slotKey` immediately reserves the slot for up to 6 hours and notifies the turf owner.
3. **Owner Approval:** Turf owner approves (`APPROVED`) with a 30-minute `holdExpiresAt` payment window, or rejects (`REJECTED`), freeing the slot.
4. **SSLCommerz Checkout:** Player clicks **Pay now** (`POST /api/v1/payments/initiate`) and completes payment on SSLCommerz's hosted checkout page.
5. **Server Validation & Confirmation:** Browser return or IPN invokes the shared validator calling SSLCommerz's validation API. Only on `VALID`/`VALIDATED` + matching `tran_id` + `totalPrice` + `BDT` does the database atomically mark Payment `SUCCESS` and Booking `CONFIRMED` + `PAID`.

---

## Key Design Decisions

1. **Approval Before Payment:** Players submit slot requests without paying upfront; payment opens only after the owner approves (`30-min` hold). This avoids building a complex automated refund workflow for rejected slots while protecting venues from unpaid squatters.
2. **`httpOnly` Cookie + Next.js Rewrite Proxy:** Storing JWTs in `httpOnly` cookies prevents XSS token theft (`localStorage` is never touched). All client API requests target `/api/v1/*` on the frontend origin and rewrite server-side to `BACKEND_URL`, keeping auth cookies **first-party** across Vercel + Render so hard reloads on private `/dashboard/*` routes keep working.
3. **Database-Level `slotKey` Lock:** Active bookings (`PENDING_APPROVAL`, `APPROVED`, `CONFIRMED`) hold a `@unique` string `"<turfId>:<YYYY-MM-DD>:<startHour>"` cleared to `NULL` when cancelled, rejected, or expired. PostgreSQL treats `NULL`s as distinct, making simultaneous double-booking impossible at the database layer while allowing cancelled slots to be rebooked cleanly.

---

## Token Storage & Auth Architecture

- **Cookie:** `pitchora_token` (`httpOnly: true`, `sameSite: "lax"`, `secure: true` in production, 7-day TTL).
- **Payload & Verification:** The JWT contains only `sub` (`user.id`). On every protected API request, `authenticate` verifies the signature and fetches fresh `role` and `status` from PostgreSQL so blocked users and role changes take effect immediately.
- **Same-Origin Proxy:** `next.config.ts` rewrites `/api/v1/:path*` → `${BACKEND_URL}/api/v1/:path*`.

---

## Local Setup

### Prerequisites
- Node.js `>=20`
- PostgreSQL database (Neon recommended)

### 1. Start the Backend (`pitchora-server`)

```bash
cd pitchora-server
cp .env.example .env
# Fill in DATABASE_URL, DIRECT_URL, JWT_SECRET (min 32 chars), and optional Google/Cloudinary/SSLCommerz/SMTP keys
npm install
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

### 2. Start the Frontend (`pitchora-client`)

```bash
cd pitchora-client
cp .env.example .env.local
# Default BACKEND_URL=http://localhost:5000 and NEXT_PUBLIC_APP_URL=http://localhost:3000
npm install
npm run dev
```

Open **http://localhost:3000**.

### Client Environment Variables (`pitchora-client`)

| Variable              | Scope       | Default                 | Description |
| --------------------- | ----------- | ----------------------- | ----------- |
| `BACKEND_URL`         | Server-only | `http://localhost:5000` | Target backend origin for `/api/v1/*` rewrites |
| `NEXT_PUBLIC_APP_URL` | Public      | `http://localhost:3000` | Public frontend URL used for canonical metadata |

---

## Project Structure

```text
pitchora-client/
├── next.config.ts                  # Next.js /api/v1/* rewrite proxy + Cloudinary remotePatterns
└── src/
    ├── proxy.ts                    # Edge route guard redirecting unauthenticated /dashboard/* requests
    ├── app/
    │   ├── page.tsx                # Public landing page with hero search & featured turfs
    │   ├── (auth)/                 # Login & register routes
    │   ├── turfs/                  # Public catalog & turf detail/booking/reviews pages
    │   ├── payment/                # SSLCommerz /payment/success & /payment/failed verification pages
    │   └── dashboard/
    │       ├── notifications/      # Shared paginated notifications inbox (all roles)
    │       ├── player/             # Overview, bookings, payments, wishlist, notifications
    │       ├── owner/              # Overview, turf CRUD & image manager, booking queue, payments
    │       └── admin/              # Overview, users, turf moderation, bookings, payments
    ├── components/
    │   ├── shared/                 # Generic DataTable, StatusBadge, PaginationControls, dialogs, shells
    │   ├── dashboard/              # StatCard, ChartCard (Recharts), StatusBreakdown, role overviews
    │   ├── turf/                   # TurfCard, TurfDetailView, TurfBookingPanel, TurfForm, image manager
    │   ├── booking/                # BookingCard & slot states
    │   ├── payment/                # PaymentTable & PaymentResultView
    │   ├── review/                 # TurfReviewsSection (summary, distribution, star picker, CRUD)
    │   ├── wishlist/               # Optimistic WishlistHeartButton
    │   └── notification/           # Header NotificationBell & NotificationsView
    ├── hooks/                      # TanStack Query hooks per domain + optimistic updates
    ├── lib/                        # Fetch apiClient, domain API wrappers, query-keys, Dhaka formatters
    └── types/                      # Shared TypeScript interfaces matching backend serializers
```

---

## Known Limitations

- **Render Free-Tier Cold Start:** The hosted Express server sleeps after inactivity; initial requests after idle periods may take ~30–50 seconds.
- **SSLCommerz Sandbox Mode:** Online payments run in sandbox test mode (`sandbox.sslcommerz.com`); real bKash/card charges are not processed.
- **Notification Refresh via Polling:** Notifications update via 30-second TanStack Query polling and mutation invalidations rather than persistent WebSockets.
- **Turf Images:** Seeded turfs render clean SVG placeholders by default; real images can be uploaded anytime from the Turf Owner dashboard when Cloudinary credentials are active.
- **Transactional Emails:** Uses Brevo HTTPS API (`BREVO_API_KEY`) as primary transport (since Render blocks outbound SMTP) with Nodemailer SMTP fallback for local dev, and safely logs/skips when neither is configured.
