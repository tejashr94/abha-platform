"use client";
import { useActionState } from "react";
import { Button, Card, Input } from "@/components/ui";
import { requestConsentAction } from "@/features/patient/actions";
const INITIAL = {};
export function RequestConsentForm() {
    const [state, formAction, pending] = useActionState(requestConsentAction, INITIAL);
    return (<Card title="Request Patient Consent" subtitle="Enter ABHA number and consent duration.">
      <form action={formAction} className="space-y-4">
        <Input name="patientAbhaNumber" label="Patient ABHA Number" placeholder="14000000000001" maxLength={14} required error={state.fieldErrors?.patientAbhaNumber?.[0]}/>
        <Input name="durationDays" label="Duration (days)" type="number" placeholder="30" min={1} max={365} defaultValue="30" required error={state.fieldErrors?.durationDays?.[0]}/>
        {state.error ? (<p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {state.error}
          </p>) : null}
        {state.success ? (<p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
            Consent request sent successfully.
          </p>) : null}
        <Button type="submit" isLoading={pending}>
          Request Consent
        </Button>
      </form>
    </Card>);
}
