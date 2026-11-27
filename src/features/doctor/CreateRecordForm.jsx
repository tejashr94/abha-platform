"use client";
import { useActionState } from "react";
import { Button, Card, Input } from "@/components/ui";
import { createRecordAction } from "@/features/records/actions";
const INITIAL = {};
export function CreateRecordForm({ defaultType = "CONSULTATION", }) {
    const [state, formAction, pending] = useActionState(createRecordAction, INITIAL);
    return (<Card title="Create Health Record" subtitle="Create a consultation or prescription entry.">
      <form action={formAction} className="space-y-4">
        <Input name="patientAbhaNumber" label="Patient ABHA Number" placeholder="14000000000001" maxLength={14} required error={state.fieldErrors?.patientAbhaNumber?.[0]}/>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="type" className="text-sm font-medium text-slate-800">
            Record Type
          </label>
          <select id="type" name="type" defaultValue={defaultType} className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600">
            <option value="CONSULTATION">Consultation</option>
            <option value="PRESCRIPTION">Prescription</option>
          </select>
          {state.fieldErrors?.type ? (<p className="text-xs text-rose-700">{state.fieldErrors.type[0]}</p>) : null}
        </div>
        <Input name="title" label="Title" placeholder="Cardiology Follow-up" required error={state.fieldErrors?.title?.[0]}/>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="summary" className="text-sm font-medium text-slate-800">
            Clinical Summary
          </label>
          <textarea id="summary" name="summary" rows={3} required placeholder="Describe the consultation findings or prescription details..." className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600"/>
          {state.fieldErrors?.summary ? (<p className="text-xs text-rose-700">{state.fieldErrors.summary[0]}</p>) : null}
        </div>
        {state.error ? (<p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {state.error}
          </p>) : null}
        {state.success ? (<p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
            Health record created successfully.
          </p>) : null}
        <Button type="submit" isLoading={pending}>
          Create Record
        </Button>
      </form>
    </Card>);
}
