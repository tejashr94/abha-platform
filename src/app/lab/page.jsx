import { Suspense } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertCan } from "@/lib/rbac";
import { getSession } from "@/lib/session";
import { Badge, Card, StatCard, DataTable, SkeletonCard } from "@/components/ui";
import { UploadLabReportForm } from "@/features/lab/UploadLabReportForm";

/**
 * RENDERING STRATEGY: Dynamic Server-Side Rendering (SSR)
 * Diagnostic laboratory hub providing live uploads and immediate table refresh.
 */
export const dynamic = "force-dynamic";

export default async function LabPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  assertCan(session.role, "record:create:lab_report");

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: { institution: true },
  });

  const reports = await prisma.healthRecord.findMany({
    where: { type: "LAB_REPORT" },
    include: {
      patient: { include: { user: { select: { name: true } } } },
      institution: true,
      createdBy: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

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
      header: "Diagnostic Report Title",
      render: (r) => (
        <div>
          <p className="font-bold text-slate-900">{r.title}</p>
          <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">{r.summary}</p>
        </div>
      ),
    },
    {
      key: "file",
      header: "Attachment",
      render: (r) =>
        r.fileUrl ? (
          <a
            href={r.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"
          >
            📎 View Report
          </a>
        ) : (
          <span className="text-slate-400">None</span>
        ),
    },
    {
      key: "date",
      header: "Published On",
      render: (r) => new Date(r.createdAt).toLocaleDateString(),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Diagnostics Hub &middot; Server-Side Rendered (SSR)
          </span>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            {user?.name}
          </h1>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            Facility: <strong className="text-slate-900">{user?.institution?.name}</strong> ({user?.institution?.city})
          </p>
        </div>
        <Badge tone="amber" className="text-xs py-1 px-3">
          Role: LAB
        </Badge>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Reports Published"
          value={reports.length}
          description="Diagnostic records synced to ABHA"
          tone="amber"
          icon="🔬"
        />
        <StatCard
          title="Facility Type"
          value="LAB"
          description={user?.institution?.name}
          tone="blue"
          icon="🏢"
        />
        <StatCard
          title="File Storage"
          value="Local /uploads"
          description="PDF, JPEG, PNG supported (max 5MB)"
          tone="teal"
          icon="📁"
        />
      </div>

      {/* Upload Form wrapped in Suspense for progressive client hydration */}
      <Suspense fallback={<SkeletonCard />}>
        <UploadLabReportForm />
      </Suspense>

      {/* Published Reports Table */}
      <Card
        id="reports"
        title="Published Diagnostic Reports History"
        subtitle="Search reports by title or patient"
      >
        <DataTable
          columns={columns}
          data={reports}
          getRowKey={(r) => r.id}
          searchableKey="title"
          searchPlaceholder="Search diagnostic reports..."
          emptyTitle="No lab reports found"
          emptyMessage="No diagnostic reports published yet."
        />
      </Card>
    </div>
  );
}
