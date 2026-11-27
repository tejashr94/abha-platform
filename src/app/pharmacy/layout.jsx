import { Suspense } from "react";
import { Role } from "@prisma/client";
import { RoleDashboardShell } from "@/components/RoleDashboardShell";
import { Spinner } from "@/components/ui";
export default function PharmacyLayout({ children }) {
    return (<Suspense fallback={<div className="flex min-h-screen items-center justify-center">
          <Spinner size="lg" label="Loading Pharmacy Desk..."/>
        </div>}>
      <RoleDashboardShell requiredRole={Role.PHARMACY}>
        {children}
      </RoleDashboardShell>
    </Suspense>);
}
