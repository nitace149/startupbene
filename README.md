# StartupBene — Startup Benefits & Partnerships Platform

A full-stack application that provides early-stage startups with exclusive, curated deals on premium SaaS tools. Some deals are publicly available to any authenticated user; others are locked behind a verification gate.

---

## Table of Contents

1. [Project Structure](#project-structure)
2. [Tech Stack](#tech-stack)
3. [Quick Start](#quick-start)
4. [End-to-End Application Flow](#end-to-end-application-flow)
5. [Authentication & Authorization Strategy](#authentication--authorization-strategy)
6. [Internal Flow of Claiming a Deal](#internal-flow-of-claiming-a-deal)
7. [Frontend ↔ Backend Interaction](#frontend--backend-interaction)
8. [API Reference](#api-reference)
9. [Database Schema & Design Decisions](#database-schema--design-decisions)
10. [UI, Animation & Performance](#ui-animation--performance)
11. [Known Limitations](#known-limitations)
12. [Production Readiness Improvements](#production-readiness-improvements)

---

## Project Structure

```
startupbene/
├── backend/
│   ├── src/
│   │   ├── index.js                  # Express app bootstrap
│   │   ├── controllers/
│   │   │   ├── authController.js     # Register, login, profile, verify
│   │   │   ├── dealController.js     # List + single deal fetch
│   │   │   └── claimController.js    # Claim creation + user's claims
│   │   ├── middleware/
│   │   │   ├── auth.js               # JWT protect middleware
│   │   │   └── errorHandler.js       # Global error handler
│   │   ├── models/
│   │   │   ├── User.js               # Mongoose User schema
│   │   │   ├── Deal.js               # Mongoose Deal schema
│   │   │   └── Claim.js              # Mongoose Claim schema
│   │   ├── routes/
│   │   │   ├── auth.js               # /api/auth/*
│   │   │   ├── deals.js              # /api/deals/*
│   │   │   └── claims.js             # /api/claims/*
│   │   └── utils/
│   │       ├── db.js                 # MongoDB connection
│   │       ├── response.js           # Standardised response helpers
│   │       └── seeder.js             # Seed script for demo deals
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── layout.tsx            # Root layout + AuthProvider
    │   │   ├── page.tsx              # Landing page (/)
    │   │   ├── auth/page.tsx         # Login / Register (/auth)
    │   │   ├── deals/
    │   │   │   ├── page.tsx          # Deals listing (/deals)
    │   │   │   └── [dealId]/page.tsx # Deal detail (/deals/:id)
    │   │   └── dashboard/page.tsx    # User dashboard (/dashboard)
    │   ├── components/
    │   │   ├── layout/Navbar.tsx     # Responsive navigation
    │   │   ├── cards/
    │   │   │   ├── DealCard.tsx      # Interactive deal card with tilt
    │   │   │   └── SkeletonCard.tsx  # Loading skeleton
    │   │   └── effects/
    │   │       └── HeroScene.tsx     # Three.js 3D hero visual
    │   ├── contexts/
    │   │   └── AuthContext.tsx       # Auth state + token management
    │   ├── lib/
    │   │   ├── api.ts                # Typed API client
    │   │   └── types.ts              # Shared TypeScript types
    │   └── styles/
    │       └── globals.css           # Tailwind + global styles
    ├── tailwind.config.js
    ├── next.config.js
    └── tsconfig.json
```

---

## Tech Stack

| Layer | Technology | Rationale |
|---|---|---|
| Frontend | Next.js 14 (App Router) | Server components, file-based routing, built-in optimisation |
| Styling | Tailwind CSS | Utility-first, rapid iteration, consistent design system |
| Animation | Framer Motion | Declarative motion, layout animations, viewport triggers |
| 3D | Three.js (vanilla) | Full control over the hero scene without heavy abstraction layers |
| Backend | Express.js + Node.js | Lightweight, well-understood REST conventions |
| Database | MongoDB + Mongoose | Flexible schema evolution, rapid prototyping |
| Auth | JWT (jsonwebtoken) | Stateless, portable across services |

---

## Quick Start

### Prerequisites
- Node.js ≥ 18
- MongoDB running locally (default: `mongodb://localhost:27017`)

### Backend

```bash
cd backend
cp .env.example .env          # edit MONGO_URI / JWT_SECRET if needed
npm install
npm run seed                  # populate demo deals
npm run dev                   # starts on :5001
```

### Frontend

```bash
cd frontend
npm install
npm run dev                   # starts on :3000 (proxies /api → :5001)
```

Open `http://localhost:3000`.

---

## End-to-End Application Flow

```
1.  User visits the landing page (/).
        → 3D hero scene loads; animated stats and category grid render.
        → CTAs direct to /deals or /auth.

2.  User registers or logs in (/auth).
        → POST /api/auth/register or /api/auth/login.
        → Backend returns { user, token }.
        → Token is stored in sessionStorage; AuthContext hydrates.
        → Redirect to /deals on success.

3.  User browses deals (/deals).
        → GET /api/deals with optional filters (category, access, search, sort).
        → Deals render as animated cards.
        → Locked deals display a lock badge; clicking navigates to detail.

4.  User views a deal (/deals/:dealId).
        → GET /api/deals/:dealId fetches full details.
        → If locked and user is unverified → "Verify Account" CTA appears.
        → If locked and verified, or if public → "Claim This Deal" button appears.
        → If not logged in → "Sign In" prompt is shown instead.

5.  User claims a deal.
        → POST /api/claims with { dealId }.
        → Backend validates access level, checks for duplicates.
        → Returns the new Claim with status "pending".
        → For public deals a simulated auto-approve runs after 2 seconds.
        → Success state animates into view; link to dashboard appears.

6.  User views their dashboard (/dashboard).
        → GET /api/claims/me returns all claims with populated deal data.
        → Claims render with colour-coded status badges.
        → Profile card shows verification state; total approved savings shown.
```

---

## Authentication & Authorization Strategy

### Token Lifecycle

1. On successful register or login the backend signs a JWT containing `{ id: userId }` with a configurable expiry (default 7 days).
2. The frontend stores the token in `sessionStorage` (scoped to the browser tab; cleared on tab close for security).
3. Every subsequent request attaches the token as `Authorization: Bearer <token>`.
4. The `protect` middleware on the backend extracts the token, verifies the signature, and fetches the freshest User document before attaching it to `req.user`.

### Authorization Rules

| Resource | Who can access | Enforcement point |
|---|---|---|
| Browse deals | Anyone (public endpoint) | Route has no `protect` middleware |
| View deal detail | Anyone | Route has no `protect` middleware |
| Claim a public deal | Any authenticated user | `protect` middleware; no further check |
| Claim a locked deal | Authenticated **and verified** users only | `protect` + explicit `user.verified` check in controller |
| View own claims | Authenticated user | `protect`; query scoped to `req.user._id` |
| Verify account | Authenticated user | `protect`; toggles `verified` flag |

### Verification Flow (Simulated)

In production this would involve sending a confirmation email or routing through an admin review queue. For this prototype, `POST /api/auth/verify` immediately sets `verified: true`. This keeps the demo self-contained while clearly separating the authorization logic that would remain unchanged when a real verification mechanism is added.

---

## Internal Flow of Claiming a Deal

```
Frontend                          Backend
────────                          ───────
User clicks "Claim This Deal"
        │
        ▼
POST /api/claims  ──────────────► protect middleware
  { dealId }                        │  verifies JWT
                                    │  attaches req.user
                                    ▼
                              claimController.claimDeal()
                                    │
                                    ├─ Fetch deal by _id + isActive
                                    │   └─ 404 if missing
                                    │
                                    ├─ If deal.accessLevel === 'locked'
                                    │   └─ Check req.user.verified
                                    │       └─ 403 if not verified
                                    │
                                    ├─ Check for existing Claim
                                    │   (same user + deal)
                                    │   └─ 409 if duplicate
                                    │
                                    ├─ Create Claim { status: 'pending' }
                                    │
                                    ├─ If public deal → setTimeout 2s
                                    │   └─ Update status → 'approved'
                                    │
                                    └─ Return populated Claim
                                            │
◄─────────────────────────────────────────┘
        │
        ▼
  Show success state
  Link to /dashboard
```

Key design decisions in this flow:

- **Duplicate prevention at the DB layer**: A unique compound index on `{ user, deal }` means even concurrent requests cannot create two claims. The controller also checks first to return a friendly 409 message rather than letting the index violation bubble up as a raw error.
- **Simulated auto-approve**: The `setTimeout` intentionally does not block the response. The claim is returned immediately as `pending`. When the user refreshes their dashboard the status will have updated. This mirrors how a real async review queue would behave.
- **Separation of concerns**: The route file only wires middleware and controller; all business logic lives in the controller; all data access goes through Mongoose models.

---

## Frontend ↔ Backend Interaction

### API Client (`src/lib/api.ts`)

All HTTP communication is centralised in a single typed module:

- A generic `request<T>` function handles `fetch`, JSON serialisation, token injection via the `Authorization` header, and error extraction.
- Named exports (`authApi`, `dealApi`, `claimApi`) provide a clean, discoverable surface for each domain.
- Errors are thrown as plain `Error` objects with the message from the API response, making them easy to catch and display in the UI.

### State Management

Authentication state is managed via React Context (`AuthContext`):

- On mount the provider reads the token from `sessionStorage`, re-validates it against `GET /api/auth/me`, and populates `user`.
- All pages that need auth consume `useAuth()`. The dashboard redirects to `/auth` if no user is present.
- The context exposes `login`, `register`, `logout`, and `verify` — keeping all auth mutations in one place.

### Data Fetching Pattern

Pages fetch their own data inside `useEffect`. This is intentional:

- Next.js App Router's server components cannot access browser-side tokens.
- Client-side fetching with loading/error/empty states gives full control over the UI lifecycle (skeleton screens, animated transitions, error recovery).

### Proxy Configuration

`next.config.js` rewrites `/api/*` to `http://localhost:5001/api/*` during development, so the frontend and backend can run on separate ports without CORS issues or hardcoded URLs.

---

## API Reference

### Auth

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Register a new user |
| POST | `/api/auth/login` | — | Authenticate and receive JWT |
| GET | `/api/auth/me` | Bearer | Return current user profile |
| POST | `/api/auth/verify` | Bearer | Mark account as verified |

### Deals

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/deals` | — | List deals (supports `category`, `access`, `search`, `page`, `limit`, `sort` query params) |
| GET | `/api/deals/:dealId` | — | Fetch a single deal |

### Claims

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/claims` | Bearer | Claim a deal (`{ dealId }` in body) |
| GET | `/api/claims/me` | Bearer | Fetch all claims for the authenticated user |

### Response Envelope

Every response follows a consistent shape:

```json
{
  "success": true | false,
  "data": { ... },           // present on success
  "message": "...",          // optional on success, required on error
  "pagination": {            // present on list endpoints
    "total": 14,
    "page": 1,
    "limit": 12,
    "totalPages": 2,
    "hasMore": true
  }
}
```

---

## Database Schema & Design Decisions

### User

| Field | Type | Notes |
|---|---|---|
| name | String | 2–80 chars, trimmed |
| email | String | Unique index, validated with regex |
| password | String | Hashed with bcrypt (salt rounds: 12) |
| verified | Boolean | Controls access to locked deals |
| createdAt | Date | Auto-set |

Password hashing runs in a Mongoose `pre('save')` hook so it fires regardless of how the document is created. A `comparePassword` instance method keeps the bcrypt dependency encapsulated in the model.

### Deal

| Field | Type | Notes |
|---|---|---|
| title | String | Required, max 120 chars |
| description | String | Required, max 1000 chars |
| partner | Object | `{ name, logoUrl, website }` |
| category | String | Enum validated against a fixed set |
| accessLevel | String | `"public"` or `"locked"` |
| dealValue | String | Human-readable (e.g. "$500 in credits") |
| estimatedSavings | Number | Numeric equivalent for sorting |
| eligibilityConditions | String | Free-text; structured rules in production |
| expiresAt | Date | Null = evergreen |
| isActive | Boolean | Soft-delete flag |

A compound index on `{ isActive, category, accessLevel }` supports the most common listing query pattern efficiently.

### Claim

| Field | Type | Notes |
|---|---|---|
| user | ObjectId ref | Foreign key to User |
| deal | ObjectId ref | Foreign key to Deal |
| status | String | `pending → approved \| rejected` |
| claimedAt | Date | Auto-set on creation |
| resolvedAt | Date | Set automatically when status leaves `pending` |

A unique compound index on `{ user, deal }` prevents duplicate claims at the database level — a safety net beyond the application-level check.

---

## UI, Animation & Performance

### Animation Philosophy

Motion is used to communicate state changes, not for decoration. Every animation serves a clear purpose:

| Animation | Purpose |
|---|---|
| Hero orb scene (Three.js) | Establishes brand identity and visual richness on first impression |
| Staggered card reveals | Guides the eye across the grid; signals "content is ready" |
| Page-level `motion.div` with `initial`/`animate` | Smooth transitions when navigating between routes |
| Tab switcher `layoutId` animation | Provides spatial continuity when switching login/register modes |
| DealCard 3D tilt on hover | Adds depth and tactility; makes cards feel interactive before clicking |
| Skeleton screens | Replaces blank space during network latency; keeps layout stable |
| Animated counter on landing | Makes stats feel alive; draws attention to value proposition |
| Scroll-triggered reveals | Content animates in as it enters the viewport — avoids loading everything at once |

### Performance Considerations

- **Three.js scene** is mounted imperatively into a single `<div>` and torn down on unmount. Pixel ratio is capped at 2× to limit GPU load on high-DPI displays.
- **Framer Motion** is used only on client components; server-rendered HTML is never blocked by animation libraries.
- **Skeleton screens** match the exact layout of the content they replace, preventing cumulative layout shift (CLS).
- **Pagination** on the deals listing (12 per page with "Load more") keeps initial payloads small and DOM node counts manageable.
- **`useInView`** from Framer Motion ensures scroll-triggered animations only fire once, avoiding repeated re-renders.

### Design System

The Tailwind config defines a cohesive design language:

- **Typography**: Playfair Display (display/headlines) paired with DM Sans (body/UI). JetBrains Mono reserved for code if needed.
- **Colour**: Deep navy (`slate-950`) base with electric teal (`accent-500`) as the primary interactive colour. Warm amber for warnings/locked state. Emerald for success.
- **Glassmorphism**: Cards use a subtle frosted-glass treatment (`glass` utility) with layered transparency rather than opaque backgrounds, giving the dark theme depth.
- **Spacing & radius**: Generous padding and large border-radii (`rounded-2xl`, `rounded-3xl`) create an approachable, modern feel.

---

## Known Limitations

1. **Simulated verification**: The `/api/auth/verify` endpoint immediately grants verification. A production system needs an email confirmation or admin review workflow.
2. **Simulated auto-approve**: Public deal claims auto-approve after a 2-second `setTimeout`. This does not survive a server restart; a real system would use a job queue (e.g. Bull, BullMQ).
3. **No rate limiting**: The API has no request throttling. In production, `express-rate-limit` or an API gateway should be added.
4. **Token storage**: `sessionStorage` is convenient for demos but does not survive page refreshes across tabs. Production apps typically use `httpOnly` cookies or a refresh-token rotation pattern.
5. **No CSRF protection**: Because the API is consumed by a single-page frontend using Bearer tokens (not cookies), CSRF is not a concern here. If cookies are introduced later, CSRF tokens must be added.
6. **Deal expiry not enforced at query time**: The `expiresAt` field exists on the schema but listing/detail queries only filter on `isActive`. A cron job or middleware layer should set `isActive = false` when `expiresAt` passes.
7. **No input sanitisation beyond Mongoose validation**: For a production system, a dedicated validation library (e.g. Joi, Zod) on the request body would add a layer of defence before data reaches the model.

---

## Production Readiness Improvements

| Area | What to add |
|---|---|
| **Auth** | Email verification flow; refresh token rotation; `httpOnly` cookie storage |
| **Rate limiting** | `express-rate-limit` on auth and claim endpoints |
| **Job queue** | BullMQ or similar for async claim approval logic |
| **Input validation** | Zod or Joi schemas on every request body before controller logic |
| **Logging** | Structured JSON logging (Winston / Pino) with request IDs |
| **Monitoring** | APM (Datadog / New Relic) or at minimum health-check endpoints with uptime alerts |
| **Database** | Connection pooling tuning; read replicas for listing queries; TTL indexes for deal expiry |
| **Security** | Helmet.js headers; CSP policy; dependency scanning in CI |
| **CI/CD** | GitHub Actions pipeline: lint → test → build → deploy |
| **Testing** | Unit tests for controllers/models; integration tests against a test DB; Playwright E2E tests |
| **Caching** | Redis cache for the deals listing endpoint (invalidated on deal mutation) |
| **Deployment** | Containerise with Docker; deploy backend to Railway/Fly; frontend to Vercel |
