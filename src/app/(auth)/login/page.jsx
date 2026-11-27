import { Navbar } from "@/components/Navbar";
import { LoginTabs } from "@/features/auth/LoginTabs";
export default function LoginPage() {
    return (<div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-12">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            ABHA Health Portal Sign In
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Choose Patient ABHA login or Institutional Staff login.
          </p>
        </div>

        <LoginTabs />

        <div className="mt-6 w-full max-w-md rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600 shadow-xs">
          <p className="font-semibold text-slate-800">Demo Seed Credentials</p>
          <ul className="mt-2 space-y-1">
            <li>
              <span className="font-medium text-teal-800">Patient:</span> ABHA{" "}
              <code>14000000000001</code> &middot; OTP <code>123456</code>
            </li>
            <li>
              <span className="font-medium text-sky-800">Doctor:</span>{" "}
              <code>dr.ananya@aiims.in</code> / <code>Abha@2026</code>
            </li>
            <li>
              <span className="font-medium text-sky-800">Pharmacy:</span>{" "}
              <code>pharm1@janaushadhi.in</code> / <code>Abha@2026</code>
            </li>
            <li>
              <span className="font-medium text-sky-800">Lab:</span>{" "}
              <code>lab1@natdiag.in</code> / <code>Abha@2026</code>
            </li>
            <li>
              <span className="font-medium text-sky-800">Admin:</span>{" "}
              <code>admin@abha.gov.in</code> / <code>Abha@2026</code>
            </li>
          </ul>
        </div>
      </main>
    </div>);
}
