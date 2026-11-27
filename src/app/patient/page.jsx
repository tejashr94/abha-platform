import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { assertCan } from "@/lib/rbac";
import { getSession } from "@/lib/session";
import { StatCard, Card, Badge } from "@/components/ui";

/**
 * RENDERING STRATEGY: Dynamic Server-Side Rendering (SSR)
 * WHY: Patient dashboard displays private, highly sensitive longitudinal medical
 * history that must reflect real-time consent updates and fresh records upon each visit.
 */
export const dynamic = "force-dynamic";

export default async function PatientPage() {
  const session = await getSession();
  if (!session) redirect("/login");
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
        take: 5,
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
    return (
      <Card title="Patient Profile Not Found">
        <p className="text-sm text-slate-600">
          No ABHA profile is linked to this account.
        </p>
      </Card>
    );
  }

  const activeConsentsCount = patient.consents.filter(
    (c) => c.status === "APPROVED" && new Date(c.expiresAt) > new Date()
  ).length;

  const pendingConsentsCount = patient.consents.filter(
    (c) => c.status === "PENDING"
  ).length;

  const totalRecordsCount = await prisma.healthRecord.count({
    where: { patientId: patient.id },
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Digital Health Locker &middot; Server-Side Rendered (SSR)
          </span>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Welcome, {patient.user.name}
          </h1>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            ABHA Address: <strong className="text-slate-900">{patient.abhaAddress}</strong>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="teal" className="text-xs py-1 px-3">
            ABHA: {patient.abhaNumber}
          </Badge>
          <Link
            href="/patient/records"
            className="rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
          >
            Browse All Records &rarr;
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Health Records"
          value={totalRecordsCount}
          description="In your longitudinal locker"
          tone="teal"
          icon="📂"
        />
        <StatCard
          title="Active Consents"
          value={activeConsentsCount}
          description="Doctors currently authorized"
          tone="emerald"
          icon="🛡️"
        />
        <StatCard
          title="Pending Requests"
          value={pendingConsentsCount}
          description="Doctor access awaiting approval"
          tone={pendingConsentsCount > 0 ? "amber" : "slate"}
          icon="⏳"
        />
        <StatCard
          title="Blood Group"
          value={patient.bloodGroup}
          description={`Gender: ${patient.gender}`}
          tone="rose"
          icon="🩸"
        />
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/patient/records"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs hover:border-teal-600 transition-all block"
        >
          <h2 className="text-sm font-bold text-slate-900">
            Filter Health Records &rarr;
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Use the custom <code className="text-teal-700">useRecordFilters</code> hook to
            filter by Consultation, Prescription, and Diagnostic Lab Reports.
          </p>
        </Link>
        <Link
          href="/patient/consents"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs hover:border-teal-600 transition-all block"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Consent Manager (Optimistic UI) &rarr;
            </h2>
            {pendingConsentsCount > 0 ? (
              <Badge tone="amber">{pendingConsentsCount} Pending</Badge>
            ) : null}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Manage approvals with instant optimistic feedback powered by React Query.
          </p>
        </Link>
        <Link
          href="/patient/access-log"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs hover:border-teal-600 transition-all block"
        >
          <h2 className="text-sm font-bold text-slate-900">
            Access Audit Log &rarr;
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Transparently monitor hospitals, doctors, and labs that viewed your data.
          </p>
        </Link>
      </div>

      {/* Recent Records Snippet */}
      <Card
        title="Recent Medical Records"
        subtitle="Latest entries in your national health ledger"
        headerAction={
          <Link
            href="/patient/records"
            className="text-xs font-semibold text-teal-700 hover:text-teal-900"
          >
            View All ({totalRecordsCount}) &rarr;
          </Link>
        }
      >
        <div className="divide-y divide-slate-100">
          {patient.records.map((rec) => (
            <div
              key={rec.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Badge tone={rec.type === "PRESCRIPTION" ? "green" : rec.type === "LAB_REPORT" ? "amber" : "teal"}>
                    {rec.type}
                  </Badge>
                  <p className="text-sm font-bold text-slate-900">{rec.title}</p>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {rec.institution.name} &middot; {new Date(rec.createdAt).toISOString().slice(0, 10)}
                </p>
              </div>
              <Link
                href={`/patient/records/${rec.id}`}
                className="rounded-md border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Inspect Record
              </Link>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
