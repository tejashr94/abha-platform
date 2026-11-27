"use client";
import { useActionState } from "react";
import { Button } from "@/components/ui";
import { dispenseMedicineAction } from "@/features/records/actions";
const INITIAL = {};
export function DispenseButton({ recordId }) {
    const [state, formAction, pending] = useActionState(dispenseMedicineAction, INITIAL);
    return (<form action={formAction} className="inline">
      <input type="hidden" name="recordId" value={recordId}/>
      <Button type="submit" size="sm" variant="primary" isLoading={pending}>
        Dispense
      </Button>
      {state.error ? (<p className="mt-1 text-xs text-rose-700">{state.error}</p>) : null}
    </form>);
}
