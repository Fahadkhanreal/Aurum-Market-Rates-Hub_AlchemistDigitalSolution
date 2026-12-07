import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://aurum-rates.vercel.app";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/gold", "/calculators/", "/docs", "/widget/"],
        disallow: ["/admin/", "/api/admin/", "/api/cron/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
