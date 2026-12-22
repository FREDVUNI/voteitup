# VoteItUp

VoteItUp is a SaaS application designed to help schools run campaigns and voting processes seamlessly. A school registers, its admin creates campaigns and polls, adds voter (student) accounts, and voters log in to cast one vote per poll. It also includes a simple blog for campaign coverage and insights.

<p align="center">
  <img src="docs/landing-screenshot.png" alt="VoteItUp marketing site" width="48%" />
  <img src="docs/dashboard-screenshot.png" alt="VoteItUp admin dashboard" width="48%" />
</p>

---

## Demo Accounts

Once the backend, dashboard, and landing page are running locally (see setup below), you can sign in with:

| Role | Email | Password |
| --- | --- | --- |
| School Admin | `admin@greenvalley.edu` | `Demo1234!` |
| Voter | `voter1@greenvalley.edu` | `Demo1234!` |
| Super Admin (pricing) | `superadmin@voteitup.app` | `Demo1234!` |

These are seeded in a local dev database only — they don't exist anywhere else. The Super Admin role isn't tied to a school; it only manages the platform's pricing plans (`/dashboard/admin/pricing`), shown live on the landing page's pricing section.

---

## Project Structure

This project is divided into three apps:

1. **Landing Page** (`landing/`)

   - A marketing site: features, pricing, how-it-works, and a contact form. Its "Login" / "Get started" links point at the dashboard app.

2. **Backend** (`backend/`)

   - Built with **NestJS**, **Prisma**, and **PostgreSQL**.
   - JWT auth, multi-tenant by school, role-based access (`SUPER_ADMIN`, `SCHOOL_ADMIN`, `VOTER`).
   - Modules: auth, users (voters), campaigns, polls, votes, blog, contact, plans (pricing).

3. **Dashboard** (`dashboard/`)
   - Built with **Next.js**.
   - Admins manage campaigns, polls, voters, and blog posts; voters log in to cast votes and read results. A separate Super Admin role manages pricing plans only.

---

## Technologies Used

- **Next.js** + **Tailwind CSS** for the landing page and dashboard.
- **NestJS** + **Prisma** + **PostgreSQL** for the API.
- **Docker Compose** for a local Postgres instance.

---

## Installation and Setup

### Prerequisites

- Node.js v20+
- Docker (for the local Postgres database)

### 1. Start Postgres

From the repo root:

```bash
docker compose up -d
```

This starts Postgres on `localhost:5433` (not the default `5432`, to avoid clashing with any Postgres already running on your machine — see `docker-compose.yml` if you need to change it).

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env   # adjust if you changed the Postgres port/credentials
npx prisma migrate dev
npm run start:dev
```

Runs on `http://localhost:4000`, API under `/api`. Check `http://localhost:4000/api/health`.

Optional: create the one platform-level Super Admin account (for `/dashboard/admin/pricing`) by setting `SUPER_ADMIN_EMAIL`/`SUPER_ADMIN_PASSWORD` in `.env`, then:

```bash
npm run seed:super-admin
```

### 3. Dashboard

```bash
cd dashboard
npm install
cp .env.example .env.local
npm run dev
```

Runs on `http://localhost:3000`. Visit `/register` to create a school and admin account.

### 4. Landing page

```bash
cd landing
npm install
cp .env.example .env.local
npm run dev
```

Runs on `http://localhost:3001`.

---

## What's implemented

- School registration (creates a `School` + its first `SCHOOL_ADMIN` user) and login, JWT-based, with "remember me" and a password-reset flow (email link; falls back to a console-logged link if SMTP isn't configured).
- Admins create campaigns (draft/active/closed), add polls with options to a campaign, add voter accounts, and edit/delete campaigns, blog posts, and voters directly from each table.
- Voters log in and cast one vote per poll while its campaign is active (enforced in the database, not just the UI); results are shown as live bar charts, plus a privacy-safe Venn diagram of voter overlap between two polls (aggregate counts only — never which voter chose which option).
- A simple blog (admin-authored, publish/draft) and a public contact form, both scoped per school.
- A platform-level Super Admin role that manages pricing plans from the dashboard; the landing page's pricing section reads them live from the API.

## Not yet built (by design, for a later pass)

- Email verification for new accounts.
- Public self-signup for voters (today, admins create voter accounts directly).
- Billing — pricing is informational and super-admin-editable, but "Select Plan" leads to registration, not checkout.

---

## Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository.
2. Create a feature branch:

   ```bash
   git checkout -b feature/your-feature
   ```

3. Commit your changes:

   ```bash
   git commit -m "Add your message here"
   ```

4. Push to the branch:

   ```bash
   git push origin feature/your-feature
   ```

5. Open a pull request.

---
