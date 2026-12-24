# StayEase — Full-Stack Hotel Booking Platform

StayEase is a full-stack hotel reservation and property management web application built as an npm workspaces monorepo with React, TypeScript, Vite, Express, Prisma, and PostgreSQL. It supports customer hotel discovery, room booking with server-side pricing and transactional availability checks, mock/Razorpay-test payments, verified stay reviews, an owner management portal, and an admin moderation console.

---

## Links & Deployment

> Replace the placeholders below after creating your GitHub repository and deploying the application. You can edit `README.md` directly on GitHub or locally at any time after pushing.

| Resource | Link |
| :--- | :--- |
| **GitHub Repository** | `[Add GitHub Repository URL]` *(e.g. `https://github.com/<username>/StayEaseApplication`)* |
| **Live Frontend Deployment** | `[Add Live Frontend Deployment URL]` |
| **Live Backend API** | `[Add Live Backend API Base URL]` |

---

## Screenshots

> **Note:** All screenshots below were captured from the running StayEase React frontend (`1440×900`) using **demo/mock API data** (in-browser mocked `/api/*` responses). They do **not** represent a live production backend, and the checkout screenshot shows the **built-in mock/sandbox payment UI** rather than real payment processing.

### Discovery, Search & Room Selection
| Home & Smart Search | Search Results & Filters |
| :---: | :---: |
| ![Home and Smart Search](./docs/screenshots/home-landing.png) | ![Hotel Search Results and Filters](./docs/screenshots/search-results.png) |

| Hotel Details & Room Selection | Checkout & Mock Payment Flow |
| :---: | :---: |
| ![Hotel Details and Available Rooms](./docs/screenshots/hotel-details-rooms.png) | ![Checkout and Mock Payment](./docs/screenshots/checkout-mock-payment.png) |

### Authentication & Dashboards
| Customer Login | Account Registration |
| :---: | :---: |
| ![Customer Login](./docs/screenshots/customer-login.png) | ![Account Registration](./docs/screenshots/customer-register.png) |

| Customer Dashboard & Bookings | Owner Analytics Dashboard |
| :---: | :---: |
| ![Customer Dashboard Bookings](./docs/screenshots/customer-dashboard-bookings.png) | ![Owner Dashboard Analytics](./docs/screenshots/owner-dashboard-analytics.png) |

| Owner Property & Room Management |
| :---: |
| ![Owner Property Management](./docs/screenshots/owner-hotel-management.png) |

---

## Key Features

- **StayEase Score (0–100 Rating Metric)**: Computes a composite hotel score (`StayEaseScoreService`) and summary text from five weighted components:
  - **30%** Guest rating & cleanliness
  - **25%** Price-to-city-average value index
  - **20%** Location & comfort sub-ratings
  - **15%** Amenity count
  - **10%** Booking & review volume
- **Rule-Based Natural Language Search**: `SmartSearchService` parses conversational queries (e.g., *"hotel in Pune under ₹4000 with Wi-Fi and breakfast"*) into structured city, budget, rating, property type, room type, guest count, and amenity filters with human-readable explanations.
- **Transactional Booking & Server-Side Pricing**:
  - `BookingService.createBooking` runs inside a Prisma `$transaction` to check overlapping `CONFIRMED` bookings and active `PENDING` checkouts (within a 15-minute window) against `room.totalRooms` before creating a reservation.
  - `PricingService` calculates nights, base price, 12% GST (`taxRate: 0.12`), 5% service fee (`serviceFeeRate: 0.05`), and promo/extended-stay discounts (`STAYEASE10` for 10% off, or 5% off for 5+ nights) on the backend.
