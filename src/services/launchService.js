// FILE: src/services/launchService.js
import { launches, launchesPage } from "@/data/launches";
import { enrichCatalogItem } from "@/data/projects";
import { getStrapiContent } from "@/services/strapiService";
import { getStrapiMedia, getStrapiMediaCaption } from "@/utils/media";

// Strapi CMS -> API_URL -> local data fallback.
export async function getLaunches({ revalidate = 60 } = {}) {
  const strapiData = await getStrapiContent({ revalidate });
  if (Array.isArray(strapiData?.projects)) {
    const cmsLaunches = strapiData.projects
      .filter((p) => p.is_latest_launch)
      .sort((a, b) => (a.launch_order ?? 100) - (b.launch_order ?? 100))
      .map((p) => ({
        slug: p.slug,
        name: p.name,
        category: p.category || "residential",
        status: p.status || "ongoing",
        description: p.launch_description || p.tagline || "",
        type: p.project_type || "",
        propertyType: p.project_type || "",
        city: p.city || "",
        citySlug: p.city_slug || "",
        availability: p.availability || "",
        priceFrom: p.price_band && !/xxxx/i.test(p.price_band) ? p.price_band : "",
        priceBand: p.price_band || "",
        soldOut: Boolean(p.sold_out),
        image: getStrapiMedia(p.image) || p.image_url || "",
        imageCredit: getStrapiMediaCaption(p.image),
        ...(p.href ? { href: p.href } : {}),
      }))
      .map(enrichCatalogItem);
    return cmsLaunches;
  }

  if (Array.isArray(strapiData?.sections?.latestLaunches)) {
    return strapiData.sections.latestLaunches.map(enrichCatalogItem);
  }

  const base = process.env.API_URL;
  if (base) {
    try {
      const res = await fetch(`${base}/launches`, {
        next: { revalidate, tags: ["strapi-content"] },
      });
      if (res.ok) {
        const json = await res.json();
        return Array.isArray(json) ? json.map(enrichCatalogItem) : json;
      }
    } catch (err) {
      console.error("getLaunches failed:", err);
    }
  }
  return launches.map(enrichCatalogItem);
}

export async function getLaunchesPage({ revalidate = 60 } = {}) {
  const strapiData = await getStrapiContent({ revalidate });
  const cmsPage = strapiData?.sections?.latestLaunchesPage;
  const pageEntry = Array.isArray(strapiData?.pages)
    ? strapiData.pages.find((p) => p.slug === "latest-launches")
    : null;
  const pSecs = Array.isArray(pageEntry?.contentSections) ? pageEntry.contentSections : [];
  const mastheadSec = pSecs.find((c) => c.__component === "sections.page-masthead");
  const ctaSec = pSecs.find((c) => c.__component === "sections.launches-cta");

  if (mastheadSec || ctaSec) {
    const breadcrumb = Array.isArray(mastheadSec?.breadcrumb) && mastheadSec.breadcrumb.length > 0
      ? mastheadSec.breadcrumb.map((b) => ({ label: b.label, ...(b.href ? { href: b.href } : {}) }))
      : undefined;
    return {
      ...launchesPage,
      ...(cmsPage || {}),
      eyebrow: mastheadSec?.back_label || cmsPage?.eyebrow || launchesPage.eyebrow,
      homeLabel: mastheadSec?.home_label || cmsPage?.homeLabel || "Home",
      title: mastheadSec?.title || pageEntry?.heading || cmsPage?.title || launchesPage.title,
      lede: mastheadSec?.lede || pageEntry?.description || cmsPage?.lede || launchesPage.lede,
      ...(breadcrumb ? { breadcrumb } : {}),
      seo: pageEntry?.seo ? {
        title: pageEntry.seo.metaTitle || mastheadSec?.title || launchesPage.title,
        description: pageEntry.seo.metaDescription || mastheadSec?.lede || launchesPage.lede,
      } : undefined,
      cta: {
        ...launchesPage.cta,
        ...(cmsPage?.cta || {}),
        ...(ctaSec ? {
          eyebrow: ctaSec.eyebrow || launchesPage.cta.eyebrow,
          title: ctaSec.title || launchesPage.cta.title,
          text: ctaSec.text || launchesPage.cta.text,
          primary: {
            label: ctaSec.primary_label || launchesPage.cta.primary.label,
            href: ctaSec.primary_href || launchesPage.cta.primary.href,
          },
          secondary: {
            label: ctaSec.secondary_label || launchesPage.cta.secondary.label,
            href: ctaSec.secondary_href || launchesPage.cta.secondary.href,
          },
          cardRegisterLabel: ctaSec.card_register_label || "Register interest",
          cardRegisterHref: ctaSec.card_register_href || "/contact-us",
          cardExploreLabel: ctaSec.card_explore_label || "Explore",
          tabAllLabel: ctaSec.tab_all_label || "All launches",
          tabNewLabel: ctaSec.tab_new_label || "Newly launched",
          tabAvailableLabel: ctaSec.tab_available_label || "Now available",
          statNewLabel: ctaSec.stat_new_label || "Newly launched",
          statAvailableLabel: ctaSec.stat_available_label || "Now available",
          statTotalLabel: ctaSec.stat_total_label || "Total launches",
          statTotalFilteredLabel: ctaSec.stat_total_filtered_label || "Total projects",
          seeMoreLabel: ctaSec.see_more_label || "See more",
          seeLessLabel: ctaSec.see_less_label || "See less",
          emptyLabel: ctaSec.empty_label || "No launches in this list yet.",
          residentialLabel: ctaSec.residential_label || "Residential",
          commercialLabel: ctaSec.commercial_label || "Commercial",
          filterAriaLabel: ctaSec.filter_aria_label || "Filter launches",
          filterTypeLabel: ctaSec.filter_type_label || "Property Type",
          filterCityLabel: ctaSec.filter_city_label || "City",
          filterPriceLabel: ctaSec.filter_price_label || "Price Range",
          filterAnyLabel: ctaSec.filter_any_label || "Any",
          filterResetLabel: ctaSec.filter_reset_label || "Reset filters",
          filterEmptyLabel: ctaSec.filter_empty_label || "No launches match the selected filters.",
        } : {}),
      },
    };
  }

  if (cmsPage && typeof cmsPage === "object") {
    return {
      ...launchesPage,
      ...cmsPage,
      ...(pageEntry?.heading && !cmsPage.title ? { title: pageEntry.heading } : {}),
      ...(pageEntry?.description && !cmsPage.lede ? { lede: pageEntry.description } : {}),
    };
  }
  return launchesPage;
}
