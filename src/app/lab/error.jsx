"use client";
import { RoleErrorView } from "@/components/RoleErrorView";
export default function LabError({ error, reset, }) {
    return (<RoleErrorView title="Unable to load Diagnostics Hub" message={error.message || "Unexpected error loading lab reports."} onReset={reset}/>);
}
