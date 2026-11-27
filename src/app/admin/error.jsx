"use client";
import { RoleErrorView } from "@/components/RoleErrorView";
export default function AdminError({ error, reset, }) {
    return (<RoleErrorView title="Unable to load Admin Console" message={error.message || "Unexpected error loading audit logs."} onReset={reset}/>);
}
