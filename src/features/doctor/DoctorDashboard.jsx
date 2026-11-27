import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertCan } from "@/lib/rbac";
import { getSession } from "@/lib/session";
import { getConsentedPatientRecords } from "@/features/records/queries";
import { Badge, Card } from "@/components/ui";
import { RequestConsentForm } from "./RequestConsentForm";
import { CreateRecordForm } from "./CreateRecordForm";
export async function DoctorDashboard() {
    const session = await getSession();
    if (!session)
        redirect("/login");
    assertCan(session.role, "record:read:consented");
    const doctor = await prisma.doctorProfile.findUnique({
        where: { userId: session.userId },
        include: {
            user: true,
            institution: true,
            consents: {
                include: {
                    patient: { include: { user: { select: { name: true } } } },
                },
                orderBy: { updatedAt: "desc" },
            },
        },
    });
    if (!doctor) {
        return (<Card title="Doctor Profile Not Found">
        <p className="text-sm text-slate-600">
          No medical registration profile is linked to this account.
        </p>
      </Card>);
    }
    const patientAccessChecks = await Promise.all(doctor.consents.map(async (consent) => {
        const access = await getConsentedPatientRecords(session.userId, session.role, consent.patientId);
        return { consent, access };
    }));
    return (<div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Doctor Clinical Console
          </h1>
          <p className="text-sm text-slate-600">
            {doctor.user.name} &middot; {doctor.specialization} &middot;{" "}
            {doctor.institution.name}
          </p>
        </div>
        <Badge tone="blue">Reg: {doctor.registrationNo}</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <RequestConsentForm />
        <CreateRecordForm defaultType="CONSULTATION"/>
      </div>

      <Card id="lookup" title="Consent-Gated Patient Records" subtitle="Records are unlocked strictly when an APPROVED, unexpired consent exists.">
        <div className="space-y-4">
          {patientAccessChecks.map(({ consent, access }) => (<div key={consent.id} className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {consent.patient.user.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    ABHA: {consent.patient.abhaNumber} &middot; Consent Status:{" "}
                    {consent.status}
                  </p>
                </div>
                {access.authorized ? (<Badge tone="green">
                    Authorized ({access.records.length} records)
                  </Badge>) : (<Badge tone="red">Access Blocked</Badge>)}
              </div>

              {access.authorized ? (<ul className="mt-3 space-y-2 border-t border-slate-200 pt-3 text-xs">
                  {access.records.slice(0, 5).map((rec) => (<li key={rec.id} className="flex justify-between gap-2">
                      <span className="font-medium text-slate-800">
                        [{rec.type}] {rec.title}
                      </span>
                      <span className="text-slate-500">
                        {rec.institution.name}
                      </span>
                    </li>))}
                </ul>) : (<p className="mt-2 text-xs text-rose-700">{access.reason}</p>)}
            </div>))}
        </div>
      </Card>
    </div>);
}
