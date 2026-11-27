# One Nation One Health Record – ABHA Integrated Platform

A unified national health-record portal built with **Next.js (App Router)**, **React (Pure JavaScript / JSX)**, **Tailwind CSS**, **Prisma (SQLite/PostgreSQL)**, **Zod**, **Zustand**, and **TanStack React Query**.

---

## 1. Architecture & Component Organization

```text
├── DEPLOYMENT.md             # Vercel deployment & database migration guide
├── jsconfig.json             # JS path alias configuration (@/*)
├── next.config.mjs           # Next.js config with comprehensive Security Headers & Turbopack
├── package.json              # Scripts (dev, build, start, lint, test, db:migrate, db:seed)
├── prisma/
│   ├── schema.prisma         # Models: User, PatientProfile, DoctorProfile, Institution, HealthRecord, Consent, AuditLog
│   ├── seed.js               # Database seeder (5 patients, 3 doctors, 2 pharmacy, 2 lab, 1 admin, 20 records)
│   └── migrations/           # SQLite / PostgreSQL migration versions
├── public/
│   ├── images/emblem.svg     # National digital health insignia icon (rendered with next/image)
│   └── uploads/              # Multipart diagnostic report attachments (PDF, JPEG, PNG, WebP)
├── src/
│   ├── app/
│   │   ├── (auth)/login/     # Login page with Patient ABHA & Institutional Staff tabs
│   │   ├── (public)/         # SSG & ISR public pages: /, /about, /institutions, /unauthorized
│   │   ├── [locale]/         # Route-based i18n (/en and /hi) using simple dictionary
│   │   ├── admin/            # Admin portal: System stats, institutions modal, user management, audit logs
│   │   ├── doctor/           # Doctor console: Patient lookup, consent request flow
│   │   │   └── patients/[abhaNumber]/  # Nested layout + tabs: Overview, Records, Prescriptions
│   │   ├── lab/              # Diagnostic lab hub: File upload form & published history table
│   │   ├── patient/          # Patient locker: Dashboard overview
│   │   │   ├── records/      # Filterable records list with useRecordFilters
│   │   │   │   ├── @modal/   # Parallel route slot with (.)[id] intercepting modal dialog
│   │   │   │   └── [id]/     # Direct full-page record inspector (SSR)
│   │   │   ├── consents/     # Consent manager with React Query Optimistic UI updates
│   │   │   └── access-log/   # Personal access audit trail (who viewed my health data)
│   │   ├── api/
│   │   │   ├── health/       # Edge Runtime liveness probe (/api/health)
│   │   │   └── ...           # REST APIs: records, patients, consents, institutions, audit-logs, users
│   │   ├── robots.js         # Metadata API: Dynamic robots.txt
│   │   └── sitemap.js        # Metadata API: Dynamic sitemap.xml
│   ├── components/
│   │   ├── Providers.jsx     # QueryClientProvider & Session/UserContext Provider
│   │   ├── Navbar.jsx        # Navigation header with next/image insignia & role profile
│   │   ├── Sidebar.jsx       # Dynamic role workspace navigation (connected to Zustand)
│   │   └── ui/               # Reusable UI: DataTable, StatCard, FormField, Modal, Badge, ToastContainer
│   ├── dictionaries/         # English & Hindi translation dictionaries
│   ├── features/             # Domain modules: auth, patient, doctor, pharmacy, lab, admin, records
│   ├── hooks/                # Custom hooks: useRecordFilters.js, useNavigationState.js
│   ├── lib/                  # Utilities: prisma.js, session.js, rbac.js, api-helpers.js, logger.js, uiStore.js
│   └── proxy.js              # Next.js Root Proxy (RBAC session validation & redirects)
└── tests/
    └── platform.test.js      # Unit tests (RBAC, Zod schemas, consent expiry logic)
```

---

## 2. Text-Based Data-Flow Diagram

