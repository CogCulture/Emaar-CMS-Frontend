// FILE: src/components/CmsPage.jsx
// Shared renderer for Strapi-driven pages. Used by the [...slug] catch-all and
// by the few real routes that sit under an existing dynamic segment (where the
// catch-all never gets a look in), so all of them behave identically.

import { notFound } from "next/navigation";
import { getDynamicPageBySlug } from "@/services/pageService";
import { getProjects } from "@/services/projectService";
import { getLaunches } from "@/services/launchService";
import { mergeCatalog } from "@/data/projects";
import DynamicStrapiPage from "@/components/DynamicStrapiPage";
import { pageTitle } from "@/utils/title";

const LISTING_COMPONENT = "sections.project-listing";
const FILTER_KEYS = ["type", "city", "price"];

// Only pages that actually hold a listing section pay for the project fetch.
async function loadCatalog(page) {
  const sections = Array.isArray(page?.contentSections) ? page.contentSections : [];
  if (!sections.some((s) => s?.__component === LISTING_COMPONENT)) return [];
  const [launches, projects] = await Promise.all([
    getLaunches().catch(() => []),
    getProjects().catch(() => []),
  ]);
  return mergeCatalog(launches, projects);
}

export function readFilters(sp) {
  return Object.fromEntries(
    FILTER_KEYS.map((k) => {
      const v = Array.isArray(sp?.[k]) ? sp[k][0] : sp?.[k];
      return [k, typeof v === "string" && v.trim() ? v.trim().toLowerCase() : "any"];
    })
  );
}

export async function cmsPageMetadata(slug, canonical = `/${slug}`) {
  const page = await getDynamicPageBySlug(slug);
  if (!page) return {};

  const { title, description, image, keywords } = page.seo || {};
  const heading = pageTitle(title || page.heading || page.shortName || slug);
  const text = description || page.description || "";

  return {
    title: heading,
    description: text,
    ...(keywords ? { keywords } : {}),
    alternates: { canonical },
    openGraph: { title: heading, description: text, images: image ? [image] : [] },
  };
}

export default async function CmsPage({ slug, searchParams }) {
  const page = await getDynamicPageBySlug(slug);
  if (!page) notFound();

  const sp = (await searchParams) || {};
  const catalog = await loadCatalog(page);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: page.seo?.title || page.heading || page.shortName || slug,
    description: page.seo?.description || page.description || "",
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "/" },
        { "@type": "ListItem", position: 2, name: page.shortName || page.heading || slug },
      ],
    },
  };


  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <DynamicStrapiPage page={page} catalog={catalog} listingFilters={readFilters(sp)} />
    </>
  );
}
