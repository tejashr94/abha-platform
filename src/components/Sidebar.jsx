"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUIStore } from "@/lib/uiStore";
const ROLE_NAV_ITEMS = {
    PATIENT: [
        { label: "Dashboard", href: "/patient", description: "Health summary & overview" },
        { label: "My Health Records", href: "/patient/records", description: "Filterable records & locker" },
        { label: "Consent Manager", href: "/patient/consents", description: "Approve or revoke doctor access" },
        { label: "Access Audit Log", href: "/patient/access-log", description: "Who accessed my medical data" },
    ],
    DOCTOR: [
        { label: "Clinical Console", href: "/doctor", description: "Patient lookup & consent request" },
    ],
    PHARMACY: [
        { label: "Dispensing Desk", href: "/pharmacy", description: "Dispense prescriptions" },
    ],
    LAB: [
        { label: "Diagnostics Hub", href: "/lab", description: "Upload & publish lab reports" },
    ],
    ADMIN: [
        { label: "Platform Overview", href: "/admin", description: "Institutions, users & audit logs" },
    ],
};
export function Sidebar({ role }) {
    const pathname = usePathname();
    const isSidebarOpen = useUIStore((state) => state.isSidebarOpen);
    const toggleSidebar = useUIStore((state) => state.toggleSidebar);
    const setSidebarOpen = useUIStore((state) => state.setSidebarOpen);
    const items = ROLE_NAV_ITEMS[role];

    const isActive = (href) => pathname === href || pathname.startsWith(`${href}/`);

    return (<>
      <div className="border-b border-slate-200 bg-white px-4 py-2.5 lg:hidden">
        <button type="button" onClick={toggleSidebar} aria-expanded={isSidebarOpen} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
          <span>{isSidebarOpen ? "Close Menu" : "Navigation Menu"}</span>
        </button>
      </div>

      <aside aria-label="Role sidebar" className={`${isSidebarOpen ? "block" : "hidden"} w-full shrink-0 border-b border-slate-200 bg-slate-50/80 p-4 lg:block lg:w-64 lg:border-r lg:border-b-0`}>
        <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          {role} Workspace
        </p>
        <ul className="space-y-1.5">
          {items.map((item) => {
            const active = isActive(item.href.split("#")[0]);
            return (<li key={item.href}>
                <Link href={item.href} onClick={() => setSidebarOpen(false)} className={`block rounded-lg px-3 py-2.5 transition-colors ${active
                    ? "bg-teal-700 text-white shadow-xs"
                    : "text-slate-700 hover:bg-slate-200/70"}`}>
                  <span className="block text-sm font-semibold">{item.label}</span>
                  <span className={`block text-xs ${active ? "text-teal-100" : "text-slate-500"}`}>
                    {item.description}
                  </span>
                </Link>
              </li>);
        })}
        </ul>
      </aside>
    </>);
}
