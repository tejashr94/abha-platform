import { Suspense } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertCan } from "@/lib/rbac";
import { getSession } from "@/lib/session";
import { Badge, StatCard, SkeletonTable } from "@/components/ui";
import { AdminManagerClient } from "@/features/admin/AdminManagerClient";

/**
 * RENDERING STRATEGY: Dynamic Server-Side Rendering (SSR) for Stats + Client-Side Fetching (CSR) via React Query for Tables.
 * Wrapped in React Suspense for progressive streaming and lazy client initialization.
 */
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  assertCan(session.role, "audit:read");

  const [institutionCount, userCount, recordCount, consentCount] =
    await Promise.all([
      prisma.institution.count(),
      prisma.user.count(),
      prisma.healthRecord.count(),
      prisma.consent.count(),
    ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-purple-700">
            Platform Administration &middot; React Query + SSR Hybrid
          </span>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            National Health Platform Overview
          </h1>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            Central governance, institutional integration registry, and real-time security audit trails.
          </p>
        </div>
        <Badge tone="slate" className="text-xs py-1 px-3">
          Role: ADMIN
        </Badge>
      </div>

      {/* Global Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Institutions"
          value={institutionCount}
          description="Hospitals, pharmacies, & labs"
          tone="blue"
          icon="🏥"
        />
        <StatCard
          title="Registered Users"
          value={userCount}
          description="Patients, doctors, and staff"
          tone="teal"
          icon="👥"
        />
        <StatCard
          title="Health Records"
          value={recordCount}
          description="Securely stored in ABHA"
          tone="emerald"
          icon="📋"
        />
        <StatCard
          title="Consent Grants"
          value={consentCount}
          description="Patient authorization grants"
          tone="amber"
          icon="🛡️"
        />
      </div>

      {/* Interactive React Query Management Client */}
      <Suspense fallback={<SkeletonTable rows={6} cols={4} />}>
        <AdminManagerClient />
      </Suspense>
    </div>
  );
}
