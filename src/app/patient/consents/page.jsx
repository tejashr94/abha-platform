import { Suspense } from "react";
import { Badge, SkeletonTable } from "@/components/ui";
import { ConsentsManagerClient } from "@/features/patient/ConsentsManagerClient";

/**
 * RENDERING STRATEGY: Client-Side Fetching with React Query (CSR)
 * WHY: Consents change dynamically based on patient interactive approvals and revoking.
 * Uses React Query for instant optimistic UI updates, cache management, and background refetch.
 */
export default function PatientConsentsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Client-Side State with React Query &middot; Optimistic UI Updates
          </span>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Consent Manager
          </h1>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            You hold complete control over which doctors can inspect your ABHA medical history.
          </p>
        </div>
        <Badge tone="emerald">Consent Ledger Active</Badge>
      </div>

      <Suspense fallback={<SkeletonTable rows={4} cols={4} />}>
        <ConsentsManagerClient />
      </Suspense>
    </div>
  );
}
