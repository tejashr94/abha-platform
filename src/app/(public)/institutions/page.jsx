import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Badge, Card } from "@/components/ui";
import { prisma } from "@/lib/prisma";

/**
 * RENDERING STRATEGY: Incremental Static Regeneration (ISR)
 * WHY: This public directory of participating hospitals, pharmacies, and labs
 * is served statically from cache with fast response times, but automatically
 * revalidates in the background every 60 seconds as new institutions register.
 */
export const revalidate = 60;

export default async function InstitutionsPage() {
  const institutions = await prisma.institution.findMany({
    include: {
      _count: {
        select: {
          doctors: true,
          staff: true,
          records: true,
        },
      },
    },
    orderBy: { name: "asc" },
  });

  const generatedTime = new Date().toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour12: true,
  });

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Participating Institutions
              </h1>
              <Badge tone="blue">ISR &middot; Revalidated Every 60s</Badge>
            </div>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">
              Certified healthcare facilities and digital diagnostics providers
              integrated into the national ABHA network.
            </p>
          </div>
          <span className="text-xs text-slate-500">
            Last ISR cached: <strong className="text-slate-700">{generatedTime}</strong>
          </span>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {institutions.map((inst) => {
            const toneMap = {
              HOSPITAL: "blue",
              PHARMACY: "green",
              LAB: "amber",
            };

            return (
              <Card
                key={inst.id}
                className="flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <Badge tone={toneMap[inst.type] || "slate"}>{inst.type}</Badge>
                    <span className="text-xs font-medium text-slate-500">
                      📍 {inst.city}
                    </span>
                  </div>
                  <h2 className="mt-3 text-base font-bold text-slate-900">
                    {inst.name}
                  </h2>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-4">
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded-lg bg-slate-50 p-2">
                      <p className="font-bold text-slate-900">
                        {inst._count.doctors}
                      </p>
                      <p className="text-[10px] text-slate-500">Doctors</p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2">
                      <p className="font-bold text-slate-900">
                        {inst._count.staff}
                      </p>
                      <p className="text-[10px] text-slate-500">Staff</p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2">
                      <p className="font-bold text-slate-900">
                        {inst._count.records}
                      </p>
                      <p className="text-[10px] text-slate-500">Records</p>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/login"
            className="inline-flex rounded-lg bg-teal-700 px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-teal-800"
          >
            Access Records as an Institution Staff &rarr;
          </Link>
        </div>
      </main>
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        One Nation One Health Record &middot; ABHA Integrated Platform Foundation
      </footer>
    </div>
  );
}
