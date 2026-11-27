import { prisma } from "@/lib/prisma";
import { Badge, Card, DataTable } from "@/components/ui";

/**
 * RENDERING STRATEGY: Dynamic Server-Side Rendering (SSR)
 * Records Tab: Displays full clinical consultation notes and diagnostic lab reports.
 */
export const dynamic = "force-dynamic";

export default async function PatientRecordsTab({ params }) {
  const { abhaNumber } = await params;

  const patient = await prisma.patientProfile.findUnique({
    where: { abhaNumber },
    include: {
      records: {
        where: {
          type: { in: ["CONSULTATION", "LAB_REPORT"] },
        },
        include: {
          institution: true,
          createdBy: { select: { name: true, role: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  const columns = [
    {
      key: "type",
      header: "Category",
      render: (r) => (
        <Badge tone={r.type === "LAB_REPORT" ? "amber" : "teal"}>
          {r.type}
        </Badge>
      ),
    },
    {
      key: "title",
      header: "Details",
      render: (r) => (
        <div>
          <p className="font-bold text-slate-900">{r.title}</p>
          <p className="mt-0.5 text-xs text-slate-600">{r.summary}</p>
          {r.fileUrl ? (
            <a
              href={r.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block text-[11px] font-semibold text-teal-700 hover:underline"
            >
              📎 View Diagnostic Attachment
            </a>
          ) : null}
        </div>
      ),
    },
    {
      key: "institution",
      header: "Facility",
      render: (r) => r.institution?.name,
    },
    {
      key: "author",
      header: "Author",
      render: (r) => `${r.createdBy?.name} (${r.createdBy?.role})`,
    },
    {
      key: "date",
      header: "Date",
      render: (r) => new Date(r.createdAt).toLocaleDateString(),
    },
  ];

  return (
    <Card
      title="Clinical Consultations & Diagnostics"
      subtitle="Authorized medical entries across participating hospitals & laboratories"
    >
      <DataTable
        columns={columns}
        data={patient?.records || []}
        getRowKey={(r) => r.id}
        searchableKey="title"
        searchPlaceholder="Filter records..."
        emptyTitle="No consultations or lab reports"
        emptyMessage="This patient has no recorded consultations or diagnostic reports."
      />
    </Card>
  );
}
