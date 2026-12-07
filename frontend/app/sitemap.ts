import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://aurum-rates.vercel.app";
  const now = new Date();

  return [
    { url: `${siteUrl}/`, lastModified: now, changeFrequency: "hourly", priority: 1 },
    { url: `${siteUrl}/gold`, lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: `${siteUrl}/calculators/gold`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${siteUrl}/calculators/currency`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${siteUrl}/docs`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
  ];
}
