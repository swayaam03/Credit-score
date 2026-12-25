# CreditBoost – Smart Credit Score Improvement Platform
Repo Link: https://github.com/swayaam03/Credit-score.
CreditBoost is a full-stack fintech web application built to help individuals understand their credit health, diagnose factors negatively impacting their creditworthiness, track credit utilization and EMI due dates, and follow personalized improvement recommendations.

> **Educational Transparency Notice:** CreditBoost calculates a **simulated educational credit score (300–900)** using a transparent, user-configurable model based on self-entered data. It is **not** an official CIBIL, Experian, Equifax, or TransUnion bureau score, and it never requests banking passwords, card CVVs, or sensitive credentials.

---

## Key Features

- **Authentication & Onboarding Flow**
  - JWT-based authentication with bcrypt password hashing (`bcryptjs`) and Zod request validation.
  - Guided onboarding wizard collecting monthly income, employment type, credit cards, active loans, outstanding debt, and recent inquiries—with clear explanations for why each field is collected.
- **Interactive Fintech Dashboard**
  - Circular simulated credit score gauge (300–900), category indicator, score delta, and monthly Recharts score trajectory graph.
  - 5-factor Credit Health Summary (Payment History, Credit Utilization, Credit Age, Credit Mix, Recent Inquiries).
  - Financial Overview cards (Total Debt, Revolving Limit, Utilization %, Monthly EMI Obligations, Upcoming Due Amount) & Quick Actions.
- **Transparent Credit Score Analysis**
  - Factor-by-factor breakdown showing current status, weighted score contribution, Helping/Neutral/Hurting badges, and actionable tips.
  - Interactive **Configurable Scoring Model Weights** (must sum to 100%) and inquiry counter so users can understand how different weights influence the simulated score.
- **Personalized Recommendation Engine**
  - Dynamically evaluates user accounts, utilization, overdue/upcoming bills, inquiries, credit age, credit mix, and EMI-to-income ratio.
  - Displays Priority (`High`, `Medium`, `Low`), Problem Identified, Why It Matters, Recommended Action, Expected Benefit (without guaranteeing point gains), and completion tracking (`pending`, `in_progress`, `completed`).
- **Credit Utilization Tracker & Simulator**
  - Full CRUD for credit cards and loans with search and type filtering.
  - Automatic overall and per-card utilization calculation `(Total Balance / Total Limit) × 100`, high-utilization warnings, and an interactive target-balance payoff simulator.
- **Payment & EMI Reminder System**
  - Add credit card bills and loan EMIs with due dates and amounts.
  - Automatic status evaluation (`Overdue`, `Due Soon`, `Upcoming`, `Paid`), one-click "Mark Paid", and dashboard/header notification alerts.
- **Credit Progress & Milestones Tracker**
  - Visualizes recorded CreditBoost score history separately from illustrative simulated projections.
  - Tracks payment consistency, completed recommendations, and unlocks milestones (First Payment Completed, Utilization Under 30%, Consistent Payer Streak, Credit Improvement Milestone, Recommendation Champion).
- **Educational Credit Health Report & PDF Export**
  - View a consolidated credit summary and download a formatted **PDF Educational Report** generated on the backend via `pdfkit`.
- **Financial Education & FAQ + Dark/Light Mode**
  - Six beginner-friendly educational guides, interactive FAQ, and full dark/light theme support.

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Shadcn-style UI components, Recharts, Lucide React, React Router, Axios, React Hook Form, Zod, Sonner toasts.
- **Backend:** Node.js, Express.js, REST API architecture, JWT (`jsonwebtoken`), `bcryptjs`, Zod validation, Helmet, CORS, Express Rate Limit, Morgan, PDFKit.
- **Database:** MongoDB with Mongoose ODM.

---

## Project Structure

```text
Credit score/
├── package.json
├── README.md
├── backend/
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── seed.js
│       ├── config/          # env & MongoDB connection
│       ├── controllers/     # REST route handlers
│       ├── middleware/      # JWT auth, Zod validator, error handling
│       ├── models/          # User, CreditProfile, CreditAccount, Payment, Recommendation
│       ├── routes/          # Express routers
│       ├── services/        # scoringService, recommendationEngine, creditProfileService, pdfReportService, demoSeedService
│       └── utils/           # ApiError, asyncHandler, Zod schemas
└── frontend/
    ├── .env
    ├── .env.example
    ├── package.json
    ├── vite.config.ts
    └── src/
        ├── App.tsx
        ├── index.css
        ├── components/      # ui/, layout/, dashboard/, common/
        ├── hooks/           # useAuth, useTheme
        ├── pages/           # Landing, Auth, Onboarding, Dashboard, Analysis, Recommendations, Utilization, Payments, Progress, Report, Education, Settings
        ├── services/        # Axios API client & domain services
        ├── types/           # TypeScript interfaces
        └── utilities/       # className & currency/date formatters
```

---

## Prerequisites

- **Node.js** v18+ (tested with v24.12.0)
- **npm** v9+
- **MongoDB** running locally (`mongodb://127.0.0.1:27017/creditboost`) or a MongoDB Atlas URI.

---

## Environment Variables

