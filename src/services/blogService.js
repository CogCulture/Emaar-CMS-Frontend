import { posts } from "@/data/blog";
import { getStrapiContent } from "@/services/strapiService";
import { getStrapiMedia, getStrapiMediaCaption, getStrapiMediaAlt } from "@/utils/media";

const sortNewest = (list) => [...list].sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));

export async function getPosts({ revalidate = 60 } = {}) {
  const strapiData = await getStrapiContent({ revalidate });
  // When Strapi answered, it is the source of truth (even with zero posts);
  // the bundled data/blog.js is only for when Strapi is unreachable.
  const strapiAnswered = Array.isArray(strapiData?.articles);
  const cmsArticles = strapiAnswered
    ? strapiData.articles.filter((a) => a.slug && (a.sections || a.intro || a.read_time || a.date))
    : [];
  if (strapiAnswered) {
    return sortNewest(
      cmsArticles.map((a) => ({
        slug: a.slug,
        title: a.title || "",
        date: a.date || String(a.publishedAt || a.createdAt || "").slice(0, 10),
        category: a.category?.data?.attributes?.name || "Guides",
        readTime: a.read_time || "",
        featured: Boolean(a.featured),
        image: getStrapiMedia(a.cover) || a.image_url || "/images/blog1.jpg",
        imageCredit: getStrapiMediaCaption(a.cover),
        imageAlt: getStrapiMediaAlt(a.cover),
        excerpt: a.excerpt || a.description || "",
        intro: Array.isArray(a.intro) ? a.intro : (a.intro ? [String(a.intro)] : []),
        sections: Array.isArray(a.sections) ? a.sections : [],
      }))
    );
  }

  if (Array.isArray(strapiData?.sections?.blogPosts)) {
    return sortNewest(strapiData.sections.blogPosts);
  }

  const base = process.env.API_URL;
  if (base) {
    try {
      const res = await fetch(`${base}/blog`, {
        next: { revalidate, tags: ["strapi-content"] },
      });
      if (res.ok) return sortNewest(await res.json());
    } catch (err) {
      console.error("getPosts failed:", err);
    }
  }
  return sortNewest(posts);
}

export async function getPostBySlug(slug, { revalidate = 60 } = {}) {
  const all = await getPosts({ revalidate });
  return all.find((p) => p.slug === slug) ?? null;
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}
