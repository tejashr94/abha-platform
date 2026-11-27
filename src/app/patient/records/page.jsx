import { Suspense } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertCan } from "@/lib/rbac";
import { getSession } from "@/lib/session";
import { RecordFilterList } from "@/features/records/RecordFilterList";
import { Badge, SkeletonCard } from "@/components/ui";

/**
 * RENDERING STRATEGY: Dynamic Server-Side Rendering (SSR)
 * WHY: Health records are sensitive personal data fetched directly from the database
 * on every request to ensure strict authorization and fresh record sync.
 */
export const dynamic = "force-dynamic";

export default async function PatientRecordsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  assertCan(session.role, "record:read:own");

  const patient = await prisma.patientProfile.findUnique({
    where: { userId: session.userId },
    include: {
      records: {
        include: {
          institution: true,
          createdBy: { select: { name: true, role: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!patient) redirect("/login");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Health Locker &middot; Parallel & Intercepting Routes Enabled
          </span>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            My Health Records
          </h1>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            Filter and inspect all consultations, prescriptions, and diagnostic lab reports.
          </p>
        </div>
        <Badge tone="teal">ABHA: {patient.abhaNumber}</Badge>
      </div>

      <Suspense
        fallback={
          <div className="grid gap-3 sm:grid-cols-2">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        }
      >
        <RecordFilterList initialRecords={patient.records} />
      </Suspense>
    </div>
  );
}
