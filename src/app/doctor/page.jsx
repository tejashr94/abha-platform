import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { assertCan } from "@/lib/rbac";
import { getSession } from "@/lib/session";
import { Badge, Card, StatCard } from "@/components/ui";
import { PatientSearchForm } from "@/features/doctor/PatientSearchForm";
import { RequestConsentForm } from "@/features/doctor/RequestConsentForm";

/**
 * RENDERING STRATEGY: Dynamic Server-Side Rendering (SSR)
 * WHY: Doctor clinical console requires live verification of medical registration
 * credentials and dynamic retrieval of consented patient list.
 */
export const dynamic = "force-dynamic";

export default async function DoctorPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  assertCan(session.role, "record:read:consented");

  const doctor = await prisma.doctorProfile.findUnique({
    where: { userId: session.userId },
    include: {
      user: true,
      institution: true,
      consents: {
        include: {
          patient: {
            include: { user: { select: { name: true } } },
          },
        },
        orderBy: { updatedAt: "desc" },
      },
    },
  });

  if (!doctor) redirect("/login");

  const approvedConsents = doctor.consents.filter(
    (c) => c.status === "APPROVED" && new Date(c.expiresAt) > new Date()
  );

  const pendingConsents = doctor.consents.filter((c) => c.status === "PENDING");

  return (
    <div className="space-y-6">
      {/* Console Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-sky-700">
            Doctor Clinical Console &middot; Server-Side Rendered (SSR)
          </span>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            {doctor.user.name}
          </h1>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            {doctor.specialization} &middot; {doctor.institution.name} ({doctor.institution.city})
          </p>
        </div>
        <Badge tone="blue" className="text-xs py-1 px-3">
          Reg: {doctor.registrationNo}
        </Badge>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Consented Patients"
          value={approvedConsents.length}
          description="Active data access grants"
          tone="emerald"
          icon="✅"
        />
        <StatCard
          title="Pending Requests"
          value={pendingConsents.length}
          description="Awaiting patient OTP / approval"
          tone="amber"
          icon="⏳"
        />
        <StatCard
          title="Hospital Facility"
          value={doctor.institution.city}
          description={doctor.institution.name}
          tone="blue"
          icon="🏥"
        />
      </div>

      {/* Search & Consent Request Flow */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          title="Find Patient & Access Records"
          subtitle="Search by 14-digit ABHA identity with client-side Zod validation"
        >
          <PatientSearchForm />
        </Card>

        <RequestConsentForm />
      </div>

      {/* Consented Patients Directory */}
      <Card
        id="consented"
        title="Consented Patients Directory"
        subtitle="Patients who have actively approved your clinical access"
      >
        {doctor.consents.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500">
            No patient consents requested yet. Use the lookup or consent form above.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {doctor.consents.map((consent) => {
              const isApproved =
                consent.status === "APPROVED" &&
                new Date(consent.expiresAt) > new Date();

              return (
                <div
                  key={consent.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-slate-900">
                        {consent.patient.user.name}
                      </p>
                      <Badge tone={isApproved ? "green" : consent.status === "PENDING" ? "amber" : "red"}>
                        {isApproved ? "CONSENT ACTIVE" : consent.status}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-slate-500">
                      ABHA: {consent.patient.abhaNumber} &middot; Valid until:{" "}
                      {new Date(consent.expiresAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Link
                    href={`/doctor/patients/${consent.patient.abhaNumber}`}
                    className={`rounded-lg px-3 py-1.5 font-semibold text-xs transition-colors ${
                      isApproved
                        ? "bg-sky-700 text-white hover:bg-sky-800"
                        : "border border-slate-300 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {isApproved ? "Open Clinical Chart &rarr;" : "View Patient Status"}
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
