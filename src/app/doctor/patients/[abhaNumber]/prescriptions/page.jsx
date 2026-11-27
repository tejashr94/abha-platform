import { prisma } from "@/lib/prisma";
import { Badge, Card, DataTable } from "@/components/ui";

/**
 * RENDERING STRATEGY: Dynamic Server-Side Rendering (SSR)
 * Prescriptions Tab: Medication chart showing all prescribed drugs, dosage instructions, and dispensing status.
 */
export const dynamic = "force-dynamic";

export default async function PatientPrescriptionsTab({ params }) {
  const { abhaNumber } = await params;

  const patient = await prisma.patientProfile.findUnique({
    where: { abhaNumber },
    include: {
      records: {
        where: { type: "PRESCRIPTION" },
        include: {
          institution: true,
          createdBy: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  const columns = [
    {
      key: "title",
      header: "Medication / Rx",
      render: (r) => (
        <div>
          <p className="font-bold text-slate-900">{r.title}</p>
          <p className="mt-0.5 text-xs text-slate-600">{r.summary}</p>
        </div>
      ),
    },
    {
      key: "pharmacy",
      header: "Issuing Institution",
      render: (r) => r.institution?.name,
    },
    {
      key: "prescriber",
      header: "Prescriber",
      render: (r) => r.createdBy?.name,
    },
    {
      key: "status",
      header: "Dispense Status",
      render: (r) =>
        r.dispensedAt ? (
          <Badge tone="green">
            Dispensed {new Date(r.dispensedAt).toLocaleDateString()}
          </Badge>
        ) : (
          <Badge tone="amber">Pending Dispensation</Badge>
        ),
    },
    {
      key: "date",
      header: "Prescribed On",
      render: (r) => new Date(r.createdAt).toLocaleDateString(),
    },
  ];

  return (
    <Card
      title="Patient Prescription & Medication History"
      subtitle="Prescriptions linked to ABHA profile and pharmacy dispensing status"
    >
      <DataTable
        columns={columns}
        data={patient?.records || []}
        getRowKey={(r) => r.id}
        searchableKey="title"
        searchPlaceholder="Filter prescriptions..."
        emptyTitle="No prescriptions recorded"
        emptyMessage="This patient has no active or historical prescriptions."
      />
    </Card>
  );
}
