# StayEase – Full-Stack Hotel Booking Platform

StayEase is a full-stack hotel booking and property management application built as an npm workspaces monorepo using React, TypeScript, Vite, Node.js, Express, Prisma, and PostgreSQL.

The platform provides a complete hotel reservation experience with dedicated dashboards for customers, hotel owners, and administrators. It includes intelligent hotel discovery, secure booking management, server-side pricing, payment integration, verified reviews, and property management.

## Links & Deployment

| Resource | Link |
| :--- | :--- |
| **GitHub Repository** | [StayEase – GitHub](https://github.com/anjalisune02/StayEase) |
| **Live Frontend** | [StayEase Website](https://stay-ease-six-sooty.vercel.app) |
| **Backend API** | [Render API](https://stayease-backend-pwwx.onrender.com) |
| **API Health Check** | [Health Status](https://stayease-backend-pwwx.onrender.com/api/health) |

## Screenshots

The following screenshots were captured from the StayEase React frontend at 1440×900 resolution using demo/mock API data through in-browser mocked `/api/*` responses. They demonstrate the frontend interface and user flows rather than a live production backend. The checkout screenshot displays the built-in mock/sandbox payment interface and does not represent a real payment transaction.

The live application is deployed using:

- **Frontend:** Vercel
- **Backend API:** Render
- **Database:** Neon PostgreSQL

The live deployment uses a separately seeded demo database.

### Discovery, Search & Room Selection

| Home & Smart Search | Search Results & Filters |
| :---: | :---: |
| ![Home and Smart Search](./docs/screenshots/home-landing.png) | ![Hotel Search Results and Filters](./docs/screenshots/search-results.png) |

| Hotel Details & Room Selection | Checkout & Mock Payment |
| :---: | :---: |
| ![Hotel Details and Available Rooms](./docs/screenshots/hotel-details-rooms.png) | ![Checkout and Mock Payment](./docs/screenshots/checkout-mock-payment.png) |

### Authentication & Dashboards

| Customer Login | Account Registration |
| :---: | :---: |
| ![Customer Login](./docs/screenshots/customer-login.png) | ![Account Registration](./docs/screenshots/customer-register.png) |

| Customer Dashboard & Bookings | Owner Analytics Dashboard |
| :---: | :---: |
| ![Customer Dashboard](./docs/screenshots/customer-dashboard-bookings.png) | ![Owner Dashboard](./docs/screenshots/owner-dashboard-analytics.png) |

### Owner Property Management

![Owner Property and Room Management](./docs/screenshots/owner-hotel-management.png)

## Key Features

### 1. StayEase Score – Intelligent Hotel Rating

A composite hotel rating metric ranging from 0–100, implemented through `StayEaseScoreService`.

The score is calculated using five weighted components:

- **30%** – Guest rating and cleanliness
- **25%** – Price-to-city-average value index
- **20%** – Location and comfort sub-ratings
- **15%** – Amenity count
- **10%** – Booking and review volume

### 2. Rule-Based Natural Language Search

`SmartSearchService` parses conversational hotel search queries into structured filters.

Example:

`Hotel in Pune under ₹4000 with Wi-Fi and breakfast`

Supported search criteria include:

- City and budget
- Guest ratings
- Property and room types
- Number of guests
- Available amenities

The service also provides human-readable search explanations.

### 3. Transactional Booking & Server-Side Pricing

The booking system uses Prisma transactions to manage room availability and reservations.

- `BookingService.createBooking` checks overlapping confirmed bookings and active pending checkouts within a 15-minute window.
- Availability is validated against `room.totalRooms` before creating a reservation.
- `PricingService` calculates the total booking amount on the backend.
- Pricing includes the base room price, number of nights, 12% GST, and a 5% service fee.
- Supports the `STAYEASE10` promotional discount (10% off) and a 5% extended-stay discount for bookings of five or more nights.

### 4. Razorpay Test Integration & Mock Payment Mode

The application supports Razorpay test-mode integration and a built-in mock payment mode.

- Razorpay test orders are created through `PaymentService`.
- HMAC-SHA256 signature verification is implemented for payment verification.
- Razorpay integration requires `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
- Mock payment mode requires `ENABLE_MOCK_PAYMENTS=true`.
- Mock payments are disabled in production regardless of this flag.

### 5. Role-Based Access Control

Three application roles are supported:

**Customer**

- Search and discover hotels.
- Save hotels to wishlists.
- Create and cancel bookings.
- Submit reviews after completed stays.
- Manage profiles and notifications.

**Hotel Owner**

- Manage owned hotel properties.
- Create and manage room categories.
- View booking information and analytics.
- Reply to reviews on owned properties.

**Administrator**

- View platform analytics.
- Approve or reject hotel listings.
- Suspend or activate user accounts.

### 6. Secure Authentication & Refresh Token Rotation

- JWT-based authentication.
- Access tokens with a default expiry of 15 minutes.
- Refresh tokens with a default expiry of 7 days.
- HttpOnly cookies with `SameSite=Lax`.
- Database-tracked `RefreshToken` records.
- Axios-based 401 response handling with a shared refresh queue.
- Protected frontend routes and backend role-based authorization.

## Architecture & Technology Stack

### Frontend – `frontend/`

| Category | Technologies |
| :--- | :--- |
| Core | React 18.3.1, TypeScript 5.7.x, Vite 6.x |
| Routing | React Router DOM v6 |
| Server State | TanStack Query v5 |
| HTTP Client | Axios |
| Forms & Validation | React Hook Form, Zod, @hookform/resolvers |
| UI & Styling | Tailwind CSS, Lucide React |
| Charts | Recharts |
| Utilities | date-fns |
| Testing | Vitest, React Testing Library, MSW, jsdom |

### Backend – `backend/`

| Category | Technologies |
| :--- | :--- |
| Runtime | Node.js 22.x |
| Framework | Express 4.x |
| Language | TypeScript 5.7.x |
| ORM | Prisma 5.22.0 |
| Database | PostgreSQL |
| Security | Helmet, CORS, express-rate-limit |
| Authentication | bcryptjs, JSON Web Tokens |
| Validation | Zod |
| Payments | Razorpay |
| Configuration | dotenv |
| Logging & Error Handling | Structured logger, centralized AppError middleware |
| Testing | Vitest, Supertest, tsx |

### End-to-End Testing – Root

- **Playwright:** `@playwright/test@1.66.1`
- Uses the local Google Chrome channel.
- Video recording is disabled.
- Screenshots are captured only on failure.
- Execution traces are retained on the first retry.

## Repository Structure

```text
StayEaseApplication/
├── .gitignore
├── docker-compose.yml
├── package.json
├── package-lock.json
├── playwright.config.ts
├── README.md
│
├── docs/
│   └── screenshots/
│
├── e2e/
│   ├── fixtures/
│   │   └── mock-api.ts
│   ├── customer-journey.spec.ts
│   └── owner-access.spec.ts
│
├── backend/
│   ├── .env.example
│   ├── .env.test.example
│   ├── package.json
│   ├── tsconfig.json
│   ├── vitest.config.ts
│   │
│   ├── prisma/
│   │   ├── migrations/
│   │   │   ├── migration_lock.toml
│   │   │   └── 20261221134959_init/
│   │   │       └── migration.sql
│   │   ├── schema.prisma
│   │   ├── schema.sqlite.prisma
│   │   ├── demo.seed.ts
│   │   ├── demoSeedGuard.ts
│   │   └── seed.ts
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.ts
│   │   └── server.ts
│   │
│   └── tests/
│       ├── api/
│       │   ├── auth-guards.test.ts
│       │   ├── auth.integration.test.ts
│       │   ├── health.test.ts
│       │   └── rbac-middleware.test.ts
│       ├── helpers/
│       │   ├── api.helper.ts
│       │   ├── auth.helper.ts
│       │   └── db.helper.ts
│       ├── setup/
│       │   ├── dbGuard.ts
│       │   └── env.ts
│       ├── jwt.test.ts
│       ├── pricing.test.ts
│       ├── smartSearch.test.ts
│       └── stayeaseScore.test.ts
│
└── frontend/
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── tsconfig.json
    ├── tsconfig.node.json
    ├── vite.config.ts
    ├── vitest.config.ts
    │
    └── src/
        ├── api/client.ts
        ├── components/
        ├── hooks/useAuth.tsx
        ├── pages/
        ├── types/index.ts
        ├── utils/
        ├── App.tsx
        ├── main.tsx
        ├── index.css
        │
        └── tests/
            ├── mocks/
            │   ├── data.ts
            │   ├── handlers.ts
            │   └── server.ts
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

## Database Model

The following ER diagram illustrates the main database entities and their relationships.

```mermaid
erDiagram
    USER ||--o{ HOTEL : owns
    USER ||--o{ BOOKING : places
    USER ||--o{ REVIEW : writes
    USER ||--o{ WISHLIST : saves
    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ REFRESH_TOKEN : holds
    USER ||--o{ PASSWORD_RESET_TOKEN : requests

    HOTEL ||--o{ ROOM : contains
    HOTEL ||--o{ HOTEL_IMAGE : displays
    HOTEL ||--o{ HOTEL_AMENITY : offers
    HOTEL ||--o{ BOOKING : receives
    HOTEL ||--o{ REVIEW : receives
    HOTEL ||--o{ WISHLIST : targeted_by

    AMENITY ||--o{ HOTEL_AMENITY : categorized_under

    ROOM ||--o{ ROOM_IMAGE : displays
    ROOM ||--o{ BOOKING : reserved_in

    BOOKING ||--o| PAYMENT : settled_via
    BOOKING ||--o{ BOOKING_GUEST : registers
    BOOKING ||--o| REVIEW : verified_for
```

## Local Setup & Running the Application

### 1. Prerequisites

Make sure the following software is installed:

- **Node.js:** Version 22.x.
- **npm:** Version 9 or higher.
- **PostgreSQL:** Local installation on port 5432 or Docker.
- **Docker:** Required only if using the Docker Compose setup.
- **Google Chrome:** Required for Playwright E2E tests.

### 2. Clone the Repository

```bash
git clone https://github.com/anjalisune02/StayEase.git
cd StayEase
```

### 3. Install Dependencies

Run from the repository root:

```bash
npm install
```

### 4. Configure PostgreSQL

Choose one of the following options.

**Option A – Docker Compose**

The `docker-compose.yml` file provides a PostgreSQL 16 Alpine container exposed on port 5432.

Configure the required environment variables:

- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `POSTGRES_DB` (defaults to `stayease_db`)

Set these variables in your shell or a gitignored root `.env` file.

Start the database:

```bash
docker compose up -d
```

**Option B – Local PostgreSQL**

Alternatively, create a PostgreSQL role and database named `stayease_db` on `localhost:5432`, with the application role owning the `public` schema.

### 5. Configure Backend Environment

Copy the example environment file:

```bash
copy backend\.env.example backend\.env
```

Open `backend/.env` and configure your local values:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

# PostgreSQL connection
DATABASE_URL="postgresql://DB_USER:DB_PASSWORD@localhost:5432/stayease_db?schema=public"

# Authentication secrets
JWT_ACCESS_SECRET="REPLACE_WITH_ACCESS_SECRET"
JWT_REFRESH_SECRET="REPLACE_WITH_REFRESH_SECRET"

JWT_ACCESS_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Optional Razorpay test credentials
RAZORPAY_KEY_ID=""
RAZORPAY_KEY_SECRET=""

# Mock payment configuration
ENABLE_MOCK_PAYMENTS="false"

# Optional API key
GEMINI_API_KEY=""
```

Replace the database credentials and authentication secrets with your own values. Use strong, unique secrets.

**Security:** Never commit `.env` files, database credentials, payment secrets, or production API keys to GitHub.

### 6. Apply Prisma Migrations & Generate Client

Run the following commands from the repository root:

```bash
# Apply PostgreSQL migrations
npx prisma migrate deploy --schema=backend/prisma/schema.prisma

# Generate Prisma Client
npm run prisma:generate --workspace=backend
```

### 7. Optional – Populate the Demo Database

StayEase supports an isolated demo database containing fictional hotels, rooms, bookings, reviews, and demo accounts.

Keep the development database `stayease_db` separate from `stayease_demo`.

First, create a dedicated PostgreSQL database:

```sql
CREATE DATABASE stayease_demo OWNER app_user;
```

Replace `app_user` with your PostgreSQL application role.

In PowerShell, configure the demo database connection:

```powershell
$env:DATABASE_URL = "postgresql://DB_USER:DB_PASSWORD@localhost:5432/stayease_demo?schema=public"

# Apply migrations
npx prisma migrate deploy --schema=backend/prisma/schema.prisma

# Explicitly enable the demo seed
$env:STAYEASE_DEMO_SEED = "true"

# Run the guarded demo seed
npm run db:seed:demo
```

The demo seed requires explicit acknowledgement and rejects the `stayease_db` and `stayease_test` databases. It uses non-destructive upserts, and migrations must be applied separately.

To access demo content, run the backend with `DATABASE_URL` pointing to `stayease_demo`.

### Live Demo Database

The deployed application uses an isolated PostgreSQL demo database hosted on Neon.

**Seeded Demo Data:**

- 15 Hotels
- 60 Rooms
- 5 Customers
- 1 Hotel Owner
- 8 Bookings

The demo database is separate from the development and test databases.

### 8. Start Development Servers

Start the backend and frontend in two separate terminals from the repository root.

**Terminal 1 – Backend API**

```bash
npm run dev:backend
```

Backend URL:

`http://localhost:5000`

**Terminal 2 – Frontend Application**

```bash
npm run dev:frontend
```

Frontend URL:

`http://localhost:5173`

Vite proxies `/api/*` requests to `http://127.0.0.1:5000`, matching the backend CORS configuration.

## Fictional Demo Accounts

These fictional accounts are available in the live demo environment after the demo database has been seeded.

Demo credentials are publicly documented for evaluation purposes only. Do not use these accounts for personal or real transactions.

All accounts share the publicly known demo password:

**Password:** `Password123!`

These are fictional demonstration accounts, not production credentials. Never reuse this password for real users or connect these accounts to a production database.

| Role | Email | Name | Demo Information |
| :--- | :--- | :--- | :--- |
| CUSTOMER | `demo.traveler@stayease.demo` | Aarav Mehta | Completed and upcoming booking history |
| CUSTOMER | `demo.kavya@stayease.demo` | Kavya Nair | Confirmed Goa booking and cancelled Delhi stay |
| CUSTOMER | `demo.ishaan@stayease.demo` | Ishaan Roy | Completed Mumbai stay and future Delhi booking |
| CUSTOMER | `demo.anaya@stayease.demo` | Anaya Shah | Pending Jaipur booking |
| CUSTOMER | `demo.rhea@stayease.demo` | Rhea Menon | Completed Manali booking and verified review |
| OWNER | `demo.host@stayease.demo` | Mira Kapoor | Owner of 15 fictional demo properties |

The `/login` page provides one-click fill buttons for the primary customer and owner accounts. These buttons only populate the email and password fields; they do not automatically authenticate the user.

Successful login requires the backend to be connected to a properly seeded `stayease_demo` database.

No demo admin account is created, so admin authorization remains unchanged.

## Automated Testing & Production Build

StayEase includes backend, frontend, and browser-based end-to-end testing with database isolation safeguards.

### 1. Backend Unit & Integration Tests

Command:

```bash
npm run test:backend
```

Technology:

- Vitest
- Supertest

Test isolation:

- Forces `NODE_ENV=test`.
- Requires a separate local PostgreSQL database named `stayease_test`.
- Blocks execution against `stayease_db`.
- Uses `backend/.env.test.example` for test environment configuration.
- Database cleanup removes only test-created user records.

Database-backed authentication integration tests require migrations to be applied to the dedicated test database.

### 2. Frontend Component & Integration Tests

Command:

```bash
npm run test:frontend
```

Technology:

- Vitest
- React Testing Library
- user-event
- MSW
- jsdom

Frontend tests run independently of PostgreSQL and external payment gateways using mocked API responses.

### 3. Playwright End-to-End Tests

Command:

```bash
npm run test:e2e
```

Technology:

- Playwright
- Local Google Chrome
- Mock API fixtures

The E2E suite intercepts browser `/api/*` requests through `e2e/fixtures/mock-api.ts`.

This allows deterministic browser testing without starting the Express backend or modifying PostgreSQL databases.

### 4. Production Build

Command:

```bash
npm run build
```

Builds the backend TypeScript application and frontend Vite application.

### Verified Test Results

The following are the previously observed local test and build results:

| Suite / Command | Observed Result | Coverage |
| :--- | :--- | :--- |
| `npm run test:backend` | **60 passed** (10 test files) | Pricing, StayEase Score, Smart Search, JWT, API health, Zod validation, RBAC, payment security, demo guards, and authentication integration |
| `npm run test:frontend` | **23 passed** (6 test files) | Authentication, protected routes, search, hotel details, dashboards, checkout, and mock payment UI |
| `npm run test:e2e` | **3 passed** (2 spec files) | Customer registration, login, hotel search, room selection, mock checkout, dashboard access, and owner portal isolation |
| `npm run build` | **Passed** (0 TypeScript errors) | Backend TypeScript compilation and frontend TypeScript + Vite production build |

## REST API Overview

All backend API endpoints are mounted under the `/api` prefix, with the additional health endpoint `GET /api/health`.

### Authentication – `/api/auth`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| POST | `/register` | Register a customer |
| POST | `/login` | Authenticate a user |
| POST | `/refresh` | Refresh access token |
| POST | `/logout` | Log out a user |
| POST | `/forgot-password` | Request password reset |
| POST | `/reset-password` | Reset password |
| GET | `/me` | Get authenticated user |
| PATCH | `/profile` | Update user profile |

### Hotels – `/api/hotels`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/` | List and search hotels |
| GET | `/smart-search` | Natural-language hotel search |
| GET | `/:id` | Get hotel details |
| POST | `/` | Create hotel |
| PATCH | `/:id` | Update hotel |
| DELETE | `/:id` | Delete hotel |
| POST | `/:id/rooms` | Add room category |
| PATCH | `/rooms/:roomId` | Update room |
| DELETE | `/rooms/:roomId` | Delete room |

### Bookings – `/api/bookings`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| POST | `/` | Create booking |
| GET | `/my-bookings` | Get customer bookings |
| GET | `/:id` | Get booking details |
| PATCH | `/:id/cancel` | Cancel booking |

### Payments – `/api/payments`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| POST | `/create-order` | Create payment order |
| POST | `/verify` | Verify payment signature |

### Reviews – `/api/reviews`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/hotel/:hotelId` | Get hotel reviews |
| POST | `/` | Submit review |
| POST | `/:id/reply` | Reply to review |

### Wishlist – `/api/wishlist`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/` | Get saved hotels |
| POST | `/toggle` | Add or remove wishlist item |

### Notifications – `/api/notifications`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/` | Get notifications |
| PATCH | `/:id/read` | Mark notification as read |
| PATCH | `/read-all` | Mark all notifications as read |

### Owner Portal – `/api/owner`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/analytics` | Get owner analytics |
| GET | `/hotels` | Get owned hotels |
| GET | `/bookings` | Get property bookings |

### Admin Portal – `/api/admin`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | `/analytics` | Get platform analytics |
| GET | `/users` | Get users |
| PATCH | `/users/:id/suspend` | Suspend or activate user |
| GET | `/hotels` | Get hotel listings |
| PATCH | `/hotels/:id/approve` | Approve or reject hotel listing |

---

**StayEase – A Full-Stack Hotel Booking & Property Management Application**

Built with React, TypeScript, Node.js, Express, Prisma, and PostgreSQL.
