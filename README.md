# Northline Roofing — Config-Driven Estimator & Owner Panel

Full-stack, configuration-driven web app for **Northline Roofing & Exteriors**. Two surfaces, one API, one database. Every question, label, option, and pricing rate is stored in MongoDB and fetched at runtime — **nothing pricing-related is hardcoded in the frontend.**

- **Public estimator** (`/`) — a multi-step wizard; no pricing math runs in the browser.
- **Owner panel** (`/admin/login`) — edit questions, options, rates, and pricing modifiers; view captured leads. Saved changes go live immediately (new config version) without a redeploy.
- **API** — Express + MongoDB; JWT in an HTTP-only cookie for the owner routes.

## Tech stack

React 18 + Vite + Tailwind CSS · Node.js + Express · MongoDB + Mongoose · JWT (HTTP-only cookie) · React Context · `zod` (client UX + server validation) · `concurrently` for local dev.

## Repository structure

```
├── client/          # React + Vite + Tailwind (Vercel)
│   └── src/
│       ├── components/{dynamic,estimator,owner}/
│       ├── pages/           # EstimatorPage, AdminLoginPage, AdminDashboardPage
│       ├── context/         # AuthContext.jsx, AdminConfigContext.jsx
│       └── services/        # api.js (fetch wrapper, credentials: 'include')
├── server/          # Express + Mongoose (Render)
│   └── src/
│       ├── config/          # db.js, seed.js
│       ├── controllers/     # config, estimate, auth, admin
│       ├── middleware/      # auth (JWT cookie), errorHandler
│       ├── models/          # Config.js, Lead.js
│       ├── routes/
│       ├── services/        # calculator.js (pure pricing function)
│       └── index.js
├── DECISIONS.md     # formula explanation, versioning, scope cuts, questions for Dale
├── AI_LOG.md        # build record: tools, one AI mistake + fix, human vs AI split
└── package.json     # root: concurrently dev script
```

## Local setup

Prerequisites: Node 18+, and a local MongoDB on `127.0.0.1:27017` (install `mongod`, or `docker run -d -p 27017:27017 --name roof-mongo mongo:7`).

```bash
# Backend
cd server
cp .env.example .env    # paste in the values from below
npm install
npm run seed            # drops + reseeds config v3 and 3 sample leads; safe to re-run
npm run dev             # http://localhost:5000

# Frontend (new terminal)
cd ../client
cp .env.example .env
npm install
npm run dev             # http://localhost:5173
```

Or from the repo root after installing both: `npm run dev` starts both via `concurrently`.

- `http://localhost:5173` → public estimator
- `http://localhost:5173/admin/login` → owner panel

**Owner test credentials:** `admin` / `roofing2026!`

## Environment variables

`server/.env` (local dev):

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/roof-estimator
JWT_SECRET=dev-only-secret-change-in-production-a1b2c3d4e5
JWT_EXPIRES_IN=1d
ADMIN_USERNAME=admin
ADMIN_PASSWORD=roofing2026!
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
COOKIE_NAME=northline_owner_session
```

`client/.env`:

```
VITE_API_BASE_URL=http://localhost:5000/api
```

Both `.env` files are gitignored; commit only the `.env.example` versions.

## API summary

| Method | Route | Auth | Purpose |
|---|---|---|---|
| GET | `/api/config` | public | Active questions, sorted, with options/rates for rendering |
| POST | `/api/estimate` | public | Validate answers, calculate, save lead, return range |
| POST | `/api/auth/login` | public | Set owner JWT cookie |
| POST | `/api/auth/logout` | owner | Clear cookie |
| GET | `/api/admin/config` | owner | Full active config incl. inactive questions |
| PUT | `/api/admin/config` | owner | Create new config version (+1), flip old to inactive |
| GET | `/api/admin/leads` | owner | All leads, newest first |

## Pricing formula

Material `= area × rate × (1 + waste)` · tear-off `= area × tearOffRate` · subtotal `= (material + tear-off) × pitchMult × storiesMult` · midpoint `= subtotal + permitFee` · range `= midpoint × (1 ± spread)`. All values come from `config.modifiers` and option fields — see `DECISIONS.md` for the plain-language version.

## Verification checklist

```bash
# 1. No hardcoded pricing/labels in frontend source (must return nothing)
cd client && grep -rn "asphalt_3tab\|4.25\|roofing2026" src/

# 2. Calculator sanity check — from server/; expect {"estimate_low":8440,"estimate_high":10742}
#    Answers: roof_area=1000, asphalt_arch (5.90), pitch medium (1.12), layers 1 (1.15), stories 2 (1.08)
node --input-type=module -e "const { calculateEstimate } = await import('./src/services/calculator.js'); const config = { questions: [ { key: 'material', options: [{ value: 'asphalt_arch', rate_per_sqft: 5.9 }] }, { key: 'pitch', options: [{ value: 'medium', multiplier: 1.12 }] }, { key: 'layers', options: [{ value: '1', tear_off_per_sqft: 1.15 }] }, { key: 'stories', options: [{ value: '2', multiplier: 1.08 }] } ], modifiers: { waste_factor: 0.10, permit_flat_fee: 350, range_spread_pct: 12 } }; const answers = { roof_area: 1000, material: 'asphalt_arch', pitch: 'medium', layers: '1', stories: '2' }; console.log(JSON.stringify(calculateEstimate(config, answers)));"

# 3. Live update, no redeploy — change a rate in the Owner Panel, run a fresh estimator
# 4. Auth — GET /api/admin/leads with no cookie must return 401
```

## Deployment

- **Frontend → Vercel:** root directory `client/`, build `npm run build`, output `dist`, env `VITE_API_BASE_URL` = deployed backend URL + `/api`. `vercel.json` in `client/` adds the SPA rewrite for client-side routes.
- **Backend → Render:** root directory `server/`, build `npm install`, start `npm start`, env vars = every key in `server/.env.example` with real values, `MONGO_URI` → MongoDB Atlas, `CLIENT_ORIGIN` → deployed frontend URL.
- **Database → MongoDB Atlas:** free M0 cluster, network access `0.0.0.0/0`, run `npm run seed` once against it.

### 🔗 Live Links

| Surface | URL |
|---|---|
| Public Estimator | `https://<your-frontend>.vercel.app` |
| Owner Panel | `https://<your-frontend>.vercel.app/admin/login` |
| Backend API | `https://<your-backend>.onrender.com/api` |

**Owner Test Credentials:** `admin` / `roofing2026!`

Fill in the three URLs above after deploy — that is the only thing meant to change post-launch.