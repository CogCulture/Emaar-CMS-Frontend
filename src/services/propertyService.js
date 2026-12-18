import { properties } from "@/data/properties";
import { getStrapiContent } from "@/services/strapiService";
import { projects as localProjects } from "@/data/projects";
import { getStrapiMedia, getStrapiMediaCaption } from "@/utils/media";

// Editors type links as "youtube.com/..." or "www.x.com"; without a scheme the
// browser treats them as paths on this site. Site paths, anchors, mailto/tel
// and full URLs pass through.
export function normalizeHref(raw) {
  const href = String(raw || "").trim();
  if (!href) return null;
  if (/^(https?:|mailto:|tel:|\/|#|\?)/i.test(href)) return href;
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/|$|\?|#|:)/i.test(href)) return `https://${href}`;
  return null;
}

function mapHeroButton(b) {
  const label = String(b?.label || "").trim();
  if (!label) return null;
  const variant = b.style === "primary" ? "solid" : "outline";
  const action = b.action || (b.file?.data ? "file" : b.link ? "link" : "enquiry_form");

  if (action === "enquiry_form") return { label, type: "enquire", variant };

  const href = action === "file" ? getStrapiMedia(b.file) : normalizeHref(b.link);
  if (!href) return null; // a link/file button with nothing to open is dropped, not rendered dead
  const external = b.new_tab !== false;
  return { label, href, variant, external };
}

function mergePropertyFromPage(baseProperty, pageEntry, fallbackProperty, slug) {
  const secs = Array.isArray(pageEntry?.contentSections) ? pageEntry.contentSections : [];
  const detailComp = secs.find((c) => c.__component === "sections.property-detail");
  const overviewComp = secs.find((c) => c.__component === "sections.property-overview");
  const highlightsComp = secs.find((c) => c.__component === "sections.property-highlights");
  const amenitiesComp = secs.find((c) => c.__component === "sections.property-amenities");
  const galleryComps = secs.filter((c) => c.__component === "sections.property-gallery");
  const connectivityComp = secs.find((c) => c.__component === "sections.property-connectivity");
  const locComp = secs.find((c) => c.__component === "sections.property-location");
  const faqComp = secs.find((c) => c.__component === "sections.faq-section");

  const base = baseProperty || fallbackProperty;
  if (!base && !pageEntry) return null;

  const name = detailComp?.title || base?.name || pageEntry?.heading || pageEntry?.shortName || slug;

  // Hero
  const baseHero = base?.hero || {};
  // CMS hero buttons win; with a CMS property page but no buttons, show the
  // enquiry button only (never the bundled data's links); bundled buttons are
  // used only when Strapi has no property detail at all.
  const cmsButtons = Array.isArray(detailComp?.buttons)
    ? detailComp.buttons.map(mapHeroButton).filter(Boolean)
    : [];
  const ctas = cmsButtons.length > 0
    ? cmsButtons
    : detailComp
      ? [{ label: "Register Interest", type: "enquire", variant: "solid" }]
      : (Array.isArray(baseHero.ctas) ? baseHero.ctas.map((c) => ({ ...c })) : []);

  const hero = {
    ...baseHero,
    image: {
      desktop: getStrapiMedia(detailComp?.hero_image) || baseHero.image?.desktop || "/images/hero-poster.webp",
      mobile: getStrapiMedia(detailComp?.mobile_hero_image) || baseHero.image?.mobile,
      alt: detailComp?.hero_image?.data?.attributes?.alternativeText || detailComp?.title || baseHero.image?.alt || name,
      credit: getStrapiMediaCaption(detailComp?.hero_image),
      mobileCredit: getStrapiMediaCaption(detailComp?.mobile_hero_image),
    },
    eyebrow: detailComp?.eyebrow ?? baseHero.eyebrow ?? detailComp?.kicker ?? "",
    title: detailComp?.title || baseHero.title || name,
    reraLabel: detailComp?.rera_label || "+ RERA Details",
    disclaimer: detailComp?.disclaimer
      ? detailComp.disclaimer.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
      : (baseHero.disclaimer || []),
    ctas,
  };

  // Overview
  const baseOverview = base?.overview;
  let overview = baseOverview;
  if (overviewComp || baseOverview) {
    const summaryBase = baseOverview?.summary || {};
    const summary = {
      ...summaryBase,
      ...(overviewComp?.price_label ? { priceLabel: overviewComp.price_label } : {}),
      ...(overviewComp?.price_from ? { priceFrom: overviewComp.price_from } : {}),
      ...(overviewComp?.category ? { category: overviewComp.category } : {}),
      ...(overviewComp?.property_type ? { type: overviewComp.property_type } : {}),
      ...(overviewComp?.category_label ? { categoryLabel: overviewComp.category_label } : {}),
      ...(overviewComp?.type_label ? { typeLabel: overviewComp.type_label } : {}),
    };
    overview = {
      ...(baseOverview || {}),
      eyebrow: overviewComp?.eyebrow || baseOverview?.eyebrow || "Overview",
      title: overviewComp?.title || baseOverview?.title || name,
      lede: overviewComp?.lede || detailComp?.lede || baseOverview?.lede || pageEntry?.description || "",
      ...(Object.values(summary).some(Boolean) ? { summary } : {}),
      keyFactsLabel: overviewComp?.key_facts_label || baseOverview?.keyFactsLabel || "Key facts",
      keyFacts: Array.isArray(overviewComp?.key_facts) && overviewComp.key_facts.length > 0
        ? overviewComp.key_facts.map((f) => ({
            icon: typeof f.icon === "string" ? f.icon : "",
            iconMedia: getStrapiMedia(f.icon) || (typeof f.icon === "string" && f.icon.startsWith("/") ? f.icon : null),
            text: f.text,
          }))
        : (baseOverview?.keyFacts || []),
    };
  }

  // Highlights
  const baseHighlights = base?.highlights;
  const highlights = highlightsComp
    ? {
        ...(baseHighlights || {}),
        eyebrow: highlightsComp.eyebrow || baseHighlights?.eyebrow || "Highlights",
        items: Array.isArray(highlightsComp.items) && highlightsComp.items.length > 0
          ? highlightsComp.items.map((it, idx) => {
              const cmsImage = getStrapiMedia(it.image);
              const fallbackImage = baseHighlights?.items?.[idx]?.image;
              const missingUpload = /\/uploads\/highlight-[12]\.webp$/i.test(cmsImage || "");
              return {
                title: it.title,
                text: it.text,
                image: {
                  src:
                    (missingUpload ? fallbackImage?.src : cmsImage) ||
                    fallbackImage?.src ||
                    "/images/hero-poster.webp",
                  alt:
                    it.image?.data?.attributes?.alternativeText ||
                    fallbackImage?.alt ||
                    it.title ||
                    "",
                  credit: getStrapiMediaCaption(it.image),
                },
              };
            })
          : (baseHighlights?.items || []),
      }
    : baseHighlights;

  // Amenities
  const baseAmenities = base?.amenities;
  const amenities = amenitiesComp
    ? {
        ...(baseAmenities || {}),
        eyebrow: amenitiesComp.eyebrow || baseAmenities?.eyebrow || "Amenities",
        title: amenitiesComp.title || baseAmenities?.title || "Amenities",
        text: amenitiesComp.text || baseAmenities?.text || "",
        items: Array.isArray(amenitiesComp.items) && amenitiesComp.items.length > 0
          ? amenitiesComp.items.map((a) => ({
              icon: typeof a.icon === "string" ? a.icon : "",
              iconMedia: getStrapiMedia(a.icon) || (typeof a.icon === "string" && a.icon.startsWith("/") ? a.icon : null),
              label: a.label,
            }))
          : (baseAmenities?.items || []),
      }
    : baseAmenities;

  // Gallery
  const baseGallery = base?.gallery;
  const galleryHasMedia = galleryComps.some((g) => Array.isArray(g.images?.data) && g.images.data.length > 0);
  const gallery = galleryHasMedia
    ? {
        ...(baseGallery || {}),
        eyebrow: galleryComps[0]?.eyebrow || baseGallery?.eyebrow || "Gallery",
        tabs: galleryComps
          .filter((g) => Array.isArray(g.images?.data) && g.images.data.length > 0)
          .map((g, idx) => ({
            key: `gallery-${idx}`,
            label: g.tab_label || g.title || `Gallery ${idx + 1}`,
            title: g.title || "",
            text: g.text || "",
            images: g.images.data
              .map((m) => ({
                src: getStrapiMedia({ data: m }),
                alt: m.attributes?.alternativeText || g.title || name,
                credit: getStrapiMediaCaption({ data: m }),
              }))
              .filter((x) => x.src),
          })),
      }
    : baseGallery;

  // Connectivity
  const baseConnectivity = base?.connectivity;
  const connectivity = connectivityComp
    ? {
        ...(baseConnectivity || {}),
        title: connectivityComp.title || baseConnectivity?.title || "Connectivity",
        text: connectivityComp.text
          ? connectivityComp.text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
          : (baseConnectivity?.text || []),
        stats: Array.isArray(connectivityComp.stats) && connectivityComp.stats.length > 0
          ? connectivityComp.stats.map((s) => ({
              icon: typeof s.icon === "string" ? s.icon : "",
              iconMedia: getStrapiMedia(s.icon) || (typeof s.icon === "string" && s.icon.startsWith("/") ? s.icon : null),
              value: s.value,
              label: s.label,
              subtext: s.subtext,
            }))
          : (baseConnectivity?.stats || []),
      }
    : baseConnectivity;

  // Location
  const baseLocation = base?.location;
  const mapMode = locComp?.map_mode === "image" ? "image" : "location";
  const mapImage = getStrapiMedia(locComp?.map_image);
  const mapImageCredit = getStrapiMediaCaption(locComp?.map_image);
  const compEmbedUrl = typeof locComp?.embed_url === "string" ? locComp.embed_url.trim() : "";
  const resolvedEmbedUrl =
    compEmbedUrl ||
    (baseLocation?.embedUrl !== undefined ? baseLocation.embedUrl : fallbackProperty?.location?.embedUrl);
  const location = baseLocation || locComp
    ? {
        ...(fallbackProperty?.location || {}),
        ...(baseLocation || {}),
        ...(locComp?.eyebrow ? { eyebrow: locComp.eyebrow } : {}),
        ...(locComp?.map_title ? { mapTitle: locComp.map_title } : {}),
        ...(locComp?.open_url ? { openUrl: locComp.open_url } : {}),
        ...(locComp?.open_label ? { openLabel: locComp.open_label } : {}),
        ...(locComp?.latitude ? { latitude: locComp.latitude } : {}),
        ...(locComp?.longitude ? { longitude: locComp.longitude } : {}),
        ...(locComp ? { mapMode } : {}),
        ...(mapImage ? { mapImage, mapImageCredit } : {}),
        ...(resolvedEmbedUrl !== undefined ? { embedUrl: resolvedEmbedUrl } : {}),
      }
    : undefined;

  const seoImage =
    getStrapiMedia(pageEntry?.seo?.shareImage || pageEntry?.seo?.metaImage) ||
    base?.seo?.image ||
    hero.image.desktop;

  return {
    ...(base || {}),
    slug,
    name,
    seo: {
      ...(base?.seo || {}),
      title: pageEntry?.seo?.metaTitle || base?.seo?.title || name,
      description: pageEntry?.seo?.metaDescription || base?.seo?.description || pageEntry?.description || "",
      image: seoImage,
    },
    breadcrumb: {
      homeLabel: detailComp?.home_label || base?.breadcrumb?.homeLabel || "Home",
      homeHref: detailComp?.home_href || base?.breadcrumb?.homeHref || "/",
    },
    hero,
    overview,
    highlights,
    gallery,
    amenities,
    location,
    connectivity,
    faq: faqComp
      ? {
          title: faqComp.title || "Frequently asked questions",
          lede: faqComp.lede || "",
          items: (Array.isArray(faqComp.items) ? faqComp.items : [])
            .map((i) => ({ question: i.question || i.q || "", answer: i.answer || i.a || "" }))
            .filter((i) => i.question && i.answer),
        }
      : null,
  };
}

async function resolvePropertyBySlug(slug, revalidate, strapiData) {
  const fallbackProperty = properties.find((p) => p.slug === slug) ?? null;
  const pageEntry = Array.isArray(strapiData?.pages)
    ? strapiData.pages.find((p) => p.slug === `properties/${slug}` || p.slug === slug)
    : null;

  if (Array.isArray(strapiData?.sections?.properties)) {
    const match = strapiData.sections.properties.find((p) => p.slug === slug);
    if (match) return mergePropertyFromPage(match, pageEntry, fallbackProperty, slug);
  }

  const strapiAnswered = Array.isArray(strapiData?.pages) && strapiData.pages.length > 0;
  if (strapiAnswered && !pageEntry) return null;

  const base = process.env.API_URL;
  if (base) {
    try {
      const res = await fetch(`${base}/properties/${slug}`, {
        next: { revalidate, tags: ["strapi-content"] },
      });
      if (res.ok) return mergePropertyFromPage(await res.json(), pageEntry, fallbackProperty, slug);
      if (res.status === 404 && !pageEntry) return null;
    } catch (err) {
      console.error(`getPropertyBySlug("${slug}") failed:`, err);
    }
  }
  return mergePropertyFromPage(fallbackProperty, pageEntry, fallbackProperty, slug);
}

const LISTING_CRUMBS = {
  residential: { label: "Residential", href: "/properties/residential" },
  commercial: { label: "Commercial", href: "/properties/commercial" },
};

// Category for a property page: the CMS Projects collection decides (matched
// by slug or by an href pointing at this page); the bundled catalog is only
// consulted when Strapi did not answer.
function propertyCategory(slug, strapiData) {
  const own = (p) =>
    p?.slug === slug ||
    String(p?.href || "").replace(/\/+$/, "").endsWith(`/properties/${slug}`);
  const list = Array.isArray(strapiData?.projects) ? strapiData.projects : localProjects;
  const cat = String(list.find(own)?.category || "").toLowerCase();
  return LISTING_CRUMBS[cat] ? cat : null;
}

function withTrail(property, slug, strapiData) {
  if (!property) return property;
  const { homeLabel = "Home", homeHref = "/" } = property.breadcrumb || {};
  const own = String(property.category || "").toLowerCase();
  const category = LISTING_CRUMBS[own] ? own : propertyCategory(slug, strapiData);
  const trail = [
    { label: homeLabel, href: homeHref },
    ...(category ? [LISTING_CRUMBS[category]] : []),
    { label: property.name, href: `/properties/${slug}` },
  ];
  return { ...property, category, breadcrumb: { ...property.breadcrumb, trail } };
}

export async function getPropertyBySlug(slug, { revalidate = 60 } = {}) {
  const strapiData = await getStrapiContent({ revalidate });
  const property = await resolvePropertyBySlug(slug, revalidate, strapiData);
  return withTrail(property, slug, strapiData);
}
