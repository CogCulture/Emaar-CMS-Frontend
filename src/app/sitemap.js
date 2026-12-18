import { getStrapiContent } from "@/services/strapiService";
import { getPosts } from "@/services/blogService";
import { getPressReleases } from "@/services/pressService";
import { getProjects } from "@/services/projectService";

const EXCLUDED_SLUGS = new Set([
  "home",
  "/",
  "header",
  "footer",
  "404",
  "property-404",
  "not-found",
  "blog-post",
  "press-release-detail",
  // Legacy duplicate route aliases
  "about",
  "contact",
  "terms",
  "privacyPolicy",
  "investor",
  "awards",
  "foundation",
  "environmentalPolicy",
  "htmlSitemap",
]);

export default async function sitemap() {
  const strapiData = await getStrapiContent({ revalidate: 300 }).catch(() => null);
  const siteUrl = (
    strapiData?.settings?.site_url ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://www.emaarindia.com"
  ).replace(/\/+$/, "");

  const urls = new Map();
  const addUrl = (path, priority = 0.7, changeFrequency = "weekly") => {
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    const full = cleanPath === "/" ? siteUrl : `${siteUrl}${cleanPath}`;
    if (!urls.has(full)) {
      urls.set(full, {
        url: full,
        lastModified: new Date(),
        changeFrequency,
        priority,
      });
    }
  };

  addUrl("/", 1.0, "daily");
  addUrl("/properties/residential", 0.9, "weekly");
  addUrl("/properties/commercial", 0.9, "weekly");
  addUrl("/latest-launches", 0.9, "weekly");
  addUrl("/blog", 0.8, "weekly");
  addUrl("/media", 0.8, "weekly");
  addUrl("/html-sitemap", 0.5, "monthly");

  const pages = Array.isArray(strapiData?.pages) ? strapiData.pages : [];
  for (const p of pages) {
    const slug = String(p.slug || "").replace(/^\/+|\/+$/g, "");
    if (!slug || EXCLUDED_SLUGS.has(slug)) continue;
    addUrl(`/${slug}`, 0.7, "weekly");
  }

  const [projects, posts, press] = await Promise.all([
    getProjects({}).catch(() => []),
    getPosts().catch(() => []),
    getPressReleases().catch(() => []),
  ]);

  for (const proj of projects) {
    if (proj?.hasDetail && proj?.slug) {
      addUrl(`/properties/${proj.slug}`, 0.8, "weekly");
    }
  }
  for (const post of posts) {
    if (post?.slug) addUrl(`/blog/${post.slug}`, 0.6, "monthly");
  }
  for (const pr of press) {
    if (pr?.slug) addUrl(`/press-release-listing/${pr.slug}`, 0.6, "monthly");
  }

  return Array.from(urls.values());
}
