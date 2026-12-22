# Pitchora

**Find your turf. Book your hour. Play your game.**

Pitchora is a Smart Turf Booking platform that replaces manual phone/DM turf scheduling with real-time hourly slot discovery, owner approval, and verified online payments. It prevents double bookings at the database level so players and turf owners can rely on every confirmed slot.

## Live Link & Demo Accounts

- **Live deployment:** Coming after deployment
- **Demo accounts:** Coming after deployment

## User Roles

| Role         | Capabilities                                                                 |
| ------------ | ---------------------------------------------------------------------------- |
| `PLAYER`     | Browse turfs, check hourly slot availability, request bookings, pay, review |
| `TURF_OWNER` | Manage turf listings, approve or reject booking requests, track revenue      |
| `ADMIN`      | Oversee platform users, turfs, bookings, and moderation (never self-registered) |

## Planned Features

- **Step 1 (Current):** Project foundation (Next.js client + Express API + health check)
- **Step 2+:** PostgreSQL & Prisma schema + seed data
- Authentication (httpOnly cookie JWT + Google OAuth)
- Turf CRUD, image uploads (Cloudinary), and public browse/detail pages
- Hourly slot booking workflow with double-booking prevention
- SSLCommerz sandbox payment verification
- Role-based dashboards (Player, Turf Owner, Admin) with Recharts analytics
- Reviews, wishlist, and notifications

## Tech Stack

- **Frontend (`pitchora-client`):** Next.js (App Router), TypeScript, Tailwind CSS v4, shadcn/ui, TanStack Query, Recharts (upcoming)
- **Backend (`pitchora-server`):** Node.js, Express 5, TypeScript, Zod, PostgreSQL + Prisma (upcoming)
- **Media & Payments (upcoming):** Cloudinary, SSLCommerz Sandbox

## Local Setup

1. Install dependencies and start the backend (`pitchora-server`):

   ```bash
   cd pitchora-server
   cp .env.example .env
   npm install
   npm run dev
   ```

2. Install dependencies and start the frontend (`pitchora-client`):

   ```bash
   cd pitchora-client
   cp .env.example .env.local
   npm install
   npm run dev
   ```

3. Open `http://localhost:3000` in your browser. The Foundation Check card will call `/api/v1/health` through the Next.js proxy and display `Connected`.

## Environment Variables (`pitchora-client`)

| Variable              | Scope       | Default                 | Description                                                |
| --------------------- | ----------- | ----------------------- | ---------------------------------------------------------- |
| `BACKEND_URL`         | Server-only | `http://localhost:5000` | Target backend origin used by Next.js `/api/v1/*` rewrites |
| `NEXT_PUBLIC_APP_URL` | Public      | `http://localhost:3000` | Public URL of the frontend application                     |

## Design Decision: Token Storage & API Proxy

Authentication tokens (JWT) will be stored in **`httpOnly` cookies** rather than `localStorage`, preventing client-side JavaScript and XSS attacks from reading the token. All browser requests go to `/api/v1/*` on the frontend origin and are proxied server-side to `BACKEND_URL` via Next.js `rewrites()`, keeping auth cookies **first-party** so private routes and reloads continue to work reliably across environments.
