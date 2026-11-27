import { redirect } from "next/navigation";
import { RecordType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { assertCan } from "@/lib/rbac";
import { getSession } from "@/lib/session";
import { Badge, Card, Table } from "@/components/ui";
import { DispenseButton } from "./DispenseButton";
export async function PharmacyDashboard() {
    const session = await getSession();
    if (!session)
        redirect("/login");
    assertCan(session.role, "record:create:prescription");
    const user = await prisma.user.findUnique({
        where: { id: session.userId },
        include: { institution: true },
    });
    const prescriptions = await prisma.healthRecord.findMany({
        where: { type: RecordType.PRESCRIPTION },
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
            header: "Prescription",
            render: (r) => (<div>
          <p className="font-medium text-slate-900">{r.title}</p>
          <p className="text-xs text-slate-500">{r.summary}</p>
        </div>),
        },
        {
            key: "status",
            header: "Status",
            render: (r) => r.dispensedAt ? (<Badge tone="green">
            Dispensed {r.dispensedAt.toISOString().slice(0, 10)}
          </Badge>) : (<Badge tone="amber">Pending</Badge>),
        },
        {
            key: "action",
            header: "Action",
            render: (r) => r.dispensedAt ? (<span className="text-xs text-slate-400">Done</span>) : (<DispenseButton recordId={r.id}/>),
        },
    ];
    return (<div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Pharmacy Dispensing Desk
          </h1>
          <p className="text-sm text-slate-600">
            {user?.name} &middot; {user?.institution?.name ?? "Registered Pharmacy"}
          </p>
        </div>
        <Badge tone="green">PHARMACY</Badge>
      </div>

      <Card id="recent" title="Prescription Records" subtitle="Dispense pending prescriptions or review completed ones">
        <Table columns={columns} data={prescriptions} getRowKey={(r) => r.id}/>
      </Card>
    </div>);
}
