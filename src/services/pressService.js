import { pressReleases } from "@/data/pressReleases";
import { getStrapiContent } from "@/services/strapiService";
import { getStrapiMedia, getStrapiMediaCaption, getStrapiMediaAlt } from "@/utils/media";

function mapStrapiPress(p) {
  const paragraphs = typeof p.paragraphs === "string"
    ? p.paragraphs.split(/\r?\n\s*\r?\n/).map((x) => x.trim()).filter(Boolean)
    : (Array.isArray(p.paragraphs) ? p.paragraphs : []);
  return {
    slug: p.slug,
    title: p.title,
    date: p.date || "",
    category: p.category || "Press Release",
    subtitle: p.subtitle || "",
    description: p.description || "",
    image: getStrapiMedia(p.image) || p.image_url || "",
    imageCredit: getStrapiMediaCaption(p.image),
    imageAlt: getStrapiMediaAlt(p.image),
    imageFit: p.image_fit || "cover",
    paragraphs,
    about: p.about || "",
    aboutLabel: p.about_label || "About Emaar India",
    contactsLabel: p.contacts_label || "For more information",
    backLabel: p.back_label || "Back to listings",
    backHref: p.back_href || "/media",
    seo: p.seo
      ? {
          title: p.seo.metaTitle || "",
          description: p.seo.metaDescription || "",
          image: getStrapiMedia(p.seo.shareImage) || "",
        }
      : null,
    contacts: Array.isArray(p.contacts)
      ? p.contacts.map((g) => ({
          org: g.org,
          people: Array.isArray(g.people) ? g.people : [],
        }))
      : [],
  };
}

const newestFirst = (a, b) => String(b.date || "").localeCompare(String(a.date || ""));

// When Strapi answers, it is the source of truth — even with zero releases.
// The local data file is only a fallback for when Strapi is unreachable, so a
// release deleted in the CMS can never stay live from the bundled copy.
export async function getPressReleases({ revalidate = 60 } = {}) {
  const strapiData = await getStrapiContent({ revalidate });
  if (Array.isArray(strapiData?.pressReleases)) {
    return strapiData.pressReleases.map(mapStrapiPress).sort(newestFirst);
  }
  if (Array.isArray(strapiData?.sections?.pressReleases)) {
    return strapiData.sections.pressReleases;
  }

  const base = process.env.API_URL;
  if (base) {
    try {
      const res = await fetch(`${base}/press-releases`, {
        next: { revalidate, tags: ["strapi-content"] },
      });
      if (res.ok) return await res.json();
    } catch (err) {
      console.error("getPressReleases failed:", err);
    }
  }
  return pressReleases;
}

export async function getPressReleaseBySlug(slug, { revalidate = 60 } = {}) {
  const strapiData = await getStrapiContent({ revalidate });
  if (Array.isArray(strapiData?.pressReleases)) {
    const match = strapiData.pressReleases.find((p) => p.slug === slug);
    return match ? mapStrapiPress(match) : null;
  }
  if (Array.isArray(strapiData?.sections?.pressReleases)) {
    const match = strapiData.sections.pressReleases.find((p) => p.slug === slug);
    if (match) return match;
  }

  const base = process.env.API_URL;
  if (base) {
    try {
      const res = await fetch(`${base}/press-releases/${slug}`, {
        next: { revalidate, tags: ["strapi-content"] },
      });
      if (res.ok) return await res.json();
      if (res.status === 404) return null;
    } catch (err) {
      console.error(`getPressReleaseBySlug("${slug}") failed:`, err);
    }
  }
  return pressReleases.find((p) => p.slug === slug) ?? null;
}
