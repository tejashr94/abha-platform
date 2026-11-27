import Link from "next/link";
import { Navbar } from "@/components/Navbar";
export default function UnauthorizedPage() {
    return (<div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="max-w-md rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
            403 &middot; Access Denied
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Unauthorized Role Access
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Your signed-in role does not have permission to view this portal
            section. Please return to your assigned dashboard or sign in with an
            authorized account.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/login" className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">
              Go to Login
            </Link>
            <Link href="/" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              Home
            </Link>
          </div>
        </div>
      </main>
    </div>);
}