```text
[ Citizen / Healthcare Staff ]
           │
           ▼
   [ Next.js Proxy (src/proxy.js) ]
     ├─ Validates HMAC-SHA256 Signed "abha_session" Cookie
     ├─ Unauthenticated Protected Route  ──> Redirect to /login?next=...
     └─ Role Mismatch (e.g. Doctor in /admin) ──> Redirect to /unauthorized
           │
           ▼
   [ Next.js App Router Layer ]
     ├─ Server Components (SSR / SSG / ISR) ──> Fetch directly from Prisma ORM
     └─ Client Components (CSR / Forms)
           ├─ Controlled Form State (useState, Zod SafeParse client validation)
           ├─ Global UI State (Zustand: Toasts, Sidebar, Doctor Active Patient)
           ├─ Global Auth State (Context API: UserContext via Providers.jsx)
           └─ Server State & Optimistic Mutations (TanStack React Query)
                   │
                   ▼
       [ Server Actions / REST API Route Handlers ]
           ├─ RBAC Verification: can(role, action)
           ├─ Consent Verification (Doctor & Pharmacy records gated)
           ├─ Rate Limiting / Attempt Limiter (Anti-brute force sliding window)
           ├─ Server Zod Schema Validation
           ├─ Structured Audit Logging (AuditLog table + logger.js)
           └─ revalidatePath() for immediate cache synchronization
                   │
                   ▼
         [ SQLite / PostgreSQL Database ]
```

---

## 3. State Management Architecture Comparison

| State Category | Technology Used | Scope & Location | Why Chosen Here |
|---|---|---|---|
| **Local State** | `useState`, `useReducer` | Single component or parent-child tree (e.g. search term, modal visibility, controlled inputs) | Zero overhead, automatically discarded when component unmounts; avoids polluting global state with ephemeral form data. |
| **Global Client State** | **Context API** (`UserContext`) | Session & logged-in user profile injected at layout root | Stable, read-often user identity accessible via `useUser()` without prop drilling. |
| **Global Client State** | **Zustand** (`useUIStore`) | Cross-cutting UI: Notification Toasts, mobile sidebar open/closed, doctor's selected active patient | Lightweight, selector-based subscriptions prevent unnecessary re-render cascades across sibling components. |
| **Server State** | **TanStack React Query** | Asynchronous server data: Patient Consent Ledger (`/api/consents`), Admin tables | Automatic caching, stale-while-revalidate, background refetching, and instant **Optimistic UI Updates** with automatic rollback on error. |

---

## 4. Rendering Strategies Matrix

| Page Route | Strategy | Rationale & Configuration |
|---|---|---|
| `/` (Landing) | **SSG** | Public informational page pre-rendered at build time for instant CDN response. |
| `/[locale]` (`/en`, `/hi`) | **SSG** | Route-based internationalization pre-rendered with `generateStaticParams`. |
| `/about` | **SSG** | National digital health guide; pre-rendered at build time. |
| `/institutions` | **ISR** | Public directory of hospitals & labs. Cached statically with `export const revalidate = 60` for background updates. |
| `/login` | **SSG** | Static authentication form shell with client-side tab switching and Server Actions. |
| `/patient` | **SSR** | Real-time longitudinal health locker querying database on every request. |
| `/patient/records` | **SSR + Parallel & Intercepting** | Server-rendered records list. In-app clicks intercept via `@modal/(.)[id]` modal dialog; direct URL access opens full-page SSR. |
| `/patient/records/[id]` | **SSR** | Direct full-page record view showing author, clinical summary, and attachments. |
| `/patient/consents` | **CSR with React Query** | Interactive consent ledger with instant **Optimistic UI Updates** (`onMutate` cache updates). |
| `/patient/access-log` | **SSR** | Dynamic compliance audit trail showing healthcare providers who viewed the patient's data. |
| `/doctor` | **SSR** | Verification of medical registration credentials, patient lookup, and consented patient directory. |
| `/doctor/patients/[abhaNumber]` | **SSR + Nested Layout** | Nested layout verifying active consent ("Consent Required" gate if unauthorized). Sub-tabs: Overview, Records, Prescriptions. |
| `/pharmacy` | **SSR** | Real-time prescription queue with live medicine dispensation action. |
| `/lab` | **SSR** | Diagnostic hub with multipart file uploads and published report history. |
| `/admin` | **Hybrid SSR + React Query** | Server-rendered KPI stats cards combined with client-side React Query tables for institutions, users, and audit logs. |
| `/api/health` | **Edge Runtime** | Lightweight health check deployed to global edge PoPs with sub-millisecond TTFB. |

