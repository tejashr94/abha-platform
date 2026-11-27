import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui";
import { logoutAction } from "@/features/auth/actions";
import { getRoleHomePath } from "@/lib/session";
export function Navbar({ userName, role }) {
    return (<header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Link href={role ? getRoleHomePath(role) : "/"} className="flex items-center gap-2.5 text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-md">
            <Image
              src="/images/emblem.svg"
              alt="National Health Record Emblem"
              width={36}
              height={36}
              priority
              className="rounded-lg shadow-xs"
            />
            <span className="flex flex-col leading-tight">
              <span className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                One Nation One Health Record
              </span>
              <span className="text-[11px] font-medium text-teal-700">
                ABHA Integrated Platform
              </span>
            </span>
          </Link>
        </div>

        <nav aria-label="Primary navigation" className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-3 text-xs font-semibold text-slate-600">
            <Link href="/" className="hover:text-teal-700 transition-colors">Home</Link>
            <Link href="/about" className="hover:text-teal-700 transition-colors">About (SSG)</Link>
            <Link href="/institutions" className="hover:text-teal-700 transition-colors">Institutions (ISR)</Link>
          </div>
          {role ? (<>
              <div className="hidden items-center gap-2 sm:flex">
                <span className="text-sm font-medium text-slate-700">
                  {userName ?? "Authenticated User"}
                </span>
                <Badge tone="teal">{role}</Badge>
              </div>
              <form action={logoutAction}>
                <button type="submit" className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600">
                  Sign Out
                </button>
              </form>
            </>) : (<Link href="/login" className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600">
              Portal Login
            </Link>)}
        </nav>
      </div>
    </header>);
}