- **Razorpay Test Integration & Built-in Mock Payment Mode**:
  - `PaymentService` supports Razorpay test orders with HMAC-SHA256 signature verification when `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are provided.
  - Mock payment mode requires `ENABLE_MOCK_PAYMENTS=true`; it is disabled in production regardless of this flag.
- **Role-Based Access Control (`CUSTOMER`, `OWNER`, `ADMIN`)**:
  - **Customers**: Search hotels, save wishlists, create/cancel bookings, submit reviews only after a completed stay, and view notifications/profile.
  - **Owners**: Manage their own hotels and room categories, view owner analytics/bookings, and reply to reviews on their own properties.
  - **Admins**: View platform analytics, approve or reject hotel listings, and suspend or activate user accounts.
- **JWT Authentication & Refresh Token Rotation**:
  - Access tokens (`15m` default) and refresh tokens (`7d` default) stored in `HttpOnly` (`SameSite=Lax`) cookies and database-tracked `RefreshToken` records, paired with an Axios 401 refresh queue on the frontend.

---

## Architecture & Technology Stack

### Frontend (`frontend/`)
- **Core**: React `18.3.1`, TypeScript `5.7.x`, Vite `6.x`
- **Routing & State**: React Router DOM `v6` (`^6.28.0`), TanStack Query `v5` (`^5.62.7`)
- **HTTP & Forms**: Axios (`^1.7.9`), React Hook Form (`^7.54.2`), `@hookform/resolvers`, Zod (`^3.24.1`)
- **UI & Charts**: Tailwind CSS (`^3.4.16`), Lucide React (`^0.468.0`), Recharts (`^2.15.0`), `date-fns` (`^4.1.0`)
- **Testing**: Vitest (`^2.1.8`), React Testing Library, `@testing-library/user-event`, `@testing-library/jest-dom`, `jsdom`, MSW (`msw`)

### Backend (`backend/`)
- **Core**: Node.js (tested on `v24.14.0`), Express `4.22.3` (`^4.21.2`), TypeScript `5.7.x`
- **ORM & Database**: Prisma `5.22.0` (`@prisma/client` + `prisma`), PostgreSQL
- **Security & Validation**: `helmet`, `cors`, `express-rate-limit`, `cookie-parser`, `bcryptjs` (10 salt rounds), `jsonwebtoken`, `zod`
- **Payments & Config**: `razorpay`, `dotenv`
- **Logging & Errors**: Structured console logger (`src/utils/logger.ts`) and centralized `AppError` middleware (`src/middleware/errorHandler.ts`)
- **Testing**: Vitest (`^3.0.5`), Supertest (`^7.0.0`), `tsx`

### End-to-End Testing (Root)
- **Playwright**: `@playwright/test@1.66.1` configured in `playwright.config.ts` using the local Google Chrome channel (`video: 'off'`, `screenshot: 'only-on-failure'`, `trace: 'on-first-retry'`).

---

## Repository Structure

```text
StayEaseApplication/
├── .gitignore
├── docker-compose.yml                  # PostgreSQL 16 Alpine container for local dev
├── package.json                        # Root npm workspaces, build & test scripts
├── package-lock.json
├── playwright.config.ts                # Playwright config (Chrome channel, mock E2E)
├── README.md
├── docs/
│   └── screenshots/                    # Application screenshots for README
├── e2e/
│   ├── fixtures/
│   │   └── mock-api.ts                 # Browser /api/* route mocks & session helpers
│   ├── customer-journey.spec.ts        # Registration, login, search, checkout E2E
│   └── owner-access.spec.ts            # Owner login & portal E2E
├── backend/
│   ├── .env.example                    # Development environment variable template
│   ├── .env.test.example               # Isolated stayease_test environment template
│   ├── package.json
│   ├── tsconfig.json
│   ├── vitest.config.ts                # Backend Vitest config (setupFiles: env.ts)
│   ├── prisma/
│   │   ├── migrations/
│   │   │   ├── migration_lock.toml
│   │   │   └── 20261221134959_init/
│   │   │       └── migration.sql       # Initial PostgreSQL schema migration
│   │   ├── schema.prisma               # Active PostgreSQL Prisma schema
│   │   ├── schema.sqlite.prisma        # Legacy/unused SQLite schema (not supported)
│   │   ├── demo.seed.ts                # Guarded, idempotent demo content seed
│   │   ├── demoSeedGuard.ts            # Demo database safety gate
│   │   └── seed.ts                     # Safe alias for the guarded demo seed
│   ├── src/
│   │   ├── config/                     # App config & env loading
│   │   ├── controllers/                # Express route handlers
│   │   ├── middleware/                 # Auth, RBAC, Zod validation, error handling
│   │   ├── routes/                     # /api/* route definitions
│   │   ├── services/                   # Auth, booking, pricing, payment, search, score
│   │   ├── types/                      # Shared TypeScript interfaces
│   │   ├── utils/                      # Prisma client, JWT, errors, logger
│   │   ├── validators/                 # Zod request schemas
│   │   ├── app.ts                      # Express app & middleware pipeline
│   │   └── server.ts                   # HTTP server bootstrap & graceful shutdown
│   └── tests/
│       ├── api/
│       │   ├── auth-guards.test.ts     # Validation & 401 token guard Supertest specs
│       │   ├── auth.integration.test.ts# DB-backed auth & RBAC integration tests
│       │   ├── health.test.ts          # /api/health, 404, & DB isolation tests
│       │   └── rbac-middleware.test.ts # Role authorization middleware tests
│       ├── helpers/
│       │   ├── api.helper.ts           # Supertest request helpers
│       │   ├── auth.helper.ts          # Test user & JWT token helpers
│       │   └── db.helper.ts            # stayease_test DB guard & record cleanup
│       ├── setup/
│       │   ├── dbGuard.ts              # Enforces stayease_test target in test mode
│       │   └── env.ts                  # Pre-import test env isolation
│       ├── jwt.test.ts
│       ├── pricing.test.ts
│       ├── smartSearch.test.ts
│       └── stayeaseScore.test.ts
└── frontend/
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── tsconfig.json
    ├── tsconfig.node.json
    ├── vite.config.ts                  # Vite dev server (port 5173, /api -> :5000)
    ├── vitest.config.ts                # Frontend Vitest config (jsdom, setupTests.ts)
    └── src/
        ├── api/client.ts               # Axios instance & 401 token refresh queue
        ├── components/                 # Navbar, Footer, HotelCard, SmartSearchBar, etc.
        ├── hooks/useAuth.tsx           # AuthProvider context & useAuth hook
        ├── pages/                      # Home, Search, HotelDetail, Checkout, Dashboards
        ├── types/index.ts
        ├── utils/                      # Formatters & ToastProvider
        ├── App.tsx
        ├── main.tsx
        ├── index.css
        └── tests/
            ├── mocks/
            │   ├── data.ts             # Shared frontend test fixtures
            │   ├── handlers.ts         # MSW API handlers
            │   └── server.ts           # MSW node server
            ├── auth.test.tsx
            ├── checkout.test.tsx
            ├── dashboards.test.tsx
            ├── formatters.test.ts
            ├── jest-dom.d.ts
            ├── protectedRoutes.test.tsx
            ├── searchAndHotelDetail.test.tsx
            ├── setupTests.ts
            └── test-utils.tsx