---

## 5. Syllabus Units to Code Implementation Mapping

| React & Next.js Concept | Implementation Location in Project |
|---|---|
| **Functional Components & Props Composition** | `src/components/ui/{DataTable, StatCard, FormField, Modal, Badge, ToastContainer}.jsx` |
| **Conditional Rendering** | Consent required banner in `/doctor/patients/[abhaNumber]/layout.jsx`; role badges, status indicators |
| **Lifting State Up** | Filter bar & record list in `RecordFilterList.jsx`; modal states |
| **React Hooks (`useState`, `useEffect`, `useContext`, `useMemo`, `useCallback`)** | Custom hook `useRecordFilters.js` (`useMemo`, `useCallback`, `useState`); `UserContext` (`useContext`) |
| **Controlled Forms & Client-Side Zod Validation** | `PatientSearchForm.jsx` validates 14-digit ABHA input using `abhaNumberField.safeParse()` |
| **Server State & Optimistic UI (React Query)** | `ConsentsManagerClient.jsx` (`useQuery`, `useMutation` with `onMutate` cache flip & rollback) |
| **Global Client State (Zustand)** | `src/lib/uiStore.js`: toasts, sidebar toggle, doctor active patient context |
| **Server Components vs Client Components** | Explicit `"use client"` directives on interactive widgets; Server Components on data-fetching pages |
| **Server-Side Data Fetching (SSR)** | Direct async Prisma queries in `/patient/page.jsx`, `/doctor/page.jsx`, `/pharmacy/page.jsx` |
| **Dynamic Routes** | `/patient/records/[id]`, `/doctor/patients/[abhaNumber]` |
| **Nested Routes & Layouts** | `/doctor/patients/[abhaNumber]/layout.jsx` with tabs (Overview, Records, Prescriptions) |
| **Parallel & Intercepting Routes** | `src/app/patient/records/@modal/(.)[id]/page.jsx` with `default.jsx` and `layout.jsx` |
| **Metadata API (`metadata` & `generateMetadata`)** | Static metadata in `src/app/layout.jsx`; dynamic `generateMetadata` in `records/[id]` & `patients/[abhaNumber]` |
| **Next/Image & Next/Dynamic** | `<Image src="/images/emblem.svg" priority />` in `Navbar.jsx`; `Suspense` streaming on heavy clients |
| **Internationalization (i18n)** | `src/dictionaries/{index,en,hi}.js` and route-based `src/app/[locale]/page.jsx` |
| **Edge Runtime** | `src/app/api/health/route.js` with `export const runtime = "edge"` |
| **Security Headers & Rate Limiting** | `next.config.mjs` (CSP, HSTS, X-Frame-Options); sliding-window limiter in `src/features/auth/actions.js` |
| **Root Proxy (Middleware Convention)** | `src/proxy.js` validates signed session cookie and enforces RBAC redirects |
| **Unit Testing** | `tests/platform.test.js` using Node.js native test runner (`node:test`, `node:assert/strict`) |

---

## 6. Role-by-Role Feature Checklist

### 1. PATIENT (ABHA Identity: 14000000000001)
- [x] Login via 14-digit ABHA number + mock OTP `123456`.
- [x] View personal health locker with stats (records count, active/pending consents).
- [x] Filter health records by RecordType (Consultation, Prescription, Lab Report) and Facility.
- [x] Open records in an intercepted modal dialog or full-page SSR view.
- [x] Approve pending doctor consent requests with instant **Optimistic UI**.
- [x] Revoke active doctor consent grants with instant **Optimistic UI**.
- [x] Inspect complete access audit log showing every healthcare provider who viewed their data.

