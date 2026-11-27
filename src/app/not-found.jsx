import Link from "next/link";
export default function NotFoundPage() {
    return (<main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-bold text-teal-700">404</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          Health Portal Page Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          The requested route does not exist or may have been moved.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/" className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">
            Go to Home
          </Link>
          <Link href="/login" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            Portal Login
          </Link>
        </div>
      </div>
    </main>);
}
