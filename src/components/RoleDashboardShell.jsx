import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { Navbar } from "./Navbar";
import { Sidebar } from "./Sidebar";
export async function RoleDashboardShell({ requiredRole, children, }) {
    const session = await getSession();
    if (!session) {
        redirect("/login");
    }
    if (session.role !== requiredRole) {
        redirect("/unauthorized");
    }
    const user = await prisma.user.findUnique({
        where: { id: session.userId },
        select: { name: true, role: true },
    });
    if (!user || user.role !== requiredRole) {
        redirect("/login");
    }
    return (<div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar userName={user.name} role={user.role}/>
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col lg:flex-row">
        <Sidebar role={user.role}/>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>);
}
