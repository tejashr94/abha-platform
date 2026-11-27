import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Badge, Card } from "@/components/ui";
const ROLES = [
    {
        name: "Patient (ABHA)",
        tone: "teal",
        summary: "Log in with your 14-digit ABHA number to view longitudinal health records and manage doctor consents.",
    },
    {
        name: "Doctor",
        tone: "blue",
        summary: "Access patient consultations, prescriptions, and lab reports strictly when an approved, unexpired consent exists.",
    },
    {
        name: "Pharmacy",
        tone: "green",
        summary: "Dispense medications and record verified prescription entries linked to the patient's ABHA profile.",
    },
    {
        name: "Diagnostics Lab",
        tone: "amber",
        summary: "Publish diagnostic lab reports directly to the patient's unified health locker.",
    },
    {
        name: "Platform Admin",
        tone: "slate",
        summary: "Monitor participating institutions, user accounts, and immutable platform audit logs.",
    },
];
export default function LandingPage() {
    return (<div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <section className="rounded-2xl border border-teal-200/80 bg-gradient-to-br from-teal-700 via-teal-800 to-sky-900 p-8 text-white shadow-md sm:p-12">
          <Badge tone="teal" className="bg-white/15 text-white ring-white/25">
            Ayushman Bharat Digital Mission Ready
          </Badge>
          <h1 className="mt-4 max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            One Nation One Health Record – ABHA Integrated Platform
          </h1>
          <p className="mt-4 max-w-2xl text-base text-teal-50 sm:text-lg">
            A unified, consent-first health record portal connecting patients,
            hospitals, pharmacies, and diagnostic laboratories through verified
            ABHA identities.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/login" className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-teal-900 shadow-xs transition-colors hover:bg-teal-50">
              Sign In to Portal
            </Link>
            <a href="#roles" className="rounded-lg border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/20">
              Explore Role Portals
            </a>
          </div>
        </section>

        <section id="roles" className="mt-12">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Role-Based Healthcare Ecosystem
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Every participant accesses only the data and actions permitted by
              RBAC policy and active patient consent.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ROLES.map((item) => (<Card key={item.name}>
                <Badge tone={item.tone}>{item.name}</Badge>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {item.summary}
                </p>
              </Card>))}
          </div>
        </section>
      </main>
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        One Nation One Health Record &middot; ABHA Integrated Platform Foundation
      </footer>
    </div>);
}
