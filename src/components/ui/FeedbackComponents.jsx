"use client";

import Link from "next/link";

export function StatCard({
  title,
  value,
  description,
  trend,
  tone = "teal",
  icon,
  className = "",
}) {
  const toneMap = {
    teal: "border-teal-200 bg-teal-50/50 text-teal-800",
    blue: "border-sky-200 bg-sky-50/50 text-sky-800",
    emerald: "border-emerald-200 bg-emerald-50/50 text-emerald-800",
    amber: "border-amber-200 bg-amber-50/50 text-amber-800",
    rose: "border-rose-200 bg-rose-50/50 text-rose-800",
    slate: "border-slate-200 bg-slate-50/50 text-slate-800",
  };

  return (
    <div
      className={`rounded-xl border bg-white p-5 shadow-xs transition-shadow hover:shadow-sm ${className}`}
    >
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {title}
        </p>
        {icon ? (
          <span className={`rounded-lg p-1.5 ${toneMap[tone] || toneMap.teal}`}>
            {icon}
          </span>
        ) : null}
      </div>
      <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        {value}
      </p>
      {description ? (
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      ) : null}
      {trend ? (
        <div className="mt-2 text-xs font-medium text-emerald-600">{trend}</div>
      ) : null}
    </div>
  );
}

export function RoleBadge({ role, className = "" }) {
  const map = {
    PATIENT: "bg-teal-50 text-teal-800 ring-teal-200",
    DOCTOR: "bg-sky-50 text-sky-800 ring-sky-200",
    PHARMACY: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    LAB: "bg-amber-50 text-amber-800 ring-amber-200",
    ADMIN: "bg-purple-50 text-purple-800 ring-purple-200",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
        map[role] || "bg-slate-100 text-slate-700 ring-slate-200"
      } ${className}`}
    >
      {role}
    </span>
  );
}

export function EmptyState({
  title = "No data found",
  message = "There are no records matching your query.",
  actionLabel,
  onAction,
  actionHref,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-8 text-center ${className}`}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-200/80 text-xl text-slate-500">
        📄
      </div>
      <h3 className="mt-3 text-sm font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-slate-500">{message}</p>
      {actionHref ? (
        <Link
          href={actionHref}
          className="mt-4 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-teal-800"
        >
          {actionLabel || "Take Action"}
        </Link>
      ) : onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-teal-800"
        >
          {actionLabel || "Try Again"}
        </button>
      ) : null}
    </div>
  );
}

export function ErrorState({
  title = "Failed to load content",
  error,
  onRetry,
  className = "",
}) {
  const message =
    typeof error === "string"
      ? error
      : error?.message || "An unexpected error occurred.";

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`rounded-xl border border-rose-200 bg-rose-50/70 p-5 text-rose-900 ${className}`}
    >
      <div className="flex items-start gap-3">
        <span className="text-xl">⚠️</span>
        <div className="flex-1">
          <h3 className="text-sm font-semibold">{title}</h3>
          <p className="mt-1 text-xs text-rose-700">{message}</p>
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 rounded-md bg-rose-700 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-rose-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
            >
              Retry
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function Skeleton({ className = "" }) {
  return (
    <div
      className={`animate-pulse rounded-md bg-slate-200/80 ${className}`}
      aria-hidden="true"
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-3 w-1/2" />
    </div>
  );
}

export function SkeletonTable({ rows = 4, cols = 4 }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
      <div className="flex gap-4 border-b border-slate-100 pb-3">
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={i} className="h-4 flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-4 py-2">
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} className="h-5 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  confirmTone = "teal",
  isPending = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  const confirmToneClasses = {
    teal: "bg-teal-700 hover:bg-teal-800 text-white",
    danger: "bg-rose-700 hover:bg-rose-800 text-white",
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
        <h3 id="confirm-dialog-title" className="text-base font-semibold text-slate-900">
          {title}
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">{message}</p>
        <div className="mt-5 flex justify-end gap-2.5">
          <button
            type="button"
            disabled={isPending}
            onClick={onCancel}
            className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={onConfirm}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold shadow-xs disabled:opacity-50 ${
              confirmToneClasses[confirmTone] || confirmToneClasses.teal
            }`}
          >
            {isPending ? "Processing..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function FormField({
  id,
  name,
  label,
  error,
  hint,
  required,
  children,
  className = "",
}) {
  const fieldId = id || name;
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label ? (
        <label
          htmlFor={fieldId}
          className="text-xs font-semibold text-slate-800"
        >
          {label} {required ? <span className="text-rose-600">*</span> : null}
        </label>
      ) : null}
      {children}
      {error ? (
        <p
          id={`${fieldId}-error`}
          role="alert"
          aria-live="polite"
          className="text-xs font-medium text-rose-700"
        >
          {error}
        </p>
      ) : hint ? (
        <p id={`${fieldId}-hint`} className="text-xs text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
