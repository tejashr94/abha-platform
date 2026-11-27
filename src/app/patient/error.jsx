"use client";
import { RoleErrorView } from "@/components/RoleErrorView";
export default function PatientError({ error, reset, }) {
    return (<RoleErrorView title="Unable to load Patient Locker" message={error.message || "Unexpected error loading patient records."} onReset={reset}/>);
}
