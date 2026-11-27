"use client";
import { useActionState, useState } from "react";
import { Button, Card, Input } from "@/components/ui";
import { loginPatientAction, loginStaffAction, } from "./actions";
const INITIAL_STATE = {};
export function LoginTabs() {
    const [activeTab, setActiveTab] = useState("patient");
    const [patientState, patientFormAction, patientPending] = useActionState(loginPatientAction, INITIAL_STATE);
    const [staffState, staffFormAction, staffPending] = useActionState(loginStaffAction, INITIAL_STATE);
    return (<Card className="w-full max-w-md">
      <div role="tablist" aria-label="Login mode" className="mb-6 grid grid-cols-2 rounded-lg bg-slate-100 p-1">
        <button type="button" role="tab" aria-selected={activeTab === "patient"} onClick={() => setActiveTab("patient")} className={`rounded-md py-2 text-sm font-semibold transition-colors ${activeTab === "patient"
            ? "bg-white text-teal-800 shadow-xs"
            : "text-slate-600 hover:text-slate-900"}`}>
          Patient (ABHA)
        </button>
        <button type="button" role="tab" aria-selected={activeTab === "staff"} onClick={() => setActiveTab("staff")} className={`rounded-md py-2 text-sm font-semibold transition-colors ${activeTab === "staff"
            ? "bg-white text-sky-800 shadow-xs"
            : "text-slate-600 hover:text-slate-900"}`}>
          Staff Portal
        </button>
      </div>

      {activeTab === "patient" ? (<form action={patientFormAction} className="space-y-4">
          <Input name="abhaNumber" label="14-Digit ABHA Number" placeholder="14000000000001" maxLength={14} required hint="Enter your 14-digit Ayushman Bharat Health Account number."/>
          <Input name="otp" label="Verification OTP" placeholder="123456" maxLength={6} required hint="Demo mock OTP: 123456"/>
          {patientState.error ? (<p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {patientState.error}
            </p>) : null}
          <Button type="submit" variant="primary" isLoading={patientPending} className="w-full">
            Sign In with ABHA
          </Button>
        </form>) : (<form action={staffFormAction} className="space-y-4">
          <Input name="email" type="email" label="Institutional Email" placeholder="dr.ananya@aiims.in" required/>
          <Input name="password" type="password" label="Password" placeholder="••••••••" required hint="Staff roles: Doctor, Pharmacy, Lab, Admin"/>
          {staffState.error ? (<p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {staffState.error}
            </p>) : null}
          <Button type="submit" variant="secondary" isLoading={staffPending} className="w-full">
            Sign In as Staff
          </Button>
        </form>)}
    </Card>);
}
