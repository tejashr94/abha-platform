"use client";
import { useActionState } from "react";
import { Button } from "@/components/ui";
import { approveConsentAction, revokeConsentAction, } from "./actions";
const INITIAL = {};
export function ApproveConsentButton({ consentId }) {
    const [state, formAction, pending] = useActionState(approveConsentAction, INITIAL);
    return (<form action={formAction} className="inline">
      <input type="hidden" name="consentId" value={consentId}/>
      <Button type="submit" size="sm" variant="primary" isLoading={pending}>
        Approve
      </Button>
      {state.error ? (<p className="mt-1 text-xs text-rose-700">{state.error}</p>) : null}
    </form>);
}
export function RevokeConsentButton({ consentId }) {
    const [state, formAction, pending] = useActionState(revokeConsentAction, INITIAL);
    return (<form action={formAction} className="inline">
      <input type="hidden" name="consentId" value={consentId}/>
      <Button type="submit" size="sm" variant="danger" isLoading={pending}>
        Revoke
      </Button>
      {state.error ? (<p className="mt-1 text-xs text-rose-700">{state.error}</p>) : null}
    </form>);
}
