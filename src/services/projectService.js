// FILE: src/services/projectService.js
import { projects, enrichCatalogItem } from "@/data/projects";
import { getStrapiContent } from "@/services/strapiService";
import { getStrapiMedia, getStrapiMediaCaption } from "@/utils/media";

function mapStrapiProject(p) {
  return {
    slug: p.slug,
    name: p.name,
    category: p.category || "residential",
    status: p.status || "ongoing",
    tagline: p.tagline || "",
    type: p.project_type || "",
    soldOut: Boolean(p.sold_out),
    image: getStrapiMedia(p.image) || p.image_url || "",
    imageCredit: getStrapiMediaCaption(p.image),
    ...(p.href ? { href: p.href } : {}),
    city: p.city || "",
    citySlug: p.city_slug || "",
    availability: p.availability || "",
    priceFrom: p.price_band && !/xxxx/i.test(p.price_band) ? p.price_band : "",
    priceBand: p.price_band || "",
    isLaunch: Boolean(p.is_latest_launch),
    hasDetail: p.has_detail_page,
    order: typeof p.order === "number" ? p.order : 100,
  };
}

// Strapi CMS -> API_URL -> local data fallback.
export async function getProjects({ category, status, revalidate = 60 } = {}) {
  const strapiData = await getStrapiContent({ revalidate });
  // Strapi answered -> it is the source of truth, even with zero projects.
  if (Array.isArray(strapiData?.projects)) {
    return strapiData.projects
      .map((p) => enrichCatalogItem(mapStrapiProject(p)))
      .filter((x) => (!category || x.category === category) && (!status || x.status === status))
      .sort((a, b) => a.order - b.order);
  }
  if (Array.isArray(strapiData?.sections?.projects)) {
    return strapiData.sections.projects
      .filter((x) => (!category || x.category === category) && (!status || x.status === status))
      .map(enrichCatalogItem);
  }

  const base = process.env.API_URL;
  if (base) {
    try {
      const qs = new URLSearchParams({ category, status }).toString();
      const res = await fetch(`${base}/projects?${qs}`, {
        next: { revalidate, tags: ["strapi-content"] },
      });
      if (res.ok) {
        const json = await res.json();
        return Array.isArray(json) ? json.map(enrichCatalogItem) : json;
      }
    } catch (err) {
      console.error("getProjects failed:", err);
    }
  }
  return projects
    .filter((x) => (!category || x.category === category) && (!status || x.status === status))
    .map(enrichCatalogItem);
}
