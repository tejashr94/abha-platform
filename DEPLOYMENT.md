# Production Deployment Guide – ABHA Integrated Platform

This document describes how to deploy the **One Nation One Health Record (ABHA)** application to production on **Vercel** or any cloud container environment.

---

## 1. Environment Variables Configuration

Set these environment variables in your deployment dashboard (e.g. Vercel Project Settings &rarr; Environment Variables):

| Variable Name | Environment | Description | Example Value |
|---|---|---|---|
| `DATABASE_URL` | Production | Connection string for your managed database | `postgresql://user:pass@ep-cool-db.us-east-2.aws.neon.tech/neondb?sslmode=require` |
| `SESSION_SECRET` | Production | High-entropy 32+ byte string used for HMAC session cookie signing | `openssl rand -hex 32` |
| `NEXT_PUBLIC_APP_URL` | Production | Canonical public URL used by metadata, sitemap, and robots.txt | `https://abha.gov.in` |
| `NODE_ENV` | Production | Node runtime environment | `production` |

---

## 2. Production Database Migration (SQLite &rarr; PostgreSQL / MySQL)

For local development, the application uses local file-based SQLite (`file:./dev.db`). For serverless and multi-instance cloud deployments (like Vercel, AWS ECS, or Google Cloud Run), switch the Prisma datasource to **PostgreSQL** (e.g., Neon, Supabase, AWS Aurora):

### Step A: Update `prisma/schema.prisma`
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

### Step B: Create PostgreSQL Migration
```bash
npx prisma migrate dev --name init_postgres
```

### Step C: Build Command for Vercel
In `vercel.json` or your Vercel Project Build Command:
```json
{
  "buildCommand": "npx prisma generate && next build"
}
```

---

## 3. Deployment Steps to Vercel

### Option 1: Git Integration (Recommended)
1. Push this repository to GitHub/GitLab.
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
