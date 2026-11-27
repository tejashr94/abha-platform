import { prisma } from "@/lib/prisma";
import { Badge, Card, StatCard } from "@/components/ui";
import { CreateRecordForm } from "@/features/doctor/CreateRecordForm";

/**
 * RENDERING STRATEGY: Dynamic Server-Side Rendering (SSR)
 * Overview tab: Patient summary, latest records preview, and Consultation/Prescription entry form.
 */
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { abhaNumber } = await params;
  return {
    title: `Clinical Chart – ABHA ${abhaNumber}`,
    description: `Patient clinical chart, consultation history, and prescription manager for ABHA ID ${abhaNumber}.`,
  };
}

export default async function PatientOverviewPage({ params }) {
  const { abhaNumber } = await params;

  const patient = await prisma.patientProfile.findUnique({
    where: { abhaNumber },
    include: {
      records: {
        include: {
          institution: true,
          createdBy: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  const consultationsCount = patient.records.filter(
    (r) => r.type === "CONSULTATION"
  ).length;
  const prescriptionsCount = patient.records.filter(
    (r) => r.type === "PRESCRIPTION"
  ).length;
  const labReportsCount = patient.records.filter(
    (r) => r.type === "LAB_REPORT"
  ).length;

  return (
    <div className="space-y-6">
      {/* Stats Breakdown */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Consultations"
          value={consultationsCount}
          description="Doctor clinical notes"
          tone="teal"
          icon="🩺"
        />
        <StatCard
          title="Prescriptions"
          value={prescriptionsCount}
          description="Active & past medications"
          tone="blue"
          icon="💊"
        />
        <StatCard
          title="Lab Reports"
          value={labReportsCount}
          description="Diagnostic pathology & scans"
          tone="amber"
          icon="🔬"
        />
      </div>

      {/* Add New Record Form */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <CreateRecordForm defaultType="CONSULTATION" />
        </div>

        {/* Latest Clinical Summary */}
        <Card
          title="Recent Longitudinal Summary"
          subtitle="Last 3 records added to patient's ABHA locker"
        >
          {patient.records.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500">
              No prior medical records logged for this patient.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {patient.records.slice(0, 3).map((rec) => (
                <div key={rec.id} className="py-3">
                  <div className="flex items-center justify-between">
                    <Badge tone={rec.type === "PRESCRIPTION" ? "green" : rec.type === "LAB_REPORT" ? "amber" : "teal"}>
                      {rec.type}
                    </Badge>
                    <span className="text-slate-500">
                      {new Date(rec.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="mt-1 font-bold text-slate-900">{rec.title}</p>
                  <p className="mt-0.5 text-slate-600 line-clamp-2">{rec.summary}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
