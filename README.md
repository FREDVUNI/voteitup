# VoteItUp

VoteItUp is a SaaS application designed to help schools run campaigns and voting processes seamlessly. A school registers, its admin creates campaigns and polls, adds voter (student) accounts, and voters log in to cast one vote per poll. It also includes a simple blog for campaign coverage and insights.

---

## Project Structure

This project is divided into three apps:

1. **Landing Page** (`landing/`)

   - A marketing site: features, pricing, how-it-works, and a contact form. Its "Login" / "Get started" links point at the dashboard app.

2. **Backend** (`backend/`)

   - Built with **NestJS**, **Prisma**, and **PostgreSQL**.
   - JWT auth, multi-tenant by school, role-based access (`SCHOOL_ADMIN`, `VOTER`).
   - Modules: auth, users (voters), campaigns, polls, votes, blog, contact.

3. **Dashboard** (`dashboard/`)
   - Built with **Next.js**.
   - Admins manage campaigns, polls, voters, and blog posts; voters log in to cast votes and read results.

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

- School registration (creates a `School` + its first `SCHOOL_ADMIN` user) and login, JWT-based.
- Admins create campaigns (draft/active/closed), add polls with options to a campaign, and add voter accounts.
- Voters log in and cast one vote per poll while its campaign is active (enforced in the database, not just the UI); results are shown as live percentages.
- A simple blog (admin-authored, publish/draft) and a public contact form, both scoped per school.

## Not yet built (by design, for a later pass)

- Email verification and password-reset flows.
- Public self-signup for voters (today, admins create voter accounts directly).
- Billing — the pricing page is informational; "Select Plan" leads to registration, not checkout.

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
