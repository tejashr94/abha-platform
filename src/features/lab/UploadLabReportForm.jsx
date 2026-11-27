"use client";
import { useActionState } from "react";
import { Button, Card, Input } from "@/components/ui";
import { uploadLabReportAction } from "@/features/records/actions";
const INITIAL = {};
export function UploadLabReportForm() {
    const [state, formAction, pending] = useActionState(uploadLabReportAction, INITIAL);
    return (<Card title="Upload Lab Report" subtitle="Attach a diagnostic report to a patient's ABHA health locker.">
      <form action={formAction} className="space-y-4">
        <Input name="patientAbhaNumber" label="Patient ABHA Number" placeholder="14000000000001" maxLength={14} required error={state.fieldErrors?.patientAbhaNumber?.[0]}/>
        <Input name="title" label="Report Title" placeholder="Complete Blood Count" required error={state.fieldErrors?.title?.[0]}/>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="summary" className="text-sm font-medium text-slate-800">
            Report Summary
          </label>
          <textarea id="summary" name="summary" rows={3} required placeholder="Summarise the diagnostic findings..." className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600"/>
          {state.fieldErrors?.summary ? (<p className="text-xs text-rose-700">{state.fieldErrors.summary[0]}</p>) : null}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="file" className="text-sm font-medium text-slate-800">
            Report File (PDF, JPEG, PNG, WebP – max 5 MB)
          </label>
          <input id="file" name="file" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" required className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 file:mr-3 file:rounded file:border-0 file:bg-teal-50 file:px-3 file:py-1 file:text-sm file:font-medium file:text-teal-800"/>
          {state.fieldErrors?.file ? (<p className="text-xs text-rose-700">{state.fieldErrors.file[0]}</p>) : null}
        </div>
        {state.error ? (<p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {state.error}
          </p>) : null}
        {state.success ? (<p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
            Lab report uploaded successfully.
          </p>) : null}
        <Button type="submit" isLoading={pending}>
          Upload Report
        </Button>
      </form>
    </Card>);
}
