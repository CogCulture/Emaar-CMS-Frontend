import { getStrapiContent } from "@/services/strapiService";

export default async function robots() {
  const strapiData = await getStrapiContent({ revalidate: 300 }).catch(() => null);
  const siteUrl = (
    strapiData?.settings?.site_url ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://www.emaarindia.com"
  ).replace(/\/+$/, "");

  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
