/**
 * Next.js Metadata API: Dynamic robots.txt generator
 */
export default function robots() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://abha.gov.in";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/about", "/institutions", "/login", "/en", "/hi"],
        disallow: [
          "/api/",
          "/patient/",
          "/doctor/",
          "/pharmacy/",
          "/lab/",
          "/admin/",
          "/unauthorized",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
