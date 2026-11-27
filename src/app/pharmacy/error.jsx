"use client";
import { RoleErrorView } from "@/components/RoleErrorView";
export default function PharmacyError({ error, reset, }) {
    return (<RoleErrorView title="Unable to load Pharmacy Desk" message={error.message || "Unexpected error loading prescriptions."} onReset={reset}/>);
}
