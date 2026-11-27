import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertCan } from "@/lib/rbac";
import { getSession } from "@/lib/session";
import { Badge, Card, DataTable } from "@/components/ui";

/**
 * RENDERING STRATEGY: Dynamic Server-Side Rendering (SSR)
 * WHY: Personal security audit logs must be queried fresh on every request to show
 * exactly who accessed or requested access to the patient's records.
 */
export const dynamic = "force-dynamic";

export default async function AccessLogPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  assertCan(session.role, "record:read:own");

  const patient = await prisma.patientProfile.findUnique({
    where: { userId: session.userId },
  });

  if (!patient) redirect("/login");

  const logs = await prisma.auditLog.findMany({
    where: {
      targetPatientId: patient.id,
      actorId: { not: session.userId },
    },
    include: {
      actor: { select: { name: true, role: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const columns = [
    {
      key: "actor",
      header: "Accessor / Healthcare Provider",
      render: (log) => (
        <div>
          <p className="font-bold text-slate-900">{log.actor?.name}</p>
          <p className="text-[11px] text-slate-500">{log.actor?.email}</p>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (log) => <Badge tone="teal">{log.actor?.role}</Badge>,
    },
    {
      key: "action",
      header: "Action Logged",
      render: (log) => (
        <code className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-800">
          {log.action}
        </code>
      ),
    },
    {
      key: "time",
      header: "Timestamp",
      render: (log) =>
        new Date(log.createdAt).toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
          dateStyle: "medium",
          timeStyle: "short",
        }),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Security & Compliance &middot; Immutable Audit Trail (SSR)
          </span>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Access Audit Log
          </h1>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            Every clinical lookup, record query, and diagnostic fetch is immutably logged here.
          </p>
        </div>
        <Badge tone="teal">ABHA: {patient.abhaNumber}</Badge>
      </div>

      <Card
        title="Access History"
        subtitle="Transparently monitor all institutional interactions with your health data"
      >
        <DataTable
          columns={columns}
          data={logs}
          getRowKey={(log) => log.id}
          searchableKey="action"
          searchPlaceholder="Search logged action..."
          emptyTitle="No external access events"
          emptyMessage="No doctors, pharmacies, or labs have accessed your data yet."
        />
      </Card>
    </div>
  );
}
