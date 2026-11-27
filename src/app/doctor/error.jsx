"use client";
import { RoleErrorView } from "@/components/RoleErrorView";
export default function DoctorError({ error, reset, }) {
    return (<RoleErrorView title="Unable to load Doctor Console" message={error.message || "Unexpected error loading consented records."} onReset={reset}/>);
}