### 2. DOCTOR (dr.ananya@aiims.in / Abha@2026)
- [x] Login with institutional email + password.
- [x] Lookup patients by 14-digit ABHA number with client-side Zod validation.
- [x] Request patient data consent specifying duration (1-365 days).
- [x] Strict consent gate: viewing unapproved patient displays "Consent Required" gate.
- [x] Consented patient chart with nested tabs: Overview, Records, Prescriptions.
- [x] Create Consultation and Prescription records linked directly to patient's ABHA locker.

### 3. PHARMACY (pharm1@janaushadhi.in / Abha@2026)
- [x] Login with pharmacy credentials.
- [x] View live queue of prescriptions from participating institutions.
- [x] Search prescriptions by medication name or patient.
- [x] Mark pending prescriptions as **Dispensed** with audit log recording.

### 4. LAB (lab1@natdiag.in / Abha@2026)
- [x] Login with diagnostics lab credentials.
- [x] Upload lab reports with file attachments (PDF, JPEG, PNG, WebP ≤ 5MB) saved to `/public/uploads`.
- [x] Client-side & server-side file type and size validation.
- [x] View history of published lab reports with direct links to view attached files.

### 5. ADMIN (admin@abha.gov.in / Abha@2026)
- [x] Global platform KPI metrics (institutions, users, records, active consents).
- [x] Register new healthcare institutions via accessible modal form.
- [x] Manage platform user roles (Doctor, Pharmacy, Lab).
- [x] Search global immutable security audit logs with action filters.

---

## 7. Manual Test Checklist

1. **Patient Flow**:
   - Navigate to `/login` &rarr; select **Patient (ABHA)** tab.
   - Enter `14000000000001` and OTP `123456` &rarr; Click **Sign In with ABHA**.
   - Verify landing on `/patient`.
   - Click **My Health Records** (`/patient/records`) &rarr; test filtering by "Prescription".
   - Click a record &rarr; verify intercepting route modal opens without full page reload.
   - Navigate to **Consent Manager** (`/patient/consents`) &rarr; click "Approve (Optimistic)" &rarr; verify instant UI update.
   - Navigate to **Access Audit Log** (`/patient/access-log`) &rarr; verify logged provider entries.

2. **Doctor Consent Flow**:
   - Sign out &rarr; log in as `dr.ananya@aiims.in` / `Abha@2026`.
   - In search box, enter `14000000000003` (Rohan Das - consent is PENDING) &rarr; Click **Lookup**.
   - Verify page renders "Clinical Access Locked – Patient Consent Required".
   - In search box, enter `14000000000001` (Aarav Patel - consent is APPROVED) &rarr; Click **Lookup**.
   - Verify patient chart opens with tabs: Overview, Records, Prescriptions.
   - Add a consultation note &rarr; verify it appears in the patient's record ledger.

3. **Pharmacy Dispense Flow**:
   - Log in as `pharm1@janaushadhi.in` / `Abha@2026`.
   - Locate a prescription with "Pending Dispensation" &rarr; click **Dispense**.
   - Verify status transitions to "Dispensed".

4. **Lab Report Upload Flow**:
   - Log in as `lab1@natdiag.in` / `Abha@2026`.
   - Fill out patient ABHA `14000000000001`, title "CBC Panel", summary, and choose a PDF/image.
   - Click **Upload Report** &rarr; verify success message and appearance in history table.

5. **Admin Flow**:
   - Log in as `admin@abha.gov.in` / `Abha@2026`.
   - Verify system KPI stats cards.
   - Click **+ Register Institution** &rarr; submit modal form &rarr; verify new facility appears in table.
   - Switch to **Security Audit Trail** tab &rarr; search for `PATIENT_ABHA_LOGIN`.

---

## 8. Step-by-Step Run, Build & Test Commands

```bash
# 1. Install dependencies
npm install

# 2. Database migrations & seeding
npx prisma migrate dev --name init
npm run db:seed

# 3. Run unit test suite (RBAC, Zod schemas, consent expiry)
npm test

# 4. Run ESLint verification
npm run lint

# 5. Build for production (Next.js App Router + Turbopack)
npm run build

# 6. Run production server
npm run start
```
