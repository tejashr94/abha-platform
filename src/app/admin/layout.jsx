import { Suspense } from "react";
import { Role } from "@prisma/client";
import { RoleDashboardShell } from "@/components/RoleDashboardShell";
import { Spinner } from "@/components/ui";
export default function AdminLayout({ children }) {
    return (<Suspense fallback={<div className="flex min-h-screen items-center justify-center">
          <Spinner size="lg" label="Loading Admin Portal..."/>
        </div>}>
      <RoleDashboardShell requiredRole={Role.ADMIN}>
        {children}
      </RoleDashboardShell>
    </Suspense>);
}
