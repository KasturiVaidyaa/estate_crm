# Estate CRM — Complete Real Estate CRM Platform

> **By Glory Quick** | Designed and Developed by **GloryQuick IT Solutions**

Estate CRM is a full-stack, multi-tenant real estate CRM platform featuring a public marketing website modeled on the 11-page Estate CRM design system, JWT authentication with role-based access control (RBAC), and a complete 10-module authenticated CRM workspace backed by MongoDB & Mongoose.

---

## Tech Stack

### Frontend
- **React 18** + **TypeScript** (strict mode)
- **Vite**
- **Tailwind CSS** (custom purple, dark navy-indigo, white & light lavender palette)
- **React Router DOM**
- **Axios**
- **Recharts**
- **Lucide React**

### Backend
- **Node.js** + **Express.js** + **TypeScript** (strict mode)
- **MongoDB** & **Mongoose** (20 domain models)
- **JWT** authentication & **bcryptjs** password hashing
- **Zod** request validation, **Helmet** security headers, **express-rate-limit**, and **Audit Logs**

---

## Project Structure

```text
estate_crm/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment, DB connection, pricing config, RBAC permissions
│   │   ├── controllers/     # Auth, Public, Dashboard, Leads, Comms, FollowUps, Team, Analytics, Bookings, Finance, Reports, Settings
│   │   ├── middleware/      # JWT auth, permission guards, Zod validation, rate limiting, error handler
│   │   ├── models/          # 20 Mongoose schemas (Organization, User, Role, Permission, Lead, LeadSource, LeadActivity, Call, Message, FollowUp, AutomationRule, Team, Property, Booking, Income, Expense, Notification, DemoRequest, ContactEnquiry, AuditLog)
│   │   ├── routes/          # Express REST API routes
│   │   ├── services/        # Audit logging, automation engine, integration checks, seed service
│   │   ├── types/           # Strict TypeScript interfaces & permission keys
│   │   ├── validators/      # Zod schemas
│   │   ├── app.ts
│   │   ├── server.ts
│   │   └── seed.ts
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios client + error extractor
│   │   ├── components/      # Navbar, Footer, Logo, BookDemoModal, DashboardPreview, ExploreCrmTabs
│   │   ├── context/         # AuthContext with JWT persistence & permission helpers
│   │   ├── layouts/         # PublicLayout & CrmLayout (10-module sidebar)
│   │   ├── pages/           # Public (8 pages), Auth (4 pages), CRM Modules (10 pages)
│   │   ├── types/
│   │   └── utils/
│   ├── package.json
│   └── tsconfig.json
├── .env.example
├── .gitignore
├── PROJECT_PROGRESS.md
└── README.md
```

---

## Features & Modules

### Public Website & Authentication
1. **Home / Landing Page** (`/`) — Hero section, interactive Dashboard Preview, 6 Feature Cards, 5-tab interactive **Explore CRM In Action** showcase, 5 Role Cards, CTA sections, and Footer.
2. **Features** (`/features`)
3. **Solutions** (`/solutions`)
4. **Integrations** (`/integrations`)
5. **Pricing** (`/pricing`) — Served dynamically from `GET /api/public/pricing` (configurable via `PRICING_CONFIG_JSON`; defaults to configurable quote plans without hardcoded pricing).
6. **About Us** (`/about`)
7. **Contact Us** (`/contact`) — Persists enquiries to MongoDB (`POST /api/public/contact`).
8. **Book a Demo** (`/book-demo` & interactive modal) — Full IST slot scheduling (`POST /api/public/demo-requests`).
9. **Login** (`/login`), **Sign Up** (`/signup`), **Forgot Password** (`/forgot-password`), **Reset Password** (`/reset-password`).

### CRM Dashboard Modules (Post-Login Sidebar Order)
1. **Dashboard** (`/app/dashboard`)
2. **Lead Management** (`/app/leads`)
3. **Calling & Communication** (`/app/communications`)
4. **Follow-up Automation** (`/app/followups`)
5. **Team Management** (`/app/team`)
6. **Analytics** (`/app/analytics`)
7. **Booking Management** (`/app/bookings`)
8. **Income & Expenses** (`/app/finance`)
9. **Reports** (`/app/reports`) — Includes CSV exports for Leads, Sales/Bookings, Team Performance, Revenue, and Conversion.
10. **Settings** (`/app/settings`) — Profile, Password, Notification Preferences, Organization Settings, Security Settings, and Audit Logs.

---

## Role-Based Access Control (RBAC)

Five built-in roles enforced across both frontend guards and backend middleware:
- **Super Admin**
- **Sales Manager**
- **Sales Executive**
- **Marketer**
- **Telecaller**

Every CRM query and mutation is scoped by `organizationId` to ensure strict organization-level data isolation.

---

## Setup & Running Locally

### 1. Environment Variables
Copy `.env.example` to `.env` (or `backend/.env`) and update values as needed:
```bash
cp .env.example backend/.env
```
> **Note on MongoDB:** By default, the backend connects to `MONGODB_URI` (`mongodb://127.0.0.1:27017/estate_crm`). In non-production mode, if no local `mongod` service is reachable, the backend automatically starts `mongodb-memory-server` and seeds a demo workspace so you can evaluate the entire application immediately.

### 2. Install Dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

### 3. Run Development Servers
In terminal 1 (Backend on `http://localhost:5000`):
```bash
cd backend
npm run dev
```

In terminal 2 (Frontend on `http://localhost:5173`):
```bash
cd frontend
npm run dev
```

### 4. Demo Workspace Credentials
In development, a sample organization (**Skyline Estates Pvt Ltd**) is seeded automatically (or manually via `cd backend && npm run seed`):
- **Super Admin:** `priya@skylineestates.demo` / `Estate@123`
- **Sales Manager:** `ananya@skylineestates.demo` / `Estate@123`
- **Sales Executive:** `rohan@skylineestates.demo` / `Estate@123`
- **Marketer:** `meera@skylineestates.demo` / `Estate@123`
- **Telecaller:** `dev@skylineestates.demo` / `Estate@123`

---

## External Integrations & Required Credentials

Estate CRM does **not** fake external carrier delivery. Calling, WhatsApp messaging, and SMTP email notifications check for live environment credentials:

| Integration | Required Environment Variables | Behavior When Unconfigured |
| --- | --- | --- |
| **Telephony / Click-to-Call** | `TELEPHONY_PROVIDER`, `TELEPHONY_API_KEY`, `TELEPHONY_API_SECRET`, `TELEPHONY_FROM_NUMBER` | Calls are recorded locally in MongoDB `Call` & `LeadActivity` logs with status `Provider Not Configured`. |
| **WhatsApp Business Cloud API** | `WHATSAPP_API_URL`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN` | Messages are stored in MongoDB `Message` history with status `Provider Not Configured`. |
| **SMTP Email** | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Password reset tokens are safely returned in local development responses (`devResetToken`). |
| **Configurable Pricing** | `PRICING_CONFIG_JSON` | Displays configurable quote plans until custom JSON pricing tiers are published. |
