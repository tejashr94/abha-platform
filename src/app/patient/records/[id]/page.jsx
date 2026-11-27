import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { Badge, Card } from "@/components/ui";

/**
 * RENDERING STRATEGY: Dynamic Server-Side Rendering (SSR)
 * Direct full-page view when user visits `/patient/records/[id]` directly (or reloads the page),
 * whereas in-app navigation from `/patient/records` intercepts via the `@modal` slot.
 */
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const record = await prisma.healthRecord.findUnique({
    where: { id },
    select: { title: true, type: true, institution: { select: { name: true } } },
  });

  if (!record) {
    return { title: "Record Not Found | ABHA Health Locker" };
  }

  return {
    title: `${record.title} (${record.type})`,
    description: `Medical entry logged at ${record.institution?.name || "Healthcare Institution"}.`,
  };
}

export default async function RecordDetailPage({ params }) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { id } = await params;

  const record = await prisma.healthRecord.findUnique({
    where: { id },
    include: {
      patient: { include: { user: { select: { name: true } } } },
      institution: true,
      createdBy: { select: { name: true, role: true } },
    },
  });

  if (!record) {
    return (
      <div className="space-y-4">
        <Card title="Record Not Found">
          <p className="text-xs text-slate-600">The requested health record could not be found.</p>
          <Link href="/patient/records" className="mt-3 inline-block text-xs font-semibold text-teal-700">
            &larr; Return to Health Records
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/patient/records"
          className="text-xs font-semibold text-teal-700 hover:text-teal-900"
        >
          &larr; Back to Records List
        </Link>
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Full-Page Server-Rendered View (SSR)
        </span>
      </div>

      <Card
        title={record.title}
        subtitle={`Recorded at ${record.institution.name}`}
        headerAction={<Badge tone="teal">{record.type}</Badge>}
      >
        <div className="space-y-6 text-xs text-slate-700">
          <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-4">
            <div>
              <p className="text-slate-500">Author</p>
              <p className="mt-0.5 font-bold text-slate-900">
                {record.createdBy.name} ({record.createdBy.role})
              </p>
            </div>
            <div>
              <p className="text-slate-500">Timestamp</p>
              <p className="mt-0.5 font-bold text-slate-900">
                {new Date(record.createdAt).toLocaleDateString("en-IN", {
                  weekday: "short",
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 text-sm">Clinical Summary</h3>
            <div className="mt-2 rounded-lg bg-slate-50 p-4 leading-relaxed whitespace-pre-wrap text-slate-800">
              {record.summary}
            </div>
          </div>

          {record.fileUrl ? (
            <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-4">
              <h4 className="font-semibold text-teal-900">Attached Diagnostic File</h4>
              <p className="mt-0.5 text-xs text-teal-700">
                Official diagnostic attachment verified by {record.institution.name}.
              </p>
              <a
                href={record.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
              >
                📎 Download / View Document
              </a>
            </div>
          ) : null}

          {record.dispensedAt ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-800">
              ✓ Prescription Dispensed on {new Date(record.dispensedAt).toLocaleString()}
            </div>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
