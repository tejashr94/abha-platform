import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Badge, Card } from "@/components/ui";
import { getDictionary } from "@/dictionaries";

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "hi" }];
}

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return {
    title: `${dict.heroTitle} (${locale.toUpperCase()})`,
    description: dict.heroSubtitle,
  };
}

/**
 * INTERNATIONALIZATION (i18n): Route-based locale pages /en and /hi
 * Uses simple dictionary lookup (`src/dictionaries/index.js`) for English & Hindi.
 */
export default async function LocalizedPublicPage({ params }) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "hi") {
    notFound();
  }

  const dict = getDictionary(locale);
  const targetLocale = locale === "en" ? "hi" : "en";

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        {/* Language Switcher Bar */}
        <div className="mb-6 flex justify-end">
          <Link
            href={`/${targetLocale}`}
            className="inline-flex items-center gap-2 rounded-full border border-teal-300 bg-teal-50 px-3.5 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100 transition-colors"
          >
            🌐 {dict.langSwitch}
          </Link>
        </div>

        {/* Hero Section */}
        <section className="rounded-2xl border border-teal-200/80 bg-gradient-to-br from-teal-700 via-teal-800 to-sky-900 p-8 text-white shadow-md sm:p-12">
          <Badge tone="teal" className="bg-white/15 text-white ring-white/25">
            {dict.heroBadge}
          </Badge>
          <h1 className="mt-4 max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            {dict.heroTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-teal-50 sm:text-lg">
            {dict.heroSubtitle}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/login"
              className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-teal-900 shadow-xs hover:bg-teal-50"
            >
              {dict.signInBtn}
            </Link>
            <Link
              href="/institutions"
              className="rounded-lg border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
            >
              {dict.institutionsBtn}
            </Link>
          </div>
        </section>

        {/* Roles Section */}
        <section className="mt-12">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
              {dict.ecosystemTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {dict.ecosystemSubtitle}
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Card>
              <Badge tone="teal">{dict.patientTitle}</Badge>
              <p className="mt-3 text-xs leading-relaxed text-slate-600">
                {dict.patientDesc}
              </p>
            </Card>
            <Card>
              <Badge tone="blue">{dict.doctorTitle}</Badge>
              <p className="mt-3 text-xs leading-relaxed text-slate-600">
                {dict.doctorDesc}
              </p>
            </Card>
            <Card>
              <Badge tone="green">{dict.pharmacyTitle}</Badge>
              <p className="mt-3 text-xs leading-relaxed text-slate-600">
                {dict.pharmacyDesc}
              </p>
            </Card>
            <Card>
              <Badge tone="amber">{dict.labTitle}</Badge>
              <p className="mt-3 text-xs leading-relaxed text-slate-600">
                {dict.labDesc}
              </p>
            </Card>
            <Card>
              <Badge tone="slate">{dict.adminTitle}</Badge>
              <p className="mt-3 text-xs leading-relaxed text-slate-600">
                {dict.adminDesc}
              </p>
            </Card>
          </div>
        </section>
      </main>
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        One Nation One Health Record &middot; ABHA Integrated Platform Foundation
      </footer>
    </div>
  );
}