```

---

## Database Model

```mermaid
erDiagram
    USER ||--o{ HOTEL : "owns"
    USER ||--o{ BOOKING : "places"
    USER ||--o{ REVIEW : "writes"
    USER ||--o{ WISHLIST : "saves"
    USER ||--o{ NOTIFICATION : "receives"
    USER ||--o{ REFRESH_TOKEN : "holds"
    USER ||--o{ PASSWORD_RESET_TOKEN : "requests"

    HOTEL ||--o{ ROOM : "contains"
    HOTEL ||--o{ HOTEL_IMAGE : "displays"
    HOTEL ||--o{ HOTEL_AMENITY : "offers"
    HOTEL ||--o{ BOOKING : "receives"
    HOTEL ||--o{ REVIEW : "receives"
    HOTEL ||--o{ WISHLIST : "targeted_by"

    AMENITY ||--o{ HOTEL_AMENITY : "categorized_under"

    ROOM ||--o{ ROOM_IMAGE : "displays"
    ROOM ||--o{ BOOKING : "reserved_in"

    BOOKING ||--o| PAYMENT : "settled_via"
    BOOKING ||--o{ BOOKING_GUEST : "registers"
    BOOKING ||--o| REVIEW : "verified_for"
```

---

## Local Setup & Running the Application

### 1. Prerequisites
- **Node.js** `>= 18` (tested on `v24.14.0`)
- **npm** `>= 9` (tested on `11.9.0`)
- **PostgreSQL** (local installation on port `5432`, or Docker with `docker-compose.yml`)
- **Google Chrome** (used by Playwright E2E tests via the `chrome` channel)

### 2. Install Workspace Dependencies
Run from the repository root (`StayEaseApplication/`):
```bash
npm install
```

### 3. Configure PostgreSQL
Choose **either** Option A (Docker) or Option B (local PostgreSQL):

- **Option A — Docker Compose (PostgreSQL 16 Alpine)**:
  `docker-compose.yml` defines a local `postgres:16-alpine` container exposed on port `5432` using environment variables (`POSTGRES_USER`, `POSTGRES_PASSWORD`, and optional `POSTGRES_DB` defaulting to `stayease_db`). Set those variables in your shell or a gitignored root `.env` file before starting:
  ```bash
  docker compose up -d
  ```
- **Option B — Local PostgreSQL Instance**:
  Create a PostgreSQL role and database (for example, `stayease_db`) on `localhost:5432` with schema ownership on `public`.

### 4. Configure Backend Environment (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and replace placeholder values with your own local credentials and secrets (`.env` is gitignored):

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

# PostgreSQL connection string
DATABASE_URL="postgresql://<DB_USER>:<DB_PASSWORD>@localhost:5432/stayease_db?schema=public"

# Replace with strong, unique random secrets
JWT_ACCESS_SECRET="<REPLACE_WITH_ACCESS_SECRET>"
JWT_REFRESH_SECRET="<REPLACE_WITH_REFRESH_SECRET>"
JWT_ACCESS_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Optional Razorpay test keys (mock mode requires ENABLE_MOCK_PAYMENTS=true)
RAZORPAY_KEY_ID=""
RAZORPAY_KEY_SECRET=""
# Explicit opt-in; mock payments are disabled in production and when omitted
ENABLE_MOCK_PAYMENTS="false"

# Optional API key placeholder
GEMINI_API_KEY=""
```

### 5. Apply Prisma Migrations & Generate Client
Run from the repository root (or inside `backend/`):
```bash
# Apply existing PostgreSQL migrations to stayease_db
npx prisma migrate deploy --schema=backend/prisma/schema.prisma

# Generate Prisma Client
npm run prisma:generate --workspace=backend
```

*(Optional)* Populate a separate **demo** database with fictional hotels, rooms, bookings, reviews, and demo users. Keep `stayease_db` unchanged. A PostgreSQL administrator must first create the dedicated database and assign ownership to the role used in `DATABASE_URL`:
```sql
CREATE DATABASE stayease_demo OWNER app_user;
```
Replace `app_user` with your PostgreSQL application role. Then, from the repository root, apply the schema migrations and seed the demo database:
```bash
# PowerShell: use the same credentials as backend/.env, but target stayease_demo.
$env:DATABASE_URL = "postgresql://<DB_USER>:<DB_PASSWORD>@localhost:5432/stayease_demo?schema=public"
npx prisma migrate deploy --schema=backend/prisma/schema.prisma
$env:STAYEASE_DEMO_SEED = "true"
npm run db:seed:demo
```
> The seed requires the explicit acknowledgement flag and rejects `stayease_db` and `stayease_test`. It uses non-destructive upserts; migrations must be applied separately as shown above. To view demo data, run the backend with `DATABASE_URL` pointing to `stayease_demo` (set it in `backend/.env` or in the backend terminal before starting it).

### 6. Start Development Servers
Start the backend and frontend in **two separate terminals** from the repository root (recommended on Windows, as root `npm run dev` uses `&` which does not run both watchers concurrently in Windows shells):

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
npm run dev:backend
```

**Terminal 2 — Frontend Vite App (`http://localhost:5173`):**
```bash
npm run dev:frontend
```

Vite proxies `/api/*` requests to `http://127.0.0.1:5000`, matching the backend CORS configuration (`FRONTEND_URL=http://localhost:5173`).

---

## Fictional Demo Accounts (Dedicated Demo Database Only)

These accounts and their associated properties are fictional and exist only for demonstrations in the isolated `stayease_demo` database. All accounts share the publicly known demo password **`Password123!`**. This is not a secret or a production credential: never reuse it for real users or connect these accounts to a production database.

| Role | Email | Name | Seeded Ownership / Notes |
| :--- | :--- | :--- | :--- |
| **CUSTOMER** | `demo.traveler@stayease.demo` | Aarav Mehta | Primary customer demo: completed and upcoming booking history |
| **CUSTOMER** | `demo.kavya@stayease.demo` | Kavya Nair | Confirmed Goa booking and a cancelled Delhi stay |
| **CUSTOMER** | `demo.ishaan@stayease.demo` | Ishaan Roy | Completed Mumbai stay and future Delhi booking |
| **CUSTOMER** | `demo.anaya@stayease.demo` | Anaya Shah | Pending Jaipur booking |
| **CUSTOMER** | `demo.rhea@stayease.demo` | Rhea Menon | Completed Manali booking and verified review |
| **OWNER** | `demo.host@stayease.demo` | Mira Kapoor | Owner of the 15 fictional demo properties |

The `/login` page always displays one-click fill buttons for the primary customer and owner; the buttons only fill the email and password fields. Login succeeds only when the backend is connected to a `stayease_demo` database populated by the guarded seed. No demo admin account is created, so admin authorization remains unchanged.

---

## Automated Testing & Production Build

### Test Isolation Architecture
- **Backend Unit & Integration Tests (`npm run test:backend`)**:
  - Uses Vitest + Supertest.
  - `backend/tests/setup/env.ts` and `dbGuard.ts` force `NODE_ENV=test` and block execution unless `DATABASE_URL` points to a local database strictly named `stayease_test` (never `stayease_db`).
  - Database-backed integration tests (`auth.integration.test.ts`) require a separate local PostgreSQL database named `stayease_test` with migrations applied and `backend/.env.test` configured from `backend/.env.test.example` (using test-only credentials and secrets, and blank Razorpay keys). Cleanup removes only test-created user records.
- **Frontend Component & Integration Tests (`npm run test:frontend`)**:
  - Uses Vitest + `jsdom` + React Testing Library + `user-event` + MSW (`frontend/src/tests/mocks/handlers.ts`).
  - Runs completely offline from PostgreSQL and external payment gateways.
- **Playwright Browser E2E Tests (`npm run test:e2e`)**:
  - Uses `@playwright/test` against the Vite dev server on `http://127.0.0.1:4173` using the local Chrome channel (`video: 'off'`, `screenshot: 'only-on-failure'`, `trace: 'on-first-retry'`).
  - Intercepts browser `/api/*` requests via `e2e/fixtures/mock-api.ts` so end-to-end UI flows run deterministically without starting Express or modifying any PostgreSQL database.

### Verified Commands & Results

Run from the repository root (`StayEaseApplication/`):

```bash
# Backend unit & Supertest integration tests
npm run test:backend

# Frontend component & integration tests
npm run test:frontend

# Playwright browser E2E tests (requires local Chrome)
npm run test:e2e

# Production TypeScript & Vite builds (backend + frontend)
npm run build
```

| Suite / Command | Observed Result | Scope |
| :--- | :--- | :--- |
| `npm run test:backend` | **60 passed** (10 test files) | Pricing, StayEase Score, Smart Search, JWT, API health, Zod validation, RBAC guards, payment security, demo guards, and `stayease_test` auth integration |
| `npm run test:frontend` | **23 passed** (6 test files) | Formatters, auth flows, protected route redirects, search/filters, hotel details, dashboards, checkout & mock payment UI |
| `npm run test:e2e` | **3 passed** (2 spec files) | Customer registration/login/search/room selection/mock checkout, auth redirect & dashboard, owner portal isolation (mocked `/api/*`) |
| `npm run build` | **Passed** (0 TypeScript errors) | Backend `tsc` build (`backend/dist/`) + Frontend `tsc && vite build` (`frontend/dist/`, 2133 modules) |

---

## REST API Overview

All endpoints are mounted under `/api` (plus `GET /api/health`):

- **Auth (`/api/auth`)**: `POST /register`, `POST /login`, `POST /refresh`, `POST /logout`, `POST /forgot-password`, `POST /reset-password`, `GET /me`, `PATCH /profile`
- **Hotels (`/api/hotels`)**: `GET /`, `GET /smart-search`, `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id`, `POST /:id/rooms`, `PATCH /rooms/:roomId`, `DELETE /rooms/:roomId`
- **Bookings (`/api/bookings`)**: `POST /`, `GET /my-bookings`, `GET /:id`, `PATCH /:id/cancel`
- **Payments (`/api/payments`)**: `POST /create-order`, `POST /verify`
- **Reviews (`/api/reviews`)**: `GET /hotel/:hotelId`, `POST /`, `POST /:id/reply`
- **Wishlist (`/api/wishlist`)**: `GET /`, `POST /toggle`
- **Notifications (`/api/notifications`)**: `GET /`, `PATCH /:id/read`, `PATCH /read-all`
- **Owner Portal (`/api/owner`)**: `GET /analytics`, `GET /hotels`, `GET /bookings`
- **Admin Portal (`/api/admin`)**: `GET /analytics`, `GET /users`, `PATCH /users/:id/suspend`, `GET /hotels`, `PATCH /hotels/:id/approve`