### Backend (`backend/.env`)

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/creditboost
JWT_SECRET=creditboost_dev_secret_key_change_in_production_2026
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:5000/api
```

*(During local development, Vite also proxies `/api` to `http://localhost:5000`.)*

---

## Installation & Running Locally

1. **Install dependencies for both backend and frontend:**
   ```bash
   npm run install:all
   ```
   *(Or manually run `npm install` inside `backend/` and `frontend/`.)*

2. **Seed the demo account in MongoDB (optional—also runs automatically when the backend boots):**
   ```bash
   npm run seed
   ```

3. **Start the Backend API Server (Port 5000):**
   ```bash
   npm run dev:backend
   ```

4. **Start the Frontend Dev Server (Port 5173) in a second terminal:**
   ```bash
   npm run dev:frontend
   ```

5. Open `http://localhost:5173` in your browser.

---

## Demo Account Credentials

You can click **"Explore Live Demo Account"** on the landing page, **"One-Click Demo Login"** on the login page, or sign in manually with:

- **Email:** `demo@creditboost.app`
- **Password:** `Demo@1234`

Inside Demo Mode, all CRUD changes persist to MongoDB, and a **"Reset Demo Data"** button in the sidebar restores the initial sample state anytime.

---

## REST API Documentation

Base URL: `http://localhost:5000/api`

| Module | Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- | :--- |
| Health | `GET` | `/health` | No | API health status |
| Auth | `POST` | `/auth/register` | No | Register a new user |
| Auth | `POST` | `/auth/login` | No | Authenticate and receive JWT |
| Auth | `POST` | `/auth/demo-login` | No | Seed (if needed) & login as demo user |
| Auth | `POST` | `/auth/demo-reset` | Bearer | Reset demo account to initial sample data |
| Auth | `GET` | `/auth/me` | Bearer | Get current authenticated user |
| Users | `POST` | `/users/onboarding` | Bearer | Save onboarding financial profile & seed starter accounts |
| Users | `PUT` | `/users/profile` | Bearer | Update user profile & inquiries |
| Dashboard | `GET` | `/dashboard` | Bearer | Fetch score overview, factors, metrics, alerts & previews |
| Accounts | `GET` | `/accounts` | Bearer | List credit accounts (supports `search`, `accountType`, `status`) |
| Accounts | `POST` | `/accounts` | Bearer | Create credit account & recalculate score/recommendations |
| Accounts | `PUT` | `/accounts/:id` | Bearer | Update credit account & recalculate |
| Accounts | `DELETE` | `/accounts/:id` | Bearer | Delete credit account & recalculate |
| Payments | `GET` | `/payments` | Bearer | List payments with computed `effectiveStatus` & counts |
| Payments | `POST` | `/payments` | Bearer | Create payment reminder |
| Payments | `PATCH` | `/payments/:id/pay` | Bearer | Mark payment as paid & recalculate |
| Payments | `PUT` | `/payments/:id` | Bearer | Update payment details |
| Payments | `DELETE` | `/payments/:id` | Bearer | Delete payment |
| Analysis | `GET` | `/analysis` | Bearer | Fetch transparent factor scores & configurable weights |
| Analysis | `PUT` | `/analysis/weights` | Bearer | Update illustrative factor weights (must total 100%) |
| Analysis | `PUT` | `/analysis/inquiries` | Bearer | Update recent credit inquiry count |
| Recommendations | `GET` | `/recommendations` | Bearer | List personalized recommendations |
| Recommendations | `POST` | `/recommendations/refresh` | Bearer | Re-run recommendation engine |
| Recommendations | `PATCH` | `/recommendations/:id` | Bearer | Update status (`pending`, `in_progress`, `completed`) |
| Progress | `GET` | `/progress` | Bearer | Fetch recorded history, projections & unlocked milestones |
| Report | `GET` | `/report` | Bearer | Fetch structured educational credit report JSON |
| Report | `GET` | `/report/pdf` | Bearer | Download generated PDF educational credit report |

---

## Deploying to Vercel

CreditBoost is preconfigured for **single-project Vercel deployment** (root `vercel.json` + `/api/index.js` serverless backend + `frontend/dist` static SPA), and also includes `frontend/vercel.json` and `backend/vercel.json` if you prefer deploying them as separate Vercel projects.

### Recommended: Single-Project Vercel Deployment

1. **Create a MongoDB Atlas cluster** (free M0 tier works) and allow Vercel network access (`0.0.0.0/0` in Atlas Network Access).
2. **Import the repository root** in Vercel (leave **Root Directory** empty / `.`).
3. **Add Environment Variables** in Vercel Project Settings → Environment Variables:
   - `MONGODB_URI`: Your MongoDB Atlas connection string (`mongodb+srv://...`)
   - `JWT_SECRET`: A strong random secret string
   - `JWT_EXPIRES_IN`: `7d`
   - `NODE_ENV`: `production`
   - `CLIENT_URL`: Your Vercel production URL (e.g. `https://your-app.vercel.app`)
4. **Deploy** — Vercel will install `backend` and `frontend`, build `frontend/dist`, serve `/api/*` via `api/index.js`, and handle React Router SPA routes automatically.
