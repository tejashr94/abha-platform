"use client";
import Link from "next/link";
import { Button } from "@/components/ui";
export function RoleErrorView({ title, message, onReset }) {
    return (<div className="rounded-xl border border-rose-200 bg-white p-6 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wider text-rose-700">
        Portal Error
      </p>
      <h2 className="mt-1 text-lg font-bold text-slate-900">{title}</h2>
      <p className="mt-1 text-sm text-slate-600">{message}</p>
      <div className="mt-4 flex gap-3">
        <Button size="sm" onClick={onReset}>
          Retry
        </Button>
        <Link href="/" className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
          Home
        </Link>
      </div>
    </div>);
}
