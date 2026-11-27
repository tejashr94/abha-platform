import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertCan } from "@/lib/rbac";
import { getSession } from "@/lib/session";
import { Badge, Card, Table } from "@/components/ui";
export async function AdminDashboard() {
    const session = await getSession();
    if (!session)
        redirect("/login");
    assertCan(session.role, "audit:read");
    const [institutionCount, userCount, recordCount, consentCount, auditLogs] = await Promise.all([
        prisma.institution.count(),
        prisma.user.count(),
        prisma.healthRecord.count(),
        prisma.consent.count(),
        prisma.auditLog.findMany({
            include: {
                actor: { select: { name: true, role: true } },
                targetPatient: { select: { abhaNumber: true } },
            },
            orderBy: { createdAt: "desc" },
            take: 12,
        }),
    ]);
    const auditColumns = [
        {
            key: "actor",
            header: "Actor",
            render: (log) => (<div className="flex items-center gap-2">
          <span className="font-medium text-slate-900">{log.actor.name}</span>
          <Badge tone="slate">{log.actor.role}</Badge>
        </div>),
        },
        {
            key: "action",
            header: "Action",
            render: (log) => (<code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-800">
          {log.action}
        </code>),
        },
        {
            key: "target",
            header: "Target ABHA",
            render: (log) => log.targetPatient?.abhaNumber ?? "—",
        },
        {
            key: "time",
            header: "Timestamp",
            render: (log) => log.createdAt.toISOString().replace("T", " ").slice(0, 19),
        },
    ];
    return (<div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Platform Administration
          </h1>
          <p className="text-sm text-slate-600">
            National health record network overview and security audit trail.
          </p>
        </div>
        <Badge tone="teal">ADMIN</Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card title="Institutions">
          <p className="text-2xl font-bold text-teal-700">{institutionCount}</p>
        </Card>
        <Card title="Registered Users">
          <p className="text-2xl font-bold text-sky-700">{userCount}</p>
        </Card>
        <Card title="Health Records">
          <p className="text-2xl font-bold text-emerald-700">{recordCount}</p>
        </Card>
        <Card title="Consent Grants">
          <p className="text-2xl font-bold text-amber-700">{consentCount}</p>
        </Card>
      </div>

      <Card id="audit" title="Security & Access Audit Logs" subtitle="Latest platform authentication and record access events">
        <Table columns={auditColumns} data={auditLogs} getRowKey={(log) => log.id}/>
      </Card>
    </div>);
}
