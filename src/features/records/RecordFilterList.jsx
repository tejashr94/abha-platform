"use client";

import Link from "next/link";
import { useRecordFilters } from "@/hooks/useRecordFilters";
import { Badge, Card, EmptyState } from "@/components/ui";

/**
 * CLIENT COMPONENT demonstrating:
 * - Custom hook: `useRecordFilters`
 * - React Hooks: `useMemo`, `useState`, `useCallback`
 * - Controlled inputs & conditional rendering
 * - Parallel & Intercepting routes: clicking a record link triggers the @modal slot
 */
export function RecordFilterList({ initialRecords = [] }) {
  const {
    selectedType,
    setSelectedType,
    selectedInstitution,
    setSelectedInstitution,
    searchQuery,
    setSearchQuery,
    institutions,
    filteredRecords,
    resetFilters,
    totalCount,
    filteredCount,
  } = useRecordFilters(initialRecords);

  const RECORD_TYPES = ["ALL", "CONSULTATION", "PRESCRIPTION", "LAB_REPORT"];

  return (
    <div className="space-y-4">
      {/* Filters Bar */}
      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-3">
          {/* Search Box */}
          <div>
            <label
              htmlFor="search-records"
              className="block text-xs font-semibold text-slate-700"
            >
              Search Title & Summary
            </label>
            <input
              id="search-records"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="e.g. ECG, Cardiology, Lipid..."
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
            />
          </div>

          {/* Record Type Filter */}
          <div>
            <label
              htmlFor="filter-type"
              className="block text-xs font-semibold text-slate-700"
            >
              Record Type
            </label>
            <select
              id="filter-type"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
            >
              {RECORD_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t === "ALL" ? "All Record Types" : t}
                </option>
              ))}
            </select>
          </div>

          {/* Institution Filter */}
          <div>
            <label
              htmlFor="filter-institution"
              className="block text-xs font-semibold text-slate-700"
            >
              Institution
            </label>
            <select
              id="filter-institution"
              value={selectedInstitution}
              onChange={(e) => setSelectedInstitution(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600"
            >
              <option value="ALL">All Participating Facilities</option>
              {institutions.map((inst) => (
                <option key={inst} value={inst}>
                  {inst}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filter Summary & Reset */}
        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span>
            Showing <strong className="text-slate-900">{filteredCount}</strong> of{" "}
            {totalCount} medical records
          </span>
          {(selectedType !== "ALL" || selectedInstitution !== "ALL" || searchQuery) ? (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-teal-700 hover:text-teal-900"
            >
              Reset Filters ↺
            </button>
          ) : null}
        </div>
      </Card>

      {/* Filtered Records Grid */}
      {filteredRecords.length === 0 ? (
        <EmptyState
          title="No records found"
          message="No medical records match your selected type, institution, or keyword."
          actionLabel="Clear Filters"
          onAction={resetFilters}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filteredRecords.map((rec) => {
            const badgeTone =
              rec.type === "PRESCRIPTION"
                ? "green"
                : rec.type === "LAB_REPORT"
                ? "amber"
                : "teal";

            return (
              <div
                key={rec.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs hover:border-teal-400 hover:shadow-sm transition-all"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <Badge tone={badgeTone}>{rec.type}</Badge>
                    <span className="text-[11px] text-slate-500">
                      {new Date(rec.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-slate-900">
                    {rec.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                    {rec.summary}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <span className="text-slate-500 truncate max-w-[180px]">
                    📍 {rec.institution?.name}
                  </span>
                  {/* Link opens in modal via intercepting route @modal/(.)[id] */}
                  <Link
                    href={`/patient/records/${rec.id}`}
                    className="font-semibold text-teal-700 hover:text-teal-900"
                  >
                    View Details &rarr;
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
