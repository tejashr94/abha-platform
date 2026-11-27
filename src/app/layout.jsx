import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});
const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});
export const metadata = {
    title: {
        default: "One Nation One Health Record – ABHA Integrated Platform",
        template: "%s | ABHA Integrated Platform",
    },
    description: "Unified national health-record portal connecting patients, doctors, hospitals, pharmacies, and diagnostic laboratories through verified ABHA identities.",
    keywords: ["ABHA", "Ayushman Bharat", "Health Locker", "Digital Health", "Medical Records", "One Nation One Health Record"],
    authors: [{ name: "National Digital Health Mission" }],
    creator: "Government of India - ABDM",
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://abha.gov.in"),
    openGraph: {
        title: "One Nation One Health Record – ABHA Integrated Platform",
        description: "Unified, consent-driven digital healthcare record portal.",
        url: "https://abha.gov.in",
        siteName: "ABHA Health Platform",
        locale: "en_IN",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "One Nation One Health Record – ABHA Integrated Platform",
        description: "Unified, consent-driven digital healthcare record portal.",
    },
    robots: {
        index: true,
        follow: true,
    },
};
export default function RootLayout({ children }) {
    return (<html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>);
}
