import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertCan } from "@/lib/rbac";
import { getSession } from "@/lib/session";
import { Badge, Card, StatCard, DataTable } from "@/components/ui";
import { DispenseButton } from "@/features/pharmacy/DispenseButton";

/**
 * RENDERING STRATEGY: Dynamic Server-Side Rendering (SSR)
 * Pharmacy dispensing desk requires immediate live record updates as patients present their prescriptions.
 */
export const dynamic = "force-dynamic";

export default async function PharmacyPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  assertCan(session.role, "record:create:prescription");

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: { institution: true },
  });

  const prescriptions = await prisma.healthRecord.findMany({
    where: { type: "PRESCRIPTION" },
    include: {
      patient: { include: { user: { select: { name: true } } } },
      institution: true,
      createdBy: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const pendingCount = prescriptions.filter((p) => !p.dispensedAt).length;
  const dispensedCount = prescriptions.filter((p) => Boolean(p.dispensedAt)).length;

  const columns = [
    {
      key: "patient",
      header: "Patient (ABHA)",
      render: (r) => (
        <div>
          <p className="font-bold text-slate-900">{r.patient?.user?.name}</p>
          <p className="text-[11px] text-slate-500">
            ABHA: {r.patient?.abhaNumber}
          </p>
        </div>
      ),
    },
    {
      key: "title",
      header: "Medication Details",
      render: (r) => (
        <div>
          <p className="font-bold text-slate-900">{r.title}</p>
          <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">{r.summary}</p>
        </div>
      ),
    },
    {
      key: "prescriber",
      header: "Prescribing Doctor",
      render: (r) => r.createdBy?.name || "Attending Physician",
    },
    {
      key: "status",
      header: "Status",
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
      key: "action",
      header: "Action",
      render: (r) =>
        r.dispensedAt ? (
          <span className="text-xs font-semibold text-emerald-700">✓ Completed</span>
        ) : (
          <DispenseButton recordId={r.id} />
        ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Pharmacy Dispensing Portal &middot; Server-Side Rendered (SSR)
          </span>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            {user?.name}
          </h1>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            Facility: <strong className="text-slate-900">{user?.institution?.name}</strong> ({user?.institution?.city})
          </p>
        </div>
        <Badge tone="green" className="text-xs py-1 px-3">
          Role: PHARMACY
        </Badge>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Pending Prescriptions"
          value={pendingCount}
          description="Awaiting medicine dispensation"
          tone={pendingCount > 0 ? "amber" : "slate"}
          icon="⏳"
        />
        <StatCard
          title="Dispensed Medicines"
          value={dispensedCount}
          description="Successfully fulfilled"
          tone="emerald"
          icon="💊"
        />
        <StatCard
          title="Affiliated Facility"
          value={user?.institution?.city || "Registered"}
          description={user?.institution?.name}
          tone="teal"
          icon="🏪"
        />
      </div>

      {/* Table */}
      <Card
        id="prescriptions"
        title="Prescriptions Queue"
        subtitle="Search by medication title or filter records"
      >
        <DataTable
          columns={columns}
          data={prescriptions}
          getRowKey={(r) => r.id}
          searchableKey="title"
          searchPlaceholder="Filter medication or drug name..."
          emptyTitle="No prescriptions in queue"
          emptyMessage="No pending or historical prescriptions found."
        />
      </Card>
    </div>
  );
}
