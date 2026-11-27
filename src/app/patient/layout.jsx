import { Suspense } from "react";
import { Role } from "@prisma/client";
import { RoleDashboardShell } from "@/components/RoleDashboardShell";
import { Spinner } from "@/components/ui";
export default function PatientLayout({ children }) {
    return (<Suspense fallback={<div className="flex min-h-screen items-center justify-center">
          <Spinner size="lg" label="Loading Patient Portal..."/>
        </div>}>
      <RoleDashboardShell requiredRole={Role.PATIENT}>
        {children}
      </RoleDashboardShell>
    </Suspense>);
}
