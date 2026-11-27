import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertCan } from "@/lib/rbac";
import { getSession } from "@/lib/session";
import { Badge, Card, Table } from "@/components/ui";
import { ApproveConsentButton, RevokeConsentButton } from "./ConsentButtons";
export async function PatientDashboard() {
    const session = await getSession();
    if (!session)
        redirect("/login");
    assertCan(session.role, "record:read:own");
    const patient = await prisma.patientProfile.findUnique({
        where: { userId: session.userId },
        include: {
            user: true,
            records: {
                include: {
                    institution: true,
                    createdBy: { select: { name: true } },
                },
                orderBy: { createdAt: "desc" },
            },
            consents: {
                include: {
                    doctor: {
                        include: {
                            user: { select: { name: true } },
                            institution: { select: { name: true } },
                        },
                    },
                },
                orderBy: { updatedAt: "desc" },
            },
        },
    });
    if (!patient) {
        return (<Card title="Patient Profile Not Found">
        <p className="text-sm text-slate-600">
          No ABHA profile is linked to this account.
        </p>
      </Card>);
    }
    // Fetch audit logs showing who accessed this patient's data
    const accessLogs = await prisma.auditLog.findMany({
        where: {
            targetPatientId: patient.id,
            actorId: { not: session.userId }, // exclude self
        },
        include: {
            actor: { select: { name: true, role: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 15,
    });
    const recordColumns = [
        {
            key: "type",
            header: "Type",
            render: (r) => <Badge tone="teal">{r.type}</Badge>,
        },
        {
            key: "title",
            header: "Title",
            render: (r) => (<div>
          <p className="font-medium text-slate-900">{r.title}</p>
          <p className="text-xs text-slate-500">{r.summary}</p>
        </div>),
        },
        {
            key: "institution",
            header: "Institution",
            render: (r) => r.institution.name,
        },
        {
            key: "date",
            header: "Date",
            render: (r) => r.createdAt.toISOString().slice(0, 10),
        },
    ];
    return (<div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Patient Health Locker
          </h1>
          <p className="text-sm text-slate-600">
            Welcome, {patient.user.name}. Manage your ABHA records and doctor consents.
          </p>
        </div>
        <Badge tone="teal">ABHA: {patient.abhaNumber}</Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card title="ABHA Identity">
          <p className="text-sm font-semibold text-slate-900">
            {patient.abhaAddress}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Gender: {patient.gender} &middot; Blood Group: {patient.bloodGroup}
          </p>
        </Card>
        <Card title="Health Records">
          <p className="text-2xl font-bold text-teal-700">
            {patient.records.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Across participating institutions
          </p>
        </Card>
        <Card title="Active Consents">
          <p className="text-2xl font-bold text-sky-700">
            {patient.consents.filter((c) => c.status === "APPROVED" && c.expiresAt > new Date()).length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Doctors currently authorized
          </p>
        </Card>
      </div>

      <Card title="My Health Records" subtitle="Consultations, prescriptions, and diagnostic lab reports">
        <Table columns={recordColumns} data={patient.records} getRowKey={(r) => r.id}/>
      </Card>

      <Card id="consents" title="Consent Ledger" subtitle="Approve pending requests or revoke active access">
        <ul className="divide-y divide-slate-100">
          {patient.consents.map((consent) => {
            const isExpired = consent.expiresAt <= new Date();
            const tone = consent.status === "APPROVED" && !isExpired
                ? "green"
                : consent.status === "PENDING"
                    ? "amber"
                    : "red";
            return (<li key={consent.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <div>
                  <p className="font-semibold text-slate-900">
                    {consent.doctor.user.name} ({consent.doctor.specialization})
                  </p>
                  <p className="text-xs text-slate-500">
                    {consent.doctor.institution.name} &middot; Expires{" "}
                    {consent.expiresAt.toISOString().slice(0, 10)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={tone}>
                    {isExpired && consent.status === "APPROVED"
                    ? "EXPIRED"
                    : consent.status}
                  </Badge>
                  {consent.status === "PENDING" ? (<>
                      <ApproveConsentButton consentId={consent.id}/>
                      <RevokeConsentButton consentId={consent.id}/>
                    </>) : null}
                  {consent.status === "APPROVED" && !isExpired ? (<RevokeConsentButton consentId={consent.id}/>) : null}
                </div>
              </li>);
        })}
        </ul>
      </Card>

      <Card title="Access Audit Trail" subtitle="Who has accessed or viewed your health data">
        {accessLogs.length === 0 ? (<p className="text-sm text-slate-500">No external access events recorded yet.</p>) : (<ul className="divide-y divide-slate-100 text-sm">
            {accessLogs.map((log) => (<li key={log.id} className="flex items-center justify-between py-2.5">
                <div>
                  <span className="font-medium text-slate-900">{log.actor.name}</span>
                  <Badge tone="slate" className="ml-2">{log.actor.role}</Badge>
                </div>
                <div className="text-right">
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-700">
                    {log.action}
                  </code>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {log.createdAt.toISOString().replace("T", " ").slice(0, 19)}
                  </p>
                </div>
              </li>))}
          </ul>)}
      </Card>
    </div>);
}
