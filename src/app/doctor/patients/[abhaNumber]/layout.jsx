import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { assertCan } from "@/lib/rbac";
import { getSession } from "@/lib/session";
import { Badge, Card } from "@/components/ui";
import { RequestConsentForm } from "@/features/doctor/RequestConsentForm";

/**
 * NESTED LAYOUT: /doctor/patients/[abhaNumber]/layout.jsx
 * Enforces consent checking and provides tab navigation across:
 * - Overview (`/doctor/patients/[abhaNumber]`)
 * - Records (`/doctor/patients/[abhaNumber]/records`)
 * - Prescriptions (`/doctor/patients/[abhaNumber]/prescriptions`)
 */
export default async function PatientClinicalLayout({ children, params }) {
  const session = await getSession();
  if (!session) redirect("/login");
  assertCan(session.role, "record:read:consented");

  const { abhaNumber } = await params;

  const patient = await prisma.patientProfile.findUnique({
    where: { abhaNumber },
    include: {
      user: { select: { name: true } },
    },
  });

  if (!patient) {
    return (
      <div className="space-y-4">
        <Link href="/doctor" className="text-xs font-semibold text-sky-700">
          &larr; Back to Doctor Console
        </Link>
        <Card title="Patient Not Found">
          <p className="text-xs text-slate-600">
            No patient registered with ABHA number <code>{abhaNumber}</code>.
          </p>
        </Card>
      </div>
    );
  }

  const doctorProfile = await prisma.doctorProfile.findUnique({
    where: { userId: session.userId },
  });

  const consent = doctorProfile
    ? await prisma.consent.findFirst({
        where: {
          patientId: patient.id,
          doctorId: doctorProfile.id,
          status: "APPROVED",
          expiresAt: { gt: new Date() },
        },
      })
    : null;

  // Log audit entry for reading/inspecting patient profile
  await prisma.auditLog.create({
    data: {
      actorId: session.userId,
      action: consent ? "DOCTOR_PATIENT_CHART_OPENED" : "DOCTOR_PATIENT_CHART_LOCKED",
      targetPatientId: patient.id,
    },
  });

  const basePath = `/doctor/patients/${abhaNumber}`;

  return (
    <div className="space-y-6">
      {/* Back button & Patient Banner */}
      <div className="flex items-center justify-between">
        <Link
          href="/doctor"
          className="text-xs font-semibold text-sky-700 hover:text-sky-900"
        >
          &larr; Return to Clinical Console
        </Link>
        <span className="text-xs font-semibold text-slate-500">
          Nested Clinical Layout
        </span>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
                {patient.user.name}
              </h1>
              {consent ? (
                <Badge tone="green">Consent Approved</Badge>
              ) : (
                <Badge tone="red">Consent Required</Badge>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              ABHA: <strong>{patient.abhaNumber}</strong> &middot; Address:{" "}
              <strong>{patient.abhaAddress}</strong> &middot; DOB:{" "}
              {patient.dob.toISOString().slice(0, 10)} &middot; Gender:{" "}
              {patient.gender} &middot; Blood: {patient.bloodGroup}
            </p>
          </div>
          {consent ? (
            <span className="text-xs text-slate-500">
              Consent expires:{" "}
              <strong className="text-emerald-700">
                {new Date(consent.expiresAt).toLocaleDateString()}
              </strong>
            </span>
          ) : null}
        </div>

        {/* Tab Navigation */}
        {consent ? (
          <nav
            aria-label="Patient chart tabs"
            className="mt-6 flex border-b border-slate-200 text-xs font-semibold"
          >
            <Link
              href={basePath}
              className="border-b-2 border-sky-600 px-4 py-2 text-sky-700"
            >
              Overview & Entry
            </Link>
            <Link
              href={`${basePath}/records`}
              className="border-b-2 border-transparent px-4 py-2 text-slate-600 hover:border-slate-300 hover:text-slate-900"
            >
              Consultations & Labs
            </Link>
            <Link
              href={`${basePath}/prescriptions`}
              className="border-b-2 border-transparent px-4 py-2 text-slate-600 hover:border-slate-300 hover:text-slate-900"
            >
              Prescriptions
            </Link>
          </nav>
        ) : null}
      </div>

      {/* If No Consent: Show Clear "Consent Required" gate */}
      {!consent ? (
        <Card
          title="Clinical Access Locked – Patient Consent Required"
          subtitle="In compliance with ABDM privacy rules, patient records remain encrypted and inaccessible until an active consent grant exists."
        >
          <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-6 text-center">
            <span className="text-3xl">🔒</span>
            <h3 className="mt-2 text-sm font-bold text-rose-900">
              No Active Patient Consent Found
            </h3>
            <p className="mx-auto mt-1 max-w-md text-xs text-rose-700">
              The patient has not granted your medical account permission to view their
              records, or the previous consent has expired. Please submit a consent request below.
            </p>
          </div>

          <div className="mt-6 max-w-md mx-auto">
            <RequestConsentForm />
          </div>
        </Card>
      ) : (
        children
      )}
    </div>
  );
}
