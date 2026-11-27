"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Modal, Badge, Spinner } from "@/components/ui";

/**
 * PARALLEL & INTERCEPTING ROUTE: @modal/(.)[id]
 * Intercepts navigation to `/patient/records/[id]` when clicked inside `/patient/records`,
 * rendering the record detail inside an accessible modal dialog.
 */
export default function InterceptedRecordModal({ params }) {
  const router = useRouter();
  const unwrappedParams = use(params);
  const recordId = unwrappedParams.id;
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function fetchRecord() {
      try {
        setLoading(true);
        const res = await fetch(`/api/records/${recordId}`);
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || "Failed to load record details.");
        }
        if (isMounted) setRecord(json.data);
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    fetchRecord();
    return () => {
      isMounted = false;
    };
  }, [recordId]);

  return (
    <Modal
      open={true}
      onClose={() => router.back()}
      title={record?.title || "Health Record Details (Modal Intercepted)"}
    >
      {loading ? (
        <div className="py-8 text-center">
          <Spinner label="Loading health record..." />
        </div>
      ) : error ? (
        <p className="text-xs text-rose-700">{error}</p>
      ) : record ? (
        <div className="space-y-4 text-xs text-slate-700">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <Badge tone="teal">{record.type}</Badge>
            <span className="text-slate-500">
              {new Date(record.createdAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </span>
          </div>

          <div>
            <h4 className="font-semibold text-slate-900">Institution & Author</h4>
            <p className="mt-0.5 text-slate-600">
              {record.institution?.name} &middot; Created by {record.createdBy?.name}
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-slate-900">Clinical Summary</h4>
            <div className="mt-1 rounded-lg bg-slate-50 p-3 text-slate-800 leading-relaxed whitespace-pre-wrap">
              {record.summary}
            </div>
          </div>

          {record.fileUrl ? (
            <div className="border-t border-slate-100 pt-3">
              <a
                href={record.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-teal-700 hover:text-teal-900"
              >
                📎 View Attached Diagnostic File &rarr;
              </a>
            </div>
          ) : null}

          {record.dispensedAt ? (
            <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-800">
              ✓ Dispensed on {new Date(record.dispensedAt).toLocaleDateString()}
            </div>
          ) : null}

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => router.back()}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Close
            </button>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
