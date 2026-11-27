# Production Deployment Guide – ABHA Integrated Platform

This document describes how the **One Nation One Health Record (ABHA)** application is connected to **Supabase PostgreSQL** and deployed to **Vercel**.

---

## 1. Live Repository & Infrastructure

- **GitHub Repository**: [https://github.com/tejashr94/abha-platform](https://github.com/tejashr94/abha-platform)
- **Database**: Supabase Hosted PostgreSQL (`aws-0-ap-northeast-2.pooler.supabase.com`)
- **Framework**: Next.js App Router (React 19, Tailwind CSS 4, TanStack Query, Zustand)

---

## 2. Environment Variables for Vercel

When importing the project into Vercel, configure these environment variables in **Project Settings &rarr; Environment Variables**:

| Variable Name | Environment | Value |
|---|---|---|
| `DATABASE_URL` | Production / Preview / Dev | `postgresql://postgres.masfyklttzysnywrkjvv:Rai%4016185520@aws-0-ap-northeast-2.pooler.supabase.com:6543/postgres?pgbouncer=true` |
| `DIRECT_URL` | Production / Preview / Dev | `postgresql://postgres.masfyklttzysnywrkjvv:Rai%4016185520@aws-0-ap-northeast-2.pooler.supabase.com:5432/postgres` |
| `SESSION_SECRET` | Production / Preview / Dev | `abha-one-nation-one-health-record-secret-key-2026` |
| `NEXT_PUBLIC_APP_URL` | Production / Preview / Dev | `https://abha-platform.vercel.app` |

> **Note on Password Encoding**: The password `Rai@16185520` contains an `@` sign, so it is URL-encoded as `Rai%4016185520` in the PostgreSQL connection string.

---

## 3. One-Click Vercel Deployment

Deploy directly by importing the GitHub repository:

1. Open [Vercel Dashboard - Import Project](https://vercel.com/new).
2. Select repository **`tejashr94/abha-platform`**.
3. Under **Environment Variables**, paste the 4 variables listed above.
4. Click **Deploy**. Vercel will run `postinstall: prisma generate` and `next build` automatically.
2. In Vercel, click **Add New Project** &rarr; Select your repository.
3. Configure the environment variables listed in Section 1.
4. Click **Deploy**. Vercel will automatically run `npm install`, compile the App Router static/dynamic pages, and deploy to their global Edge network.

### Option 2: Vercel CLI
```bash
# 1. Install Vercel CLI
npm install -g vercel

# 2. Link project
vercel link

# 3. Pull production environment variables
vercel env pull .env.production.local

# 4. Deploy production build
vercel --prod
```

---

## 4. Performance & Observability Monitoring

### Vercel Speed Insights & Analytics
1. Enable **Speed Insights** in the Vercel dashboard to measure **Real User Metrics (RUM)** and Core Web Vitals:
   - **LCP** (Largest Contentful Paint) &le; 2.5s
   - **FID / INP** (Interaction to Next Paint) &le; 200ms
   - **CLS** (Cumulative Layout Shift) &le; 0.1

### Liveness & Automated Health Probes
The platform provides a dedicated zero-cold-start Edge route:
- Endpoint: `GET /api/health`
- Runtime: **Next.js Edge Runtime**
- Use this URL for automated uptime monitors (DataDog, AWS Route53 Health Checks, Pingdom).

### Audit Trail Logging
All critical authorization actions, clinical record lookups, and session grants write structured JSON logs via `src/lib/logger.js`. In production, these stream to Vercel Log Drains or Datadog/CloudWatch.
