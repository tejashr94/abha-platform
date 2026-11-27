import { redirect } from "next/navigation";
import { RecordType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { assertCan } from "@/lib/rbac";
import { getSession } from "@/lib/session";
import { Badge, Card, Table } from "@/components/ui";
import { UploadLabReportForm } from "./UploadLabReportForm";
export async function LabDashboard() {
    const session = await getSession();
    if (!session)
        redirect("/login");
    assertCan(session.role, "record:create:lab_report");
    const user = await prisma.user.findUnique({
        where: { id: session.userId },
        include: { institution: true },
    });
    const reports = await prisma.healthRecord.findMany({
        where: { type: RecordType.LAB_REPORT },
        include: {
            patient: { include: { user: { select: { name: true } } } },
            institution: true,
        },
        orderBy: { createdAt: "desc" },
        take: 20,
    });
    const columns = [
        {
            key: "patient",
            header: "Patient",
            render: (r) => (<div>
          <p className="font-medium text-slate-900">{r.patient.user.name}</p>
          <p className="text-xs text-slate-500">ABHA: {r.patient.abhaNumber}</p>
        </div>),
        },
        {
            key: "title",
            header: "Report Title",
            render: (r) => r.title,
        },
        {
            key: "file",
            header: "File",
            render: (r) => r.fileUrl ? (<a href={r.fileUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-medium text-teal-700 underline hover:text-teal-900">
            View Report
          </a>) : (<span className="text-xs text-slate-400">No file</span>),
        },
        {
            key: "date",
            header: "Published",
            render: (r) => r.createdAt.toISOString().slice(0, 10),
        },
    ];
    return (<div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Diagnostics Lab Hub
          </h1>
          <p className="text-sm text-slate-600">
            {user?.name} &middot; {user?.institution?.name ?? "Registered Lab"}
          </p>
        </div>
        <Badge tone="amber">LAB</Badge>
      </div>

      <UploadLabReportForm />

      <Card id="reports" title="Published Lab Reports" subtitle="Diagnostic reports synced to patient ABHA health lockers">
        <Table columns={columns} data={reports} getRowKey={(r) => r.id}/>
      </Card>
    </div>);
}
