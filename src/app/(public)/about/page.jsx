import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Card, Badge } from "@/components/ui";

/**
 * RENDERING STRATEGY: Static Site Generation (SSG)
 * WHY: This is public, informational content that does not change per user
 * and can be fully pre-rendered at build time for optimal performance,
 * SEO, and instant CDN delivery.
 */
export default function AboutPage() {
  const pillars = [
    {
      title: "Universal ABHA Identity",
      description:
        "Every citizen is identified via a 14-digit Ayushman Bharat Health Account number, linking records across public and private hospitals, clinics, and labs.",
      tag: "Identity",
    },
    {
      title: "Consent-Driven Privacy",
      description:
        "Doctors and healthcare providers can ONLY access medical records when the patient grants explicit, time-bounded, and revocable consent.",
      tag: "Security",
    },
    {
      title: "Interoperable Health Locker",
      description:
        "Diagnostic labs upload lab reports, pharmacies record prescriptions, and doctors write clinical consultation summaries into one unified longitudinal record.",
      tag: "Interoperability",
    },
    {
      title: "Immutable Security Audit Trail",
      description:
        "Every single access, query, consent grant, and record creation event is immutably logged and visible to patients and platform administrators.",
      tag: "Governance",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="text-center">
          <Badge tone="teal" className="px-3 py-1 text-xs">
            Static Site Generation (SSG) &middot; Pre-rendered at Build Time
          </Badge>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            About One Nation One Health Record
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            The ABHA Integrated Platform represents India&apos;s digital healthcare backbone,
            empowering patients with complete data ownership while connecting doctors,
            hospitals, pharmacies, and diagnostic laboratories.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {pillars.map((pillar) => (
            <Card key={pillar.title} className="hover:border-teal-300 transition-colors">
              <Badge tone="teal">{pillar.tag}</Badge>
              <h2 className="mt-3 text-base font-bold text-slate-900">
                {pillar.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {pillar.description}
              </p>
            </Card>
          ))}
        </div>

        <section className="mt-12 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
          <h2 className="text-xl font-bold text-slate-900">
            Ready to access your digital health locker?
          </h2>
          <p className="mt-2 text-xs text-slate-600">
            Sign in with your 14-digit ABHA ID or institutional staff credentials.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/login"
              className="rounded-lg bg-teal-700 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Sign In to Portal
            </Link>
            <Link
              href="/institutions"
              className="rounded-lg border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              View Participating Institutions (ISR)
            </Link>
          </div>
        </section>
      </main>
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        One Nation One Health Record &middot; ABHA Integrated Platform Foundation
      </footer>
    </div>
  );
}
