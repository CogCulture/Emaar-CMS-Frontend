import { cache } from "react";
import { header } from "@/data/header";
import { footer } from "@/data/footer";
import { home } from "@/data/home";
import { about } from "@/data/about";
import { contact } from "@/data/contact";
import { faq } from "@/data/faq";
import { foundation } from "@/data/foundation";
import { awards } from "@/data/awards";
import { environmentalPolicy } from "@/data/environmentalPolicy";
import { investor } from "@/data/investor";
import { media } from "@/data/media";
import { compliance } from "@/data/compliance";
import { blog } from "@/data/blog";
import { careers } from "@/data/careers";
import { privacyPolicy } from "@/data/privacyPolicy";
import { terms } from "@/data/terms";
import { getStrapiContent } from "@/services/strapiService";
import { getStrapiMedia, getStrapiMediaCaption, getStrapiMediaAlt } from "@/utils/media";
import { pageTitle } from "@/utils/title";

const mock = {
  header,
  footer,
  home,
  about,
  contact,
  faq,
  foundation,
  awards,
  environmentalPolicy,
  investor,
  media,
  compliance,
  blog,
  careers,
  privacyPolicy,
  terms,
  "about-emaar": about,
  "contact-us": contact,
  "terms-and-conditions": terms,
  "privacy-policy": privacyPolicy,
  "investor-relations": investor,
};

// Route slug -> site_sections key (content stored by the CMS sync scripts).
const SECTION_ALIASES = {
  about: "about",
  "about-emaar": "about",
  contact: "contact",
  "contact-us": "contact",
  terms: "terms",
  "terms-and-conditions": "terms",
  privacyPolicy: "privacyPolicy",
  "privacy-policy": "privacyPolicy",
  investor: "investor",
  "investor-relations": "investor",
  awards: "awards",
  "about-emaar/awards": "awards",
  foundation: "foundation",
  "about-emaar/emaar-foundation": "foundation",
  environmentalPolicy: "environmentalPolicy",
  "about-emaar/environmental-policy": "environmentalPolicy",
  htmlSitemap: "htmlSitemap",
  "html-sitemap": "htmlSitemap",
};

const HOME_IMAGE_ALIASES = {
  "/images/business/digital-greens/01.webp": "/images/business/digital-greens/Digital-Greens1.webp",
  "/images/business/digital-greens/02.webp": "/images/business/digital-greens/Digital-Greens2.webp",
  "/images/business/digital-greens/03.webp": "/images/business/digital-greens/Digital-Greens3.webp",
  "/images/business/capital-tower/01.webp": "/images/business/capital-tower/Capital1.webp",
  "/images/business/capital-tower/02.webp": "/images/business/capital-tower/Capital2.webp",
  "/images/business/capital-tower/03.webp": "/images/business/capital-tower/Capital3.webp",
};

function resolveSeo(strapiSeo, fallbackSeo) {
  if (!strapiSeo) return fallbackSeo || {};
  const image = getStrapiMedia(strapiSeo.shareImage || strapiSeo.metaImage) || fallbackSeo?.image || "/images/hero-poster.webp";
  return {
    ...fallbackSeo,
    title: pageTitle(strapiSeo.metaTitle || fallbackSeo?.title || ""),
    description: strapiSeo.metaDescription || fallbackSeo?.description || "",
    image: image === "/images/hero-poster.jpg" ? "/images/hero-poster.webp" : image,
    keywords: strapiSeo.keywords || fallbackSeo?.keywords,
  };
}

// "2024-10-21" -> "21 Oct, 2024", matching the Media page's existing date style.
function mediaDate(iso) {
  const d = new Date(`${iso}T00:00:00Z`);
  if (!iso || Number.isNaN(d.getTime())) return iso || "";
  const day = String(d.getUTCDate()).padStart(2, "0");
  const month = d.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
  return `${day} ${month}, ${d.getUTCFullYear()}`;
}

function pressTabItems(releases) {
  return [...releases]
    .filter((p) => p?.slug && p?.title)
    .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))
    .map((p) => ({
      date: mediaDate(p.date),
      title: p.title,
      alt: getStrapiMediaAlt(p.image) || p.title,
      image: getStrapiMedia(p.image) || p.image_url || "",
      href: `/press-release-listing/${p.slug}`,
    }));
}

function pickKnown(base, extra) {
  if (!extra || typeof extra !== "object") return base;
  const out = { ...base };
  for (const key of Object.keys(base || {})) {
    if (extra[key] !== undefined) out[key] = extra[key];
  }
  return out;
}

function resolveHomeImage(media, fallbackImage) {
  const image = getStrapiMedia(media) || (typeof media === "string" ? media : null);
  const fallback = fallbackImage === null ? null : fallbackImage || "/images/hero-poster.webp";
  if (!image) return fallback;
  if (
    image.endsWith("/Serenity-hills_pn4khr.webp") ||
    image.endsWith("/poster.jpg")
  ) {
    return fallback;
  }
  const imagePath = image.split("?")[0];
  const alias = Object.keys(HOME_IMAGE_ALIASES).find((path) => imagePath.endsWith(path));
  return alias ? HOME_IMAGE_ALIASES[alias] : image;
}

function findHomeFallback(items, item) {
  return (
    items.find((candidate) => candidate.slug && candidate.slug === item.slug) ||
    items.find(
      (candidate) =>
        candidate.name &&
        item.name &&
        candidate.name.trim().toLowerCase() === item.name.trim().toLowerCase()
    ) ||
    {}
  );
}

function findPage(pages, slugs) {
  return pages.find((p) => slugs.includes(p.slug));
}

export async function getPage(slug, { revalidate = 0 } = {}) {
  try {
    const strapiData = await getStrapiContent({ revalidate });
    if (strapiData) {
      const { sections = {}, settings = {}, pages = [] } = strapiData;

      // 1. Header
      if (slug === "header") {
        const homePage = pages.find((p) => p.slug === "home" || p.slug === "/");
        const cSecs = Array.isArray(homePage?.contentSections) ? homePage.contentSections : [];
        const navComp = cSecs.find((c) => c.__component === "sections.navbar");
        const s = sections.header || {};
        const nData = navComp?.data || {};

        const logoSrc = getStrapiMedia(navComp?.logo_media) || navComp?.logo_src || s.logo?.src || s.logo || settings.site_logo || header.logo.src;
        const logoAlt = navComp?.logo_alt || s.logo?.alt || s.logo_alt || settings.site_logo_alt || header.logo.alt;
        const phone = navComp?.phone || s.phone || settings.contact_phone || header.contact.phone;
        const whatsapp = navComp?.whatsapp || s.whatsapp || header.contact.whatsapp;
        const ctaLabel = navComp?.cta_label || s.cta_text || s.contact?.ctaLabel || header.contact.ctaLabel;
        const rawCtaLink = navComp?.cta_link || (s.cta_action === "link" ? s.cta_link : "") || s.contact?.ctaLink || "";
        const ctaLink = rawCtaLink || header.contact.ctaLink || "";

        const cmsNav = Array.isArray(navComp?.nav_items) ? navComp.nav_items : [];
        const cmsNavItems = cmsNav
          .filter((item) => item?.label)
          .map((item) => {
            const columns = Array.isArray(item.columns)
              ? item.columns.map((column) => ({
                  title: column.title,
                  links: Array.isArray(column.links)
                    ? column.links.map((link) => ({
                        label: link.label,
                        sub: link.sub || "",
                        href: link.href,
                      }))
                    : [],
                }))
              : [];
            const rawFeature = item.feature;
            const featureImage =
              getStrapiMedia(rawFeature?.image) ||
              rawFeature?.image_url ||
              (typeof rawFeature?.image === "string" ? rawFeature.image : null);
            const feature =
              rawFeature && featureImage
                ? {
                    ...rawFeature,
                    image: featureImage,
                    alt: rawFeature.alt || rawFeature.title,
                    cta: rawFeature.cta || "Explore",
                  }
                : undefined;

            return {
              label: item.label,
              ...(item.href ? { href: item.href } : {}),
              ...(item.mega || columns.length || feature
                ? {
                    mega: {
                      eyebrow: item.panel_eyebrow || item.label,
                      meta: item.panel_meta || "",
                      columns,
                      ...(feature ? { feature } : {}),
                    },
                  }
                : {}),
            };
          });
        const nav = cmsNavItems.length
          ? cmsNavItems
          : Array.isArray(nData.nav)
            ? nData.nav
            : Array.isArray(s.nav)
              ? s.nav
              : settings.raw_settings?.header?.nav || header.nav;
        const dock = Array.isArray(navComp?.dock) && navComp.dock.length > 0
          ? navComp.dock.map((d) => ({
              key: d.key,
              label: d.label,
              type: d.item_type || "link",
              ...(d.href ? { href: d.href } : {}),
            }))
          : (Array.isArray(nData.dock) ? nData.dock : (Array.isArray(s.dock) ? s.dock : (settings.raw_settings?.header?.dock || header.dock)));
        const dockSearch = (navComp?.dock_search_label || navComp?.dock_search_cta)
          ? {
              label: navComp.dock_search_label || header.dockSearch.label,
              cta: navComp.dock_search_cta || header.dockSearch.cta,
            }
          : (nData.dockSearch || s.dockSearch || settings.raw_settings?.header?.dockSearch || header.dockSearch);
        const mobileMenu = Array.isArray(navComp?.mobile_menu) && navComp.mobile_menu.length > 0
          ? navComp.mobile_menu.map((m) => ({ label: m.label, href: m.href || "#" }))
          : (nData.mobileMenu || s.mobileMenu || settings.raw_settings?.header?.mobileMenu || header.mobileMenu);

        const searchComp = cSecs.find((c) => c.__component === "sections.search-filter");
        const rawFilterGroups = Array.isArray(searchComp?.filter_groups) && searchComp.filter_groups.length > 0
          ? searchComp.filter_groups
          : searchComp?.filters;
        const searchFilters = Array.isArray(rawFilterGroups) && rawFilterGroups.length > 0
          ? rawFilterGroups.map((f) => ({
              key: f.key,
              label: f.label,
              bar: Boolean(f.bar),
              ...(f.wide ? { wide: true } : {}),
              options: Array.isArray(f.options) ? f.options.map((o) => ({ value: o.value, label: o.label })) : [],
            }))
          : null;

        const normalizeHref = (val, kind) => {
          const raw = String(val || "").trim();
          if (!raw) return kind === "whatsapp" ? header.contact.whatsapp : header.contact.phone;
          if (/^(tel:|mailto:|https?:|\/|#)/i.test(raw)) return raw;
          return kind === "whatsapp"
            ? `https://wa.me/${raw.replace(/[^0-9]/g, "")}`
            : `tel:${raw.replace(/\s+/g, "")}`;
        };

        const phoneHref = normalizeHref(phone, "phone");
        const whatsappHref = normalizeHref(whatsapp, "whatsapp");

        return {
          ...header,
          logo: { src: logoSrc, alt: logoAlt },
          searchLabel: navComp?.search_label || header.searchLabel || "Search",
          nav,
          dock,
          dockSearch,
          mobileMenu,
          contact: {
            ...header.contact,
            phone: phoneHref,
            phoneIcon: typeof navComp?.phone_icon === "string" ? navComp.phone_icon : "phone",
            phoneIconMedia: getStrapiMedia(navComp?.phone_icon) || getStrapiMedia(navComp?.phone_icon_media) || null,
            phoneLabel: navComp?.phone_label || "Call Emaar",
            phoneBg: navComp?.phone_bg || "",
            whatsapp: whatsappHref,
            whatsappIcon: typeof navComp?.whatsapp_icon === "string" ? navComp.whatsapp_icon : "whatsapp",
            whatsappIconMedia: getStrapiMedia(navComp?.whatsapp_icon) || getStrapiMedia(navComp?.whatsapp_icon_media) || null,
            whatsappLabel: navComp?.whatsapp_label || "Chat on WhatsApp",
            whatsappBg: navComp?.whatsapp_bg || "",
            showNavPhone: (navComp?.show_phone ?? true) !== false && Boolean(phoneHref),
            showNavWhatsapp: (navComp?.show_whatsapp ?? true) !== false && Boolean(whatsappHref),
            showFloatingPhone: (navComp?.show_floating_phone ?? true) !== false && Boolean(phoneHref),
            showFloatingWhatsapp: (navComp?.show_floating_whatsapp ?? true) !== false && Boolean(whatsappHref),
            ctaLabel,
            ctaLink,
          },
          siteMeta: {
            brandTitle: settings.brand_title || "Emaar India",
            siteUrl: settings.site_url || "",
            titleTemplate: settings.title_template || "%s | Emaar India",
            defaultDescription: settings.default_description || "",
            skipLinkLabel: settings.skip_link_label || "Skip to content",
            defaultOgImage: getStrapiMedia(settings.default_og_image) || "/images/hero-poster.webp",
          },
          enquiryModal: settings.enquiry_modal || null,
          cookieConfig: settings.cookie_config || null,
          headerSearch: settings.header_search || null,
          searchFilters,
        };
      }

      // 2. Footer
      if (slug === "footer") {
        const homePage = pages.find((p) => p.slug === "home" || p.slug === "/");
        const cSecs = Array.isArray(homePage?.contentSections) ? homePage.contentSections : [];
        const footerComp = cSecs.find((c) => c.__component === "sections.footer");
        const s = sections.footer || {};

        if (footerComp) {
          const logoSrc = getStrapiMedia(footerComp.logo_media) || footerComp.logo_src || settings.site_logo || footer.logo.src;
          const logoAlt = footerComp.logo_alt || settings.site_logo_alt || footer.logo.alt;
          const actions = Array.isArray(footerComp.actions) && footerComp.actions.length > 0
            ? footerComp.actions.map((a) => ({
                label: a.label,
                href: a.href || "#",
                action: a.action_type === "enquire" ? "enquire" : undefined,
                variant: a.variant || "outline",
                icon: a.icon && a.icon !== "none" ? a.icon : undefined,
                iconMedia: getStrapiMedia(a.icon_media) || null,
                newTab: a.new_tab,
              }))
            : footer.actions;
          const columns = Array.isArray(footerComp.columns) && footerComp.columns.length > 0
            ? footerComp.columns.map((col) => ({
                title: col.title,
                links: Array.isArray(col.links)
                  ? col.links.map((l) => ({
                      label: l.label,
                      href: l.href || "#",
                      ...(l.action_type === "enquire" ? { action: "enquire" } : {}),
                      ...(l.external ? { external: true } : {}),
                      ...(l.mobile_only ? { mobileOnly: true } : {}),
                    }))
                  : [],
              }))
            : footer.columns;
          const social = Array.isArray(footerComp.social) && footerComp.social.length > 0
            ? footerComp.social.map((it) => ({
                name: it.name || "website",
                label: it.label || it.name || "Social",
                href: it.href || "#",
                iconMedia: getStrapiMedia(it.icon_media) || null,
              }))
            : footer.social;
          const legal = Array.isArray(footerComp.legal_links) && footerComp.legal_links.length > 0
            ? footerComp.legal_links.map((l) => ({ label: l.label, href: l.href || "#" }))
            : footer.bottom.legal;

          const footerHomeFaqs = Array.isArray(footerComp.home_faqs) && footerComp.home_faqs.length > 0
            ? footerComp.home_faqs.map((f) => ({ question: f.question, answer: f.answer }))
            : undefined;
          const baseDetails = footerComp.page_details || sections.footerPageDetails || {};
          const pageDetails = {
            ...baseDetails,
            ...(footerComp.popular_searches_label ? { popularSearchesLabel: footerComp.popular_searches_label } : {}),
            ...(footerComp.home_faqs_label ? { homeFaqsLabel: footerComp.home_faqs_label } : {}),
            ...(footerHomeFaqs ? { homeFaqs: footerHomeFaqs } : {}),
          };

          return {
            ...footer,
            logo: { src: logoSrc, alt: logoAlt },
            tagline: footerComp.tagline || "",
            actions,
            columns,
            social,
            bottom: {
              exploreAll: {
                label: footerComp.explore_label || footer.bottom.exploreAll.label,
                href: footerComp.explore_href || footer.bottom.exploreAll.href,
              },
              copyright: footerComp.copyright || footer.bottom.copyright,
              legal,
            },
            pageDetails,
          };
        }

        const logoSrc = s.logo?.src || s.logo || settings.site_logo || footer.logo.src;
        const logoAlt = s.logo_alt || settings.site_logo_alt || footer.logo.alt;
        const columns = Array.isArray(s.columns) ? s.columns : (settings.raw_settings?.footer?.columns || footer.columns);
        const social = Array.isArray(s.social) ? s.social : (settings.raw_settings?.footer?.social || footer.social);
        const bottom = s.bottom ? { ...footer.bottom, ...s.bottom } : (settings.raw_settings?.footer?.bottom || footer.bottom);
        const actions = Array.isArray(s.actions) ? s.actions : (settings.raw_settings?.footer?.actions || footer.actions);

        return {
          ...footer,
          ...(s || {}),
          logo: { src: logoSrc, alt: logoAlt },
          columns,
          social,
          bottom,
          actions,
          tagline: s.tagline !== undefined ? s.tagline : (settings.raw_settings?.footer?.tagline || footer.tagline),
          pageDetails: sections.footerPageDetails || null,
        };
      }

      // 3. Home Page
      if (slug === "home") {
        const homePage = pages.find((p) => p.slug === "home" || p.slug === "/");
        const cSecs = Array.isArray(homePage?.contentSections) ? homePage.contentSections : [];

        // Dynamic components from Strapi Page contentSections
        const navComp = cSecs.find((c) => c.__component === "sections.navbar");
        const heroComp = cSecs.find((c) => c.__component === "sections.hero");
        const searchComp = cSecs.find((c) => c.__component === "sections.search-filter");
        const launchComp = cSecs.find((c) => c.__component === "sections.launches");
        const devComps = cSecs.filter((c) => c.__component === "sections.developments");
        const commComps = cSecs.filter((c) => c.__component === "sections.communities");
        const commComp = commComps[0];
        const bizComp = commComps[1];
        const showComp = cSecs.find((c) => c.__component === "sections.showcase");
        const legComp = cSecs.find((c) => c.__component === "sections.legacy");
        const pressComp = cSecs.find((c) => c.__component === "sections.press");
        const convComp = cSecs.find((c) => c.__component === "sections.converse");
        const featuredAwardsComp = cSecs.find((c) => c.__component === "sections.featured-awards");

        // Hero Media resolution
        const heroVideo = getStrapiMedia(heroComp?.desktop_video) || heroComp?.video_url || settings.hero_video || sections.hero?.video || home.hero.video;
        const heroMobileVideo = getStrapiMedia(heroComp?.mobile_video) || heroComp?.mobile_video_url || heroComp?.data?.mobileVideo || sections.hero?.mobileVideo || home.hero.mobileVideo;
        const heroPoster = resolveHomeImage(
          getStrapiMedia(heroComp?.desktop_poster) || heroComp?.poster || heroComp?.data?.poster || sections.hero?.poster,
          home.hero.poster
        );
        const heroMobilePoster = resolveHomeImage(
          getStrapiMedia(heroComp?.mobile_poster) || (typeof heroComp?.mobile_poster === "string" ? heroComp.mobile_poster : null) || heroComp?.data?.mobilePoster || sections.hero?.mobilePoster,
          home.hero.mobilePoster
        );
        const heroTitle = heroComp?.title || homePage?.heading || sections.hero?.title || home.hero.title;
        const heroSubtitle = heroComp?.description || homePage?.description || sections.hero?.subtitle || home.hero.subtitle;

        const heroData = {
          ...home.hero,
          ...(sections.hero || {}),
          ...(heroComp?.data || {}),
          title: heroTitle,
          subtitle: heroSubtitle,
          video: heroVideo,
          mobileVideo: heroMobileVideo,
          poster: heroPoster,
          mobilePoster: heroMobilePoster,
          alt: heroComp?.alt || heroComp?.data?.alt || sections.hero?.alt || home.hero.alt,
        };

        // Search & Filters
        const rawFilterGroups = Array.isArray(searchComp?.filter_groups) && searchComp.filter_groups.length > 0
          ? searchComp.filter_groups
          : searchComp?.filters;
        const cmsSearchFilters =
          Array.isArray(rawFilterGroups) && rawFilterGroups.length > 0
            ? rawFilterGroups.map((f) => ({
                key: f.key,
                label: f.label,
                bar: Boolean(f.bar),
                ...(f.wide ? { wide: true } : {}),
                options: Array.isArray(f.options)
                  ? f.options.map((o) => ({ value: o.value, label: o.label }))
                  : [],
              }))
            : null;
        const searchData = {
          ...home.search,
          ...(sections.search || {}),
          ...(searchComp?.data || {}),
          drawerTitle: searchComp?.drawer_title || searchComp?.title || settings.hero_search_placeholder || sections.search?.drawerTitle || home.search.drawerTitle,
          drawerKicker: searchComp?.drawer_kicker || searchComp?.kicker || sections.search?.drawerKicker || home.search.drawerKicker,
          ariaLabel: searchComp?.aria_label || "Search properties",
          submitLabel: searchComp?.submit_label || sections.search?.submitLabel || home.search.submitLabel,
          resultsPath: searchComp?.results_path || sections.search?.resultsPath || home.search.resultsPath,
          advancedLabel: searchComp?.advanced_label || "Advanced filters",
          resetLabel: searchComp?.reset_label || "Reset all",
          showResultsLabel: searchComp?.show_results_label || "Show",
          unitCount: typeof searchComp?.unit_count === "number" ? searchComp.unit_count : 464,
          filters: cmsSearchFilters || searchComp?.data?.filters || sections.search?.filters || home.search.filters,
        };

        // Launches
        const rawLaunchItems = Array.isArray(launchComp?.items) && launchComp.items.length > 0
          ? launchComp.items.map((it) => {
              const fallback = findHomeFallback(home.launches.items, it);
              return {
                ...fallback,
                ...it,
                image: resolveHomeImage(it.image, fallback.image),
                mobileImage: getStrapiMedia(it.mobile_image) || (typeof it.mobile_image === "string" ? it.mobile_image : null) || it.mobileImage || fallback.mobileImage,
                video: getStrapiMedia(it.video) || (typeof it.video === "string" ? it.video : null) || fallback.video,
                priceLabel: it.price_label || it.priceLabel || launchComp?.price_label || fallback.priceLabel,
                currency: it.currency ?? launchComp?.currency ?? fallback.currency,
                priceFrom: it.price_from || it.priceFrom || fallback.priceFrom,
              };
            })
          : (launchComp?.data?.items || sections.launches?.items || home.launches.items);

        const launchItems = rawLaunchItems.map((it) => {
          const fallback = findHomeFallback(home.launches.items, it);
          return {
            ...fallback,
            ...it,
            image: resolveHomeImage(it.image, fallback.image),
          };
        });

        const launchesData = {
          ...home.launches,
          ...(sections.launches || {}),
          ...(launchComp?.data || {}),
          title: launchComp?.title || sections.launches?.title || home.launches.title,
          kicker: launchComp?.kicker ?? sections.launches?.kicker ?? home.launches.kicker,
          lede: launchComp?.lede || sections.launches?.lede || home.launches.lede,
          cue: launchComp?.cue || launchComp?.data?.cue || sections.launches?.cue || home.launches.cue,
          exploreLabel: launchComp?.explore_label || launchComp?.data?.exploreLabel || sections.launches?.exploreLabel || home.launches.exploreLabel,
          registerLabel: launchComp?.register_label || launchComp?.data?.registerLabel || sections.launches?.registerLabel || home.launches.registerLabel,
          priceLabel: launchComp?.price_label || sections.launches?.priceLabel || "Starting From",
          currency: launchComp?.currency ?? sections.launches?.currency ?? "₹",
          items: launchItems,
        };

        // Landmark Developments (devComps[0])
        const dev1 = devComps[0];
        const rawDev1Items = Array.isArray(dev1?.items) && dev1.items.length > 0
          ? dev1.items.map((it) => {
              const fallback = findHomeFallback(home.developments.items, it);
              return {
                ...fallback,
                ...it,
                image: resolveHomeImage(it.image, fallback.image),
                config: it.config || fallback.config,
                priceLabel: it.price_label || it.priceLabel || dev1?.price_label || fallback.priceLabel,
                currency: it.currency ?? dev1?.currency ?? fallback.currency,
                priceFrom: it.price_from || it.priceFrom || fallback.priceFrom,
              };
            })
          : (dev1?.data?.items || sections.developments?.items || home.developments.items);
        const dev1Items = rawDev1Items.map((it) => {
          const fallback = findHomeFallback(home.developments.items, it);
          return {
            ...fallback,
            ...it,
            image: resolveHomeImage(it.image, fallback.image),
          };
        });

        const developmentsData = {
          ...home.developments,
          ...(sections.developments || {}),
          ...(dev1?.data || {}),
          title: dev1?.title || sections.developments?.title || home.developments.title,
          kicker: dev1?.kicker || sections.developments?.kicker || home.developments.kicker,
          lede: dev1?.lede || sections.developments?.lede || home.developments.lede,
          allLabel: dev1?.all_label || dev1?.data?.allLabel || sections.developments?.allLabel || home.developments.allLabel,
          allHref: dev1?.all_href || dev1?.data?.allHref || sections.developments?.allHref || home.developments.allHref,
          exploreLabel: dev1?.explore_label || dev1?.data?.exploreLabel || sections.developments?.exploreLabel || home.developments.exploreLabel,
          registerLabel: dev1?.register_label || dev1?.data?.registerLabel || sections.developments?.registerLabel || home.developments.registerLabel,
          priceLabel: dev1?.price_label || sections.developments?.priceLabel || "Starting From",
          currency: dev1?.currency ?? sections.developments?.currency ?? "₹",
          items: dev1Items,
        };

        // Projects under Development (devComps[1])
        const dev2 = devComps[1];
        const rawDev2Items = Array.isArray(dev2?.items) && dev2.items.length > 0
          ? dev2.items.map((it) => {
              const fallback = findHomeFallback(home.underDevelopment.items, it);
              return {
                ...fallback,
                ...it,
                image: resolveHomeImage(it.image, fallback.image),
                config: it.config || fallback.config,
                priceLabel: it.price_label || it.priceLabel || dev2?.price_label || fallback.priceLabel,
                currency: it.currency ?? dev2?.currency ?? fallback.currency,
                priceFrom: it.price_from || it.priceFrom || fallback.priceFrom,
              };
            })
          : (dev2?.data?.items || sections.underDevelopment?.items || home.underDevelopment.items);
        const dev2Items = rawDev2Items.map((it) => {
          const fallback = findHomeFallback(home.underDevelopment.items, it);
          return {
            ...fallback,
            ...it,
            image: resolveHomeImage(it.image, fallback.image),
          };
        });

        const underDevData = {
          ...home.underDevelopment,
          ...(sections.underDevelopment || {}),
          ...(dev2?.data || {}),
          title: dev2?.title || sections.underDevelopment?.title || home.underDevelopment.title,
          kicker: dev2?.kicker || sections.underDevelopment?.kicker || home.underDevelopment.kicker,
          lede: dev2?.lede || sections.underDevelopment?.lede || home.underDevelopment.lede,
          allLabel: dev2?.all_label || dev2?.data?.allLabel || sections.underDevelopment?.allLabel || home.underDevelopment.allLabel,
          allHref: dev2?.all_href || dev2?.data?.allHref || sections.underDevelopment?.allHref || home.underDevelopment.allHref,
          exploreLabel: dev2?.explore_label || dev2?.data?.exploreLabel || sections.underDevelopment?.exploreLabel || home.underDevelopment.exploreLabel,
          registerLabel: dev2?.register_label || dev2?.data?.registerLabel || sections.underDevelopment?.registerLabel || home.underDevelopment.registerLabel,
          priceLabel: dev2?.price_label || sections.underDevelopment?.priceLabel || "Starting From",
          currency: dev2?.currency ?? sections.underDevelopment?.currency ?? "₹",
          items: dev2Items,
        };

        // Communities
        const communitiesIntroData = {
          ...home.communitiesIntro,
          ...(sections.communitiesIntro || {}),
          title: commComp?.subtitle || sections.communitiesIntro?.title || home.communitiesIntro.title,
          lede: commComp?.lede || sections.communitiesIntro?.lede || home.communitiesIntro.lede,
          kicker: commComp?.intro_kicker || commComp?.data?.introKicker || sections.communitiesIntro?.kicker || home.communitiesIntro.kicker,
          cue: commComp?.intro_cue || commComp?.data?.introCue || sections.communitiesIntro?.cue || home.communitiesIntro.cue,
          nextId: commComp?.data?.introNextId || sections.communitiesIntro?.nextId || home.communitiesIntro.nextId,
        };

        const mapCommunityItems = (compItems, fallbackList = []) =>
          compItems.map((it) => {
            const fallback = findHomeFallback(fallbackList, it);
            const img = resolveHomeImage(it.image, fallback.image);
            const vid = getStrapiMedia(it.video) || (typeof it.video === "string" ? it.video : null) || fallback.video?.src || null;
            const vidPoster = resolveHomeImage(it.video_poster, fallback.video?.poster || img);
            const strapiGallery = Array.isArray(it.images?.data)
              ? it.images.data
                  .map((m) => ({
                    src: resolveHomeImage({ data: m }, fallback.image),
                    alt: m?.attributes?.alternativeText || it.name,
                  }))
                  .filter((x) => x.src)
              : [];
            const fallbackImages = fallback.images || [];
            const collageImages = [it.image_1, it.image_2, it.image_3].map((media) => {
              const src = resolveHomeImage(media, null);
              return src
                ? {
                    src,
                    alt: media?.data?.attributes?.alternativeText || it.name,
                    credit: getStrapiMediaCaption(media),
                  }
                : null;
            });
            const images = [
              collageImages[0] || strapiGallery[0] || (img ? { alt: it.name, src: img } : fallbackImages[0]),
              collageImages[1] || strapiGallery[1] || fallbackImages[1] || (img ? { alt: it.name, src: img } : null),
              collageImages[2] || strapiGallery[2] || fallbackImages[2] || (img ? { alt: it.name, src: img } : null),
            ].filter(Boolean);

            return {
              ...fallback,
              ...it,
              eyebrow: it.eyebrow || it.tagline || fallback.eyebrow,
              image: img,
              images,
              video: vid
                ? { src: vid, poster: vidPoster, label: `${it.name} film` }
                : (vidPoster ? { src: null, poster: vidPoster, label: `${it.name} preview` } : null),
            };
          });

        const commItems = Array.isArray(commComp?.items) && commComp.items.length > 0
          ? mapCommunityItems(commComp.items, home.communities.items)
          : (commComp?.data?.items || sections.communities?.items || home.communities.items);

        const communitiesData = {
          ...home.communities,
          ...(sections.communities || {}),
          ...(commComp?.data || {}),
          title: commComp?.title || sections.communities?.title || home.communities.title,
          allLabel: commComp?.all_label || commComp?.data?.allLabel || sections.communities?.allLabel || home.communities.allLabel,
          allHref: commComp?.all_href || commComp?.data?.allHref || sections.communities?.allHref || home.communities.allHref,
          discoverLabel: commComp?.discover_label || commComp?.data?.discoverLabel || sections.communities?.discoverLabel || home.communities.discoverLabel,
          items: commItems,
        };

        // Business Collage (2nd sections.communities if present, else sections.homeBusiness)
        const bizItems = Array.isArray(bizComp?.items) && bizComp.items.length > 0
          ? mapCommunityItems(bizComp.items, home.business.items)
          : Array.isArray(sections.homeBusiness?.items)
            ? mapCommunityItems(sections.homeBusiness.items, home.business.items)
            : home.business.items;

        const businessData = {
          ...pickKnown(home.business, sections.homeBusiness),
          ...(bizComp ? {
            ...(bizComp.title ? { title: bizComp.title } : {}),
            allLabel: bizComp.all_label || sections.homeBusiness?.allLabel || home.business.allLabel,
            allHref: bizComp.all_href || sections.homeBusiness?.allHref || home.business.allHref,
            discoverLabel: bizComp.discover_label || sections.homeBusiness?.discoverLabel || home.business.discoverLabel,
          } : {}),
          items: bizItems,
        };

        // Showcase & Properties Intro
        const propertiesIntroData = {
          ...home.propertiesIntro,
          ...(sections.propertiesIntro || {}),
          title: bizComp?.subtitle || showComp?.title || sections.propertiesIntro?.title || home.propertiesIntro.title,
          kicker: bizComp?.intro_kicker || showComp?.data?.introKicker || sections.propertiesIntro?.kicker || home.propertiesIntro.kicker,
          lede: bizComp?.lede || showComp?.data?.introLede || sections.propertiesIntro?.lede || home.propertiesIntro.lede,
          cue: bizComp?.intro_cue || showComp?.data?.introCue || sections.propertiesIntro?.cue || home.propertiesIntro.cue,
          nextId: showComp?.data?.introNextId || sections.propertiesIntro?.nextId || home.propertiesIntro.nextId,
        };

        const showcaseVideoSrc = getStrapiMedia(showComp?.showcase_video) || (showComp?.video_url ? showComp.video_url : null);
        const showcasePosterSrc = getStrapiMedia(showComp?.video_poster) || home.showcase.video.poster;
        const showcaseTiles = Array.isArray(showComp?.tiles) && showComp.tiles.length > 0
          ? showComp.tiles.map((t) => ({
              ...t,
              image: getStrapiMedia(t.image) || t.image,
              imageCredit: getStrapiMediaCaption(t.image),
            }))
          : (showComp?.data?.tiles || sections.showcase?.tiles || home.showcase.tiles);

        const showcaseData = {
          ...home.showcase,
          ...(sections.showcase || {}),
          ...(showComp?.data || {}),
          title: showComp?.title || sections.showcase?.title || home.showcase.title,
          video: showcaseVideoSrc
            ? { ...home.showcase.video, src: showcaseVideoSrc, poster: showcasePosterSrc }
            : (showComp?.data?.video || sections.showcase?.video || { ...home.showcase.video, poster: showcasePosterSrc }),
          tiles: showcaseTiles,
        };

        // Legacy
        const legacyStats = Array.isArray(legComp?.stats) && legComp.stats.length > 0
          ? legComp.stats.map((s) => ({
              ...s,
              value: isNaN(Number(s.value)) ? s.value : Number(s.value),
            }))
          : (legComp?.data?.stats || sections.legacy?.stats || home.legacy.stats);

        const legacyData = {
          ...home.legacy,
          ...(sections.legacy || {}),
          ...(legComp?.data || {}),
          title: legComp?.title || sections.legacy?.title || home.legacy.title,
          lede: legComp?.content || legComp?.subtitle || legComp?.lede || legComp?.data?.lede || sections.legacy?.lede || home.legacy.lede,
          stats: legacyStats,
        };

        // Press
        const pressItems = Array.isArray(pressComp?.items) && pressComp.items.length > 0
          ? pressComp.items.map((it) => {
              const fallback = home.press.items.find((h) => h.slug === it.slug) || {};
              return {
                ...fallback,
                ...it,
                category: it.category || fallback.category,
                image: getStrapiMedia(it.image) || (typeof it.image === "string" ? it.image : null) || fallback.image,
                imageCredit: getStrapiMediaCaption(it.image),
                imageAlt: getStrapiMediaAlt(it.image),
              };
            })
          : (pressComp?.data?.items || sections.press?.items || home.press.items);

        const pressData = {
          ...home.press,
          ...(sections.press || {}),
          ...(pressComp?.data || {}),
          title: pressComp?.title || sections.press?.title || home.press.title,
          eyebrow: pressComp?.eyebrow || pressComp?.kicker || pressComp?.data?.eyebrow || sections.press?.eyebrow || home.press.eyebrow,
          lede: pressComp?.lede || sections.press?.lede || home.press.lede,
          allLabel: pressComp?.all_label || pressComp?.data?.allLabel || sections.press?.allLabel || home.press.allLabel,
          allHref: pressComp?.all_href || pressComp?.data?.allHref || sections.press?.allHref || home.press.allHref,
          items: pressItems,
        };

        // Featured Awards
        const fallbackAwards = about.spine.sections.find((sec) => sec.id === "awards");
        const featuredAwardsSection = sections.featuredAwards || {};
        const featuredAwardItems = Array.isArray(featuredAwardsComp?.items) && featuredAwardsComp.items.length > 0
          ? featuredAwardsComp.items.map((it) => ({
              ...it,
              image: getStrapiMedia(it.image) || (typeof it.image === "string" ? it.image : null) || undefined,
              imageCredit: getStrapiMediaCaption(it.image),
              imageAlt: getStrapiMediaAlt(it.image),
            }))
          : (featuredAwardsSection.items || fallbackAwards?.items || []);

        const featuredAwardsData = {
          nav: featuredAwardsComp?.kicker || featuredAwardsSection.nav || featuredAwardsSection.kicker || fallbackAwards?.nav || "Recognition",
          title: featuredAwardsComp?.title || featuredAwardsSection.title || fallbackAwards?.title || "FEATURED AWARDS",
          cta: {
            label: featuredAwardsComp?.cta_label || featuredAwardsSection.cta_label || featuredAwardsSection.cta?.label || "View all awards",
            href: featuredAwardsComp?.cta_href || featuredAwardsSection.cta_href || featuredAwardsSection.cta?.href || fallbackAwards?.cta?.href || "/about-emaar/awards",
          },
          items: featuredAwardItems,
        };

        // Converse
        const converseVideoSrc = getStrapiMedia(convComp?.converse_video) || (convComp?.video_url ? convComp.video_url : null);
        const conversePosterSrc = getStrapiMedia(convComp?.video_poster) || home.converse.video.poster;
        const converseData = {
          ...home.converse,
          ...(sections.converse || {}),
          ...(convComp?.data || {}),
          title: convComp?.title || sections.converse?.title || home.converse.title,
          lede: convComp?.data?.lede || convComp?.lede || sections.converse?.lede || home.converse.lede,
          speakLabel: convComp?.speak_label || convComp?.data?.speakLabel || sections.converse?.speakLabel || home.converse.speakLabel || "Speak with us",
          showSpeak: convComp?.show_speak ?? convComp?.data?.showSpeak ?? sections.converse?.showSpeak ?? true,
          showChat: convComp?.show_chat ?? convComp?.data?.showChat ?? sections.converse?.showChat ?? true,
          video: converseVideoSrc
            ? { ...home.converse.video, src: converseVideoSrc, poster: conversePosterSrc, ...(convComp?.video_label ? { label: convComp.video_label } : {}) }
            : (convComp?.data?.video || sections.converse?.video || { ...home.converse.video, poster: conversePosterSrc, ...(convComp?.video_label ? { label: convComp.video_label } : {}) }),
          cta: {
            ...home.converse.cta,
            ...(convComp?.data?.cta || {}),
            ...(sections.converse?.cta || {}),
            ...(convComp?.cta_label ? { label: convComp.cta_label } : {}),
            ...(convComp?.cta_link ? { href: convComp.cta_link } : {}),
            ...(typeof convComp?.cta_icon === "string" && convComp.cta_icon ? { icon: convComp.cta_icon } : {}),
            ...(getStrapiMedia(convComp?.cta_icon) ? { iconMedia: getStrapiMedia(convComp.cta_icon) } : {}),
            ...(convComp?.cta_external !== undefined && convComp?.cta_external !== null ? { external: Boolean(convComp.cta_external) } : {}),
          },
        };

        const loaderBase = pickKnown(home.loader, sections.homeLoader);
        const loaderData = {
          ...loaderBase,
          image: getStrapiMedia(heroComp?.loader_image) || loaderBase.image,
          alt: heroComp?.loader_alt ?? loaderBase.alt,
          tagline: heroComp?.loader_tagline || loaderBase.tagline,
        };

        return {
          ...home,
          seo: resolveSeo(homePage?.seo, sections.home?.seo || home.seo),
          hero: heroData,
          search: searchData,
          launches: launchesData,
          developments: developmentsData,
          underDevelopment: underDevData,
          communitiesIntro: communitiesIntroData,
          communities: communitiesData,
          propertiesIntro: propertiesIntroData,
          showcase: showcaseData,
          legacy: legacyData,
          press: pressData,
          featuredAwards: featuredAwardsData,
          converse: converseData,
          business: businessData,
          loader: loaderData,
        };
      }

      // 4. About Emaar Page
      if (slug === "about" || slug === "about-emaar") {
        const aboutPage = findPage(pages, ["about", "about-emaar"]);
        const aSecs = Array.isArray(aboutPage?.contentSections) ? aboutPage.contentSections : [];
        const mastheadSec = aSecs.find((c) => c.__component === "sections.about-masthead");
        const founderSec = aSecs.find((c) => c.__component === "sections.about-founder");
        const recordSec = aSecs.find((c) => c.__component === "sections.about-record");
        const businessesSec = aSecs.find((c) => c.__component === "sections.about-businesses");
        const internationalSec = aSecs.find((c) => c.__component === "sections.about-international");
        const leadershipSec = aSecs.find((c) => c.__component === "sections.about-leadership");
        const awardsSec = aSecs.find((c) => c.__component === "sections.about-awards");
        const responsibilitySec = aSecs.find((c) => c.__component === "sections.about-responsibility");
        const continueSec = aSecs.find((c) => c.__component === "sections.related-links");

        const s = sections.about || {};
        const sm = s.masthead && typeof s.masthead === "object" && !Array.isArray(s.masthead) ? s.masthead : {};
        const pData = mastheadSec?.data || {};

        // Build dynamic spine sections
        const dynamicSections = [];
        if (founderSec) {
          const founderImg = getStrapiMedia(founderSec.image) || "/images/about/foundar-emaar.jpg";
          dynamicSections.push({
            id: "founder",
            type: "founder",
            n: "01",
            nav: "The founder",
            label: "01. The founder",
            image: { src: founderImg, alt: founderSec.image_alt || founderSec.caption || founderSec.name, caption: founderSec.caption },
            quote: founderSec.quote,
            name: founderSec.name,
            role: founderSec.role,
            ...(founderSec.action_label && founderSec.action_href
              ? { action: { label: founderSec.action_label, href: founderSec.action_href } }
              : {}),
          });
        }
        if (recordSec) {
          const splitImg = getStrapiMedia(recordSec.split_image) || "/images/about/landmark-destination.jpg";
          dynamicSections.push({
            id: "record",
            type: "record",
            n: "02",
            nav: "The record",
            label: "02. The record",
            title: recordSec.title,
            items: Array.isArray(recordSec.stats) && recordSec.stats.length > 0
              ? recordSec.stats.map((st) => ({ value: st.value, text: st.text, source: st.source }))
              : about.spine.sections.find((sec) => sec.type === "record")?.items,
            note: recordSec.note || about.spine.sections.find((sec) => sec.type === "record")?.note,
            split: {
              image: { src: splitImg, alt: recordSec.split_title, caption: recordSec.split_text },
              title: recordSec.split_title,
              text: recordSec.split_text
                ? [{ t: recordSec.split_text }]
                : [
                    { t: "Burj Khalifa", strong: true }, { t: ", a global icon. " },
                    { t: "Dubai Mall", strong: true }, { t: ", the world's most-visited retail and lifestyle destination. And " },
                    { t: "Dubai Fountain", strong: true }, { t: ", the world's largest performing fountain." },
                  ],
              ...(recordSec.split_cta_label && recordSec.split_cta_href
                ? { cta: { label: recordSec.split_cta_label, href: recordSec.split_cta_href } }
                : {}),
            },
          });
        }
        if (businessesSec) {
          dynamicSections.push({
            id: "businesses",
            type: "businesses",
            title: businessesSec.title,
            items: Array.isArray(businessesSec.items) && businessesSec.items.length > 0
              ? businessesSec.items.map((b) => ({
                  tag: b.tag,
                  title: b.title,
                  alt: getStrapiMediaAlt(b.image) || b.alt || b.title || "",
                  href: b.href,
                  image: getStrapiMedia(b.image) || b.image,
                }))
              : about.spine.sections.find((sec) => sec.type === "businesses")?.items,
          });
        }
        if (internationalSec) {
          dynamicSections.push({
            id: "international",
            type: "international",
            n: "03",
            nav: "Where we are",
            label: "03. Where we are",
            title: internationalSec.title,
            text: internationalSec.text,
            items: Array.isArray(internationalSec.items) && internationalSec.items.length > 0
              ? internationalSec.items.map((it) => ({ name: it.name, domain: it.domain, href: it.href }))
              : about.spine.sections.find((sec) => sec.type === "international")?.items,
          });
        }
        if (leadershipSec) {
          dynamicSections.push({
            id: "leadership",
            type: "leadership",
            n: "04",
            nav: "Leadership",
            label: "04. Leadership",
            title: leadershipSec.title,
            items: Array.isArray(leadershipSec.items) && leadershipSec.items.length > 0
              ? leadershipSec.items.map((it) => ({ tag: it.tag, title: it.title, href: it.href }))
              : about.spine.sections.find((sec) => sec.type === "leadership")?.items,
          });
        }
        if (awardsSec) {
          dynamicSections.push({
            id: "awards",
            type: "awards",
            n: "05",
            nav: "Featured awards",
            label: "05. Featured awards",
            title: awardsSec.title,
            ...(awardsSec.cta_label && awardsSec.cta_href
              ? { cta: { label: awardsSec.cta_label, href: awardsSec.cta_href } }
              : {}),
            items: Array.isArray(awardsSec.items) && awardsSec.items.length > 0
              ? awardsSec.items.map((it) => ({
                  title: it.title,
                  by: it.by,
                  ...(getStrapiMedia(it.image) ? { image: getStrapiMedia(it.image) } : {}),
                }))
              : about.spine.sections.find((sec) => sec.type === "awards")?.items,
          });
        }
        if (responsibilitySec) {
          const defaultResp = about.spine.sections.find((sec) => sec.type === "responsibility" || sec.id === "responsibility");
          dynamicSections.push({
            id: "responsibility",
            type: "responsibility",
            n: responsibilitySec.section_number || defaultResp?.n || "06",
            nav: responsibilitySec.nav_label || defaultResp?.nav || "Responsibility",
            label: responsibilitySec.label || defaultResp?.label || "06. Responsibility",
            title: responsibilitySec.title || defaultResp?.title,
            ctaLabel: responsibilitySec.cta_label || "Learn more",
            items: Array.isArray(responsibilitySec.items) && responsibilitySec.items.length > 0
              ? responsibilitySec.items.map((it) => ({ k: it.label, v: it.text, href: it.href || "#" }))
              : defaultResp?.items,
          });
        }

        const continueData = continueSec
          ? {
              label: continueSec.title || "Continue",
              items: Array.isArray(continueSec.items) && continueSec.items.length > 0
                ? continueSec.items.map((it) => ({ title: it.title, text: it.text, href: it.href }))
                : about.continue?.items || [],
            }
          : (pData.continue || s.continue || about.continue);

        return {
          ...about,
          seo: resolveSeo(aboutPage?.seo, s.seo || about.seo),
          masthead: {
            ...about.masthead,
            ...sm,
            ...(pData || {}),
            title: mastheadSec?.title || aboutPage?.heading || sm.title || about.masthead.title,
            lede: mastheadSec?.lede || aboutPage?.description || sm.lede || about.masthead.lede,
            note: mastheadSec?.note !== undefined ? mastheadSec.note : (sm.note ?? about.masthead.note),
            text: mastheadSec?.text || pData.text || sm.text || about.masthead.text,
            breadcrumb: Array.isArray(mastheadSec?.breadcrumb) && mastheadSec.breadcrumb.length > 0
              ? mastheadSec.breadcrumb.map((b) => ({ label: b.label, ...(b.href ? { href: b.href } : {}) }))
              : (pData.breadcrumb || sm.breadcrumb || about.masthead.breadcrumb),
            actions: Array.isArray(mastheadSec?.actions) && mastheadSec.actions.length > 0
              ? mastheadSec.actions.map((a) => ({
                  label: a.text,
                  href: a.url,
                  variant: a.type === "secondary" ? "outline" : "solid",
                  ...(a.newTab ? { external: true } : {}),
                }))
              : (pData.actions || sm.actions || about.masthead.actions),
          },
          spine: dynamicSections.length > 0
            ? { ...about.spine, sections: dynamicSections }
            : (s.spine || pData.spine || about.spine),
          continue: continueData,
        };
      }

      // 5. Contact Us Page
      if (slug === "contact" || slug === "contact-us") {
        const contactPage = findPage(pages, ["contact", "contact-us"]);
        const cSecs = Array.isArray(contactPage?.contentSections) ? contactPage.contentSections : [];
        const mastheadSec = cSecs.find((c) => c.__component === "sections.contact-masthead");
        const reachSec = cSecs.find((c) => c.__component === "sections.contact-reach");
        const formSec = cSecs.find((c) => c.__component === "sections.contact-form");
        const officesSec = cSecs.find((c) => c.__component === "sections.contact-offices");
        const teamsSec = cSecs.find((c) => c.__component === "sections.contact-teams");
        const continueSec = cSecs.find((c) => c.__component === "sections.related-links");

        const s = sections.contact || {};
        const sm = s.masthead && typeof s.masthead === "object" && !Array.isArray(s.masthead) ? s.masthead : {};
        const pData = mastheadSec?.data || {};
        const defaultFacts = Array.isArray(contact.masthead?.facts) ? contact.masthead.facts : [];
        const updatedFacts = defaultFacts.map((f, i) => {
          if (i === 0) {
            return {
              ...f,
              ...(mastheadSec?.hours_label ? { label: mastheadSec.hours_label } : {}),
              ...(mastheadSec?.hours_text ? { text: mastheadSec.hours_text } : {}),
            };
          }
          if (i === 1 && mastheadSec?.toll_free) {
            return {
              ...f,
              ...(mastheadSec.toll_free_label ? { label: mastheadSec.toll_free_label } : {}),
              text: mastheadSec.toll_free,
              href: `tel:${mastheadSec.toll_free.replace(/[^0-9+]/g, "")}`,
            };
          }
          if (i === 2 && mastheadSec?.international_phone) {
            return {
              ...f,
              ...(mastheadSec.intl_label ? { label: mastheadSec.intl_label } : {}),
              text: mastheadSec.international_phone,
              href: `tel:${mastheadSec.international_phone.replace(/[^0-9+]/g, "")}`,
            };
          }
          return f;
        });

        // Build dynamic spine sections
        const dynamicSections = [];
        if (reachSec) {
          dynamicSections.push({
            id: "now",
            type: "routes",
            n: "01",
            nav: "Contact options",
            label: "01. Contact options",
            title: reachSec.title,
            text: reachSec.text,
            items: Array.isArray(reachSec.items) && reachSec.items.length > 0
              ? reachSec.items.map((it) => ({
                  icon: typeof it.icon === "string" ? it.icon : "",
                  iconMedia: getStrapiMedia(it.icon) || null,
                  k: it.label,
                  v: it.value,
                  m: it.note,
                  href: it.href,
                }))
              : contact.spine.sections.find((sec) => sec.type === "routes")?.items,
          });
        }
        if (formSec) {
          const defaultFormSec = contact.spine.sections.find((sec) => sec.type === "form");
          dynamicSections.push({
            id: "enquire",
            type: "form",
            n: "02",
            nav: "Send an enquiry",
            label: "02. Send an enquiry",
            title: formSec.title,
            text: formSec.text,
            topics: Array.isArray(formSec.topics) && formSec.topics.length > 0
              ? formSec.topics.map((t) => ({ value: t.value, label: t.label }))
              : (defaultFormSec?.topics || []),
            countryCodes: Array.isArray(formSec.country_codes) && formSec.country_codes.length > 0
              ? formSec.country_codes.map((c) => ({ iso: c.label, code: c.value }))
              : undefined,
            defaultCountryCode: formSec.default_country_code || "+971",
            nameLabel: formSec.name_label || "Full name",
            namePlaceholder: formSec.name_placeholder || "",
            emailLabel: formSec.email_label || "Email",
            emailPlaceholder: formSec.email_placeholder || "",
            phoneLabel: formSec.phone_label || "Phone",
            phoneHint: formSec.phone_hint || "Include your country code so we can call you back.",
            topicLabel: formSec.topic_label || "What can we help you with?",
            topicPlaceholder: formSec.topic_placeholder || "Please select",
            messageLabel: formSec.message_label || "Your message",
            messagePlaceholder: formSec.message_placeholder || "",
            consentText: formSec.consent_text || "I agree that Emaar may contact me about this enquiry, and I have read the ",
            privacyLabel: formSec.privacy_label || "Privacy Policy",
            privacyHref: formSec.privacy_href || defaultFormSec?.privacyHref || "/privacy-policy",
            submitLabel: formSec.submit_label || "Send enquiry",
            submittingLabel: formSec.submitting_label || "Sending...",
            scamNotice: formSec.scam_notice || "Emaar will never ask you to transfer money to an individual’s personal account. ",
            scamLabel: formSec.scam_label || "Read our scam alerts",
            scamHref: formSec.scam_href || defaultFormSec?.scamHref || "/scam-alerts",
            thankYouHref: formSec.thank_you_href || "/thank-you",
            successTitle: formSec.success_title || defaultFormSec?.successTitle,
            successText: formSec.success_text || defaultFormSec?.successText,
          });
        }
        if (officesSec) {
          dynamicSections.push({
            id: "offices",
            type: "offices",
            n: "03",
            nav: "Offices",
            label: "03. Offices",
            title: officesSec.title,
            text: officesSec.text,
            items: Array.isArray(officesSec.items) && officesSec.items.length > 0
              ? officesSec.items.map((it) => {
                  const citySlug = (it.city || "office").toLowerCase().replace(/[^a-z0-9]+/g, "-");
                  const lines = it.address ? it.address.split("\n").map((l) => l.trim()).filter(Boolean) : [];
                  const details = [];
                  if (it.phone) details.push({ label: "Tel", text: it.phone, href: it.phone_href || `tel:${it.phone.replace(/[^0-9+]/g, "")}` });
                  if (it.fax) details.push({ label: "Fax", text: it.fax });
                  if (it.email) details.push({ label: "Email", text: it.email, href: `mailto:${it.email}` });
                  const hours = it.hours ? it.hours.split("\n").map((l) => l.trim()).filter(Boolean) : [];
                  return {
                    id: citySlug,
                    region: it.region,
                    country: it.country,
                    name: it.city,
                    lines,
                    details,
                    hours,
                    ...(it.map_url ? { mapUrl: it.map_url } : {}),
                    ...(it.map_label ? { mapLabel: it.map_label } : {}),
                    phone: it.phone ? { label: it.phone, href: it.phone_href || `tel:${it.phone.replace(/[^0-9+]/g, "")}` } : undefined,
                  };
                })
              : contact.spine.sections.find((sec) => sec.type === "offices")?.items,
          });
        }
        if (teamsSec) {
          const defaultOtherSec = contact.spine.sections.find((sec) => sec.type === "contacts");
          dynamicSections.push({
            id: "other",
            type: "contacts",
            n: "04",
            nav: "Other enquiries",
            label: "04. Other enquiries",
            title: teamsSec.title,
            text: teamsSec.text,
            items: Array.isArray(teamsSec.items) && teamsSec.items.length > 0
              ? teamsSec.items.map((it) => ({
                  k: it.category,
                  title: it.title,
                  text: it.text,
                  email: it.email,
                  href: it.href,
                }))
              : defaultOtherSec?.items,
            scam: {
              title: teamsSec.scam_title || defaultOtherSec?.scam?.title,
              text: teamsSec.scam_text || defaultOtherSec?.scam?.text,
              label: teamsSec.scam_label || defaultOtherSec?.scam?.label || "Read scam alerts",
              href: teamsSec.scam_href || defaultOtherSec?.scam?.href || "/scam-alerts",
            },
          });
        }

        const continueData = continueSec
          ? {
              label: continueSec.title || "Continue",
              items: Array.isArray(continueSec.items) && continueSec.items.length > 0
                ? continueSec.items.map((it) => ({ title: it.title, text: it.text, href: it.href }))
                : contact.continue?.items || [],
            }
          : (pData.continue || s.continue || contact.continue);

        return {
          ...contact,
          seo: resolveSeo(contactPage?.seo, s.seo || contact.seo),
          masthead: {
            ...contact.masthead,
            ...sm,
            ...(pData || {}),
            title: mastheadSec?.title || contactPage?.heading || sm.title || contact.masthead.title,
            lede: mastheadSec?.lede || contactPage?.description || sm.lede || contact.masthead.lede,
            breadcrumb: Array.isArray(mastheadSec?.breadcrumb) && mastheadSec.breadcrumb.length > 0
              ? mastheadSec.breadcrumb.map((b) => ({ label: b.label, ...(b.href ? { href: b.href } : {}) }))
              : (pData.breadcrumb || sm.breadcrumb || contact.masthead.breadcrumb),
            railLabel: mastheadSec?.rail_label || pData.railLabel || sm.railLabel || contact.masthead.railLabel,
            facts: pData.facts || sm.facts || updatedFacts,
            actions: Array.isArray(mastheadSec?.actions) && mastheadSec.actions.length > 0
              ? mastheadSec.actions.map((a) => ({
                  label: a.text,
                  href: a.url,
                  variant: a.type === "secondary" ? "outline" : "solid",
                  ...(a.newTab ? { external: true } : {}),
                }))
              : (pData.actions || sm.actions || contact.masthead.actions),
          },
          spine: dynamicSections.length > 0
            ? { ...contact.spine, sections: dynamicSections }
            : (s.spine || pData.spine || contact.spine),
          continue: continueData,
        };
      }

      // 6. FAQ Page
      if (slug === "faq") {
        const faqPage = findPage(pages, ["faq"]);
        const fSecs = Array.isArray(faqPage?.contentSections) ? faqPage.contentSections : [];
        const faqMasthead = fSecs.find((c) => c.__component === "sections.page-masthead");
        const faqSecs = fSecs.filter((c) => c.__component === "sections.faq-section");
        const continueSec = fSecs.find((c) => c.__component === "sections.related-links");

        const s = sections.faq || {};
        const sm = s.masthead && typeof s.masthead === "object" && !Array.isArray(s.masthead) ? s.masthead : {};
        const firstFaqSec = faqSecs[0];
        const pData = firstFaqSec?.data || {};

        // Build dynamic spine FAQ categories
        const dynamicSections = faqSecs.map((fs, idx) => {
          const num = fs.category_number || String(idx + 1).padStart(2, "0");
          const nav = fs.nav_label || fs.title || `Category ${num}`;
          const id = `faq-${nav.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
          const isFiles = Array.isArray(fs.items) && fs.items.some((it) => it.file_title || it.file_href || getStrapiMedia(it.file));

          if (isFiles) {
            return {
              id: id || "factsheets",
              type: "files",
              n: num,
              nav,
              label: `${num}. ${nav}`,
              title: fs.title || nav,
              items: fs.items.map((it) => ({
                title: it.file_title || it.question,
                href: getStrapiMedia(it.file) || it.file_href || it.answer,
              })),
            };
          }

          return {
            id,
            type: "faq",
            n: num,
            nav,
            label: `${num}. ${nav}`,
            title: fs.title || nav,
            items: Array.isArray(fs.items)
              ? fs.items.map((it) => ({
                  q: it.question,
                  a: it.answer,
                }))
              : [],
          };
        });

        const continueData = continueSec
          ? {
              label: continueSec.title || "Continue",
              items: Array.isArray(continueSec.items) && continueSec.items.length > 0
                ? continueSec.items.map((it) => ({ title: it.title, text: it.text, href: it.href }))
                : faq.continue?.items || [],
            }
          : (pData.continue || s.continue || faq.continue);

        const faqSpineConfig = {
          ...(s.spine || pData.spine || faq.spine),
          ...(firstFaqSec?.index_label ? { indexLabel: firstFaqSec.index_label } : {}),
          ...(firstFaqSec?.search_label || firstFaqSec?.search_placeholder || firstFaqSec?.clear_label
            ? {
                search: {
                  ...faq.spine.search,
                  ...(firstFaqSec.search_label ? { label: firstFaqSec.search_label } : {}),
                  ...(firstFaqSec.search_placeholder ? { placeholder: firstFaqSec.search_placeholder } : {}),
                  ...(firstFaqSec.clear_label ? { clear: firstFaqSec.clear_label } : {}),
                },
              }
            : {}),
          ...(firstFaqSec?.empty_title || firstFaqSec?.empty_text || firstFaqSec?.empty_action_label
            ? {
                empty: {
                  ...faq.spine.empty,
                  ...(firstFaqSec.empty_title ? { title: firstFaqSec.empty_title } : {}),
                  ...(firstFaqSec.empty_text ? { text: firstFaqSec.empty_text } : {}),
                  action: {
                    label: firstFaqSec.empty_action_label || faq.spine.empty.action.label,
                    href: firstFaqSec.empty_action_href || faq.spine.empty.action.href,
                  },
                },
              }
            : {}),
          ...(dynamicSections.length > 0 ? { sections: dynamicSections } : {}),
        };

        return {
          ...faq,
          seo: resolveSeo(faqPage?.seo, s.seo || faq.seo),
          masthead: {
            ...faq.masthead,
            ...sm,
            ...(pData || {}),
            title: faqMasthead?.title || faqPage?.heading || sm.title || faq.masthead.title,
            lede: faqMasthead?.lede || faqPage?.description || firstFaqSec?.lede || sm.lede || faq.masthead.lede,
            breadcrumb: Array.isArray(faqMasthead?.breadcrumb) && faqMasthead.breadcrumb.length > 0
              ? faqMasthead.breadcrumb.map((b) => ({ label: b.label, ...(b.href ? { href: b.href } : {}) }))
              : (pData.breadcrumb || sm.breadcrumb || faq.masthead.breadcrumb),
            railLabel: faqMasthead?.rail_label || pData.railLabel || sm.railLabel || faq.masthead.railLabel,
            facts: pData.facts || sm.facts || faq.masthead.facts,
            actions: Array.isArray(faqMasthead?.actions) && faqMasthead.actions.length > 0
              ? faqMasthead.actions.map((a) => ({
                  label: a.text,
                  href: a.url,
                  variant: a.type === "secondary" ? "outline" : "solid",
                  ...(a.newTab ? { external: true } : {}),
                }))
              : (pData.actions || sm.actions || faq.masthead.actions),
          },
          spine: faqSpineConfig,
          continue: continueData,
        };
      }

      // 7. Thank You Page
      if (slug === "thank-you" || slug === "thankyou") {
        const tyPage = pages.find((p) => p.slug === "thank-you" || p.slug === "thankyou");
        const tySecs = Array.isArray(tyPage?.contentSections) ? tyPage.contentSections : [];
        const tySec = tySecs.find((c) => c.__component === "sections.thank-you");

        const defaultData = {
          kicker: "Enquiry received",
          title: "Thank you.",
          text: "Your enquiry has been sent. A member of the Emaar team will get back to you shortly. For a faster answer, call 800 EMAAR (36227).",
          phone_label_1: "Toll free within the UAE, 24/7",
          phone_value_1: "800 EMAAR (36227)",
          phone_href_1: "tel:80036227",
          phone_label_2: "From outside the UAE",
          phone_value_2: "+971 4 366 1688",
          phone_href_2: "tel:+97143661688",
          back_label: "Back to home",
          back_href: "/",
          contact_label: "Contact us",
          contact_href: "/contact-us",
        };

        return {
          seo: resolveSeo(tyPage?.seo, {
            title: "Thank you",
            description: "Your enquiry has been sent.",
          }),
          ...(tySec ? {
            ...defaultData,
            ...tySec,
            breadcrumb: Array.isArray(tySec.breadcrumb) && tySec.breadcrumb.length > 0
              ? tySec.breadcrumb.map((b) => ({ label: b.label, ...(b.href ? { href: b.href } : {}) }))
              : undefined,
          } : defaultData),
        };
      }

      // 8. Content pages mapped via Page.contentSections, falling back to site_sections / mock
      const sectionKey = SECTION_ALIASES[slug] || slug;
      const candidateSlugs = [...new Set([
        slug,
        sectionKey,
        slug.replace(/^\//, ""),
        ...Object.entries(SECTION_ALIASES)
          .filter(([, v]) => v === sectionKey)
          .map(([k]) => k),
      ])];
      const pageWithSections =
        pages.find((p) => candidateSlugs.includes(p.slug) && Array.isArray(p.contentSections) && p.contentSections.length > 0) ||
        pages.find((p) => candidateSlugs.includes(p.slug));
      const cmsSection = sections[sectionKey];
      const baseMock = mock[sectionKey] || mock[slug] || {};
      const base = cmsSection && typeof cmsSection === "object" && !Array.isArray(cmsSection)
        ? { ...baseMock, ...cmsSection }
        : { ...baseMock };

      if (pageWithSections && Array.isArray(pageWithSections.contentSections) && pageWithSections.contentSections.length > 0) {
        const secs = pageWithSections.contentSections;
        const out = { ...base };
        const mastheadSec = secs.find((c) => c.__component === "sections.page-masthead");
        const bodySec = secs.find((c) => c.__component === "sections.page-body");
        const awardsArchiveSec = secs.find((c) => c.__component === "sections.awards-archive");
        const careersSec = secs.find((c) => c.__component === "sections.careers-section");
        const docGroupSecs = secs.filter((c) => c.__component === "sections.document-group");
        const mediaTabSecs = secs.filter((c) => c.__component === "sections.media-tab");
        const blogConfigSec = secs.find((c) => c.__component === "sections.blog-config");
        const legalSecs = secs.filter((c) => c.__component === "sections.legal-section");
        const relatedSec = secs.find((c) => c.__component === "sections.related-links");
        const listingSecs = secs.filter((c) => c.__component === "sections.listing-intro");
        const sitemapSecs = secs.filter((c) => c.__component === "sections.sitemap-group");

        if (mastheadSec) {
          const imgUrl = getStrapiMedia(mastheadSec.image);
          const crumbs = Array.isArray(mastheadSec.breadcrumb) && mastheadSec.breadcrumb.length > 0
            ? mastheadSec.breadcrumb.map((b) => ({
                label: b.label,
                ...(b.href ? { href: b.href } : {}),
              }))
            : out.masthead?.breadcrumb;
          const actions = Array.isArray(mastheadSec.actions) && mastheadSec.actions.length > 0
            ? mastheadSec.actions.map((a) => ({
                label: a.text,
                href: a.url,
                variant: a.type === "secondary" ? "outline" : "solid",
                ...(a.newTab ? { external: true } : {}),
              }))
            : out.masthead?.actions;

          out.masthead = {
            ...(out.masthead || {}),
            ...(mastheadSec.title ? { title: mastheadSec.title } : {}),
            ...(mastheadSec.rail_label ? { railLabel: mastheadSec.rail_label } : {}),
            ...(mastheadSec.lede ? { lede: mastheadSec.lede } : {}),
            ...(mastheadSec.text ? { text: mastheadSec.text } : {}),
            ...(mastheadSec.back_label || mastheadSec.back_href
              ? {
                  back: {
                    label: mastheadSec.back_label || out.masthead?.back?.label || "Back",
                    href: mastheadSec.back_href || out.masthead?.back?.href || "/",
                  },
                }
              : {}),
            ...(imgUrl
              ? {
                  image: {
                    src: imgUrl,
                    alt: mastheadSec.image_alt || mastheadSec.title || out.masthead?.image?.alt || "",
                  },
                }
              : {}),
            ...(crumbs ? { breadcrumb: crumbs } : {}),
            ...(actions ? { actions } : {}),
          };
        }

        if (bodySec) {
          const paragraphs = bodySec.paragraphs
            ? bodySec.paragraphs.split(/\r?\n\s*\r?\n/).map((p) => p.trim()).filter(Boolean)
            : out.body?.paragraphs;
          out.body = {
            ...(out.body || {}),
            ...(bodySec.intro ? { intro: bodySec.intro } : {}),
            ...(paragraphs ? { paragraphs } : {}),
          };
        }

        if (awardsArchiveSec) {
          out.spine = {
            ...(out.spine || {}),
            indexLabel: awardsArchiveSec.index_label || out.spine?.indexLabel || "Years",
            years: Array.isArray(awardsArchiveSec.years) && awardsArchiveSec.years.length > 0
              ? awardsArchiveSec.years.map((y) => ({
                  year: y.year,
                  items: y.items ? y.items.split(/\r?\n/).map((l) => l.trim()).filter(Boolean) : [],
                }))
              : (out.spine?.years || []),
          };
        }

        if (careersSec) {
          out.quote = {
            ...(out.quote || {}),
            text: careersSec.quote_text || out.quote?.text || "",
            name: careersSec.quote_name || out.quote?.name || "",
            role: careersSec.quote_role || out.quote?.role || "",
          };
          out.body = careersSec.body || out.body || "";
          if (careersSec.cta_label) out.ctaLabel = careersSec.cta_label;
          if (careersSec.cta_href) out.ctaHref = careersSec.cta_href;
          out.form = {
            ...(out.form || {}),
            ...(careersSec.form_config && typeof careersSec.form_config === "object" ? careersSec.form_config : {}),
            ...(Array.isArray(careersSec.departments) && careersSec.departments.length > 0
              ? { departments: careersSec.departments.map((d) => ({ value: d.value, label: d.label })) }
              : {}),
            ...(Array.isArray(careersSec.locations) && careersSec.locations.length > 0
              ? { locations: careersSec.locations.map((l) => l.label || l.value) }
              : {}),
            ...(Array.isArray(careersSec.country_codes) && careersSec.country_codes.length > 0
              ? { countryCodes: careersSec.country_codes.map((c) => ({ code: c.value, iso: c.label })) }
              : {}),
            ...(careersSec.max_file_mb ? { maxFileMb: careersSec.max_file_mb } : {}),
            ...(careersSec.privacy_href ? { privacyHref: careersSec.privacy_href } : {}),
            ...(careersSec.privacy_label ? { privacyLabel: careersSec.privacy_label } : {}),
            ...(careersSec.required_note ? { requiredNote: careersSec.required_note } : {}),
            ...(careersSec.name_label ? { nameLabel: careersSec.name_label } : {}),
            ...(careersSec.email_label ? { emailLabel: careersSec.email_label } : {}),
            ...(careersSec.phone_label ? { phoneLabel: careersSec.phone_label } : {}),
            ...(careersSec.default_country_code ? { defaultCountryCode: careersSec.default_country_code } : {}),
            ...(careersSec.dept_label ? { deptLabel: careersSec.dept_label } : {}),
            ...(careersSec.select_placeholder ? { selectPlaceholder: careersSec.select_placeholder } : {}),
            ...(careersSec.location_label ? { locationLabel: careersSec.location_label } : {}),
            ...(careersSec.experience_label ? { experienceLabel: careersSec.experience_label } : {}),
            ...(careersSec.resume_label ? { resumeLabel: careersSec.resume_label } : {}),
            ...(careersSec.choose_file_label ? { chooseFileLabel: careersSec.choose_file_label } : {}),
            ...(careersSec.no_file_label ? { noFileLabel: careersSec.no_file_label } : {}),
            ...(careersSec.message_label ? { messageLabel: careersSec.message_label } : {}),
            ...(careersSec.consent_text ? { consentText: careersSec.consent_text } : {}),
            ...(careersSec.submit_label ? { submitLabel: careersSec.submit_label } : {}),
            ...(careersSec.submitting_label ? { submittingLabel: careersSec.submitting_label } : {}),
            ...(careersSec.error_text ? { errorText: careersSec.error_text } : {}),
            ...(careersSec.success_title ? { successTitle: careersSec.success_title } : {}),
            ...(careersSec.success_text ? { successText: careersSec.success_text } : {}),
            id: careersSec.form_id || out.form?.id || "apply",
            title: careersSec.form_title || out.form?.title || "Apply now",
            text: careersSec.form_text || out.form?.text || "",
          };
        }

        if (docGroupSecs.length > 0) {
          out.spine = {
            ...(out.spine || {}),
            indexLabel: docGroupSecs[0].index_label || out.spine?.indexLabel || "Sections",
            ...(docGroupSecs[0].page_size ? { pageSize: docGroupSecs[0].page_size } : {}),
            ...(docGroupSecs[0].prev_label ? { prevLabel: docGroupSecs[0].prev_label } : {}),
            ...(docGroupSecs[0].next_label ? { nextLabel: docGroupSecs[0].next_label } : {}),
            ...(docGroupSecs[0].search_placeholder ? { searchPlaceholder: docGroupSecs[0].search_placeholder } : {}),
            ...(docGroupSecs[0].empty_text ? { emptyText: docGroupSecs[0].empty_text } : {}),
            groups: docGroupSecs.map((g) => {
              const nativeTabs = Array.isArray(g.doc_tabs) && g.doc_tabs.length > 0
                ? g.doc_tabs.map((t) => ({
                    id: t.tab_id,
                    label: t.label,
                    type: t.tab_type || "table",
                    ...(t.tab_type === "link" ? { href: getStrapiMedia(t.file) || t.href || "#" } : {}),
                    ...(t.columns ? { columns: t.columns.split(",").map((c) => c.trim()).filter(Boolean) } : {}),
                    ...(Array.isArray(t.rows) && t.rows.length > 0
                      ? {
                          rows: t.rows.map((r) => ({
                            year: r.year || "",
                            period: r.period || "-",
                            doc: r.doc || "",
                            href: getStrapiMedia(r.file) || r.href || "#",
                          })),
                        }
                      : {}),
                  }))
                : g.tabs;
              const nativeItems = Array.isArray(g.doc_items) && g.doc_items.length > 0
                ? g.doc_items.map((it) => ({
                    title: it.title || "",
                    href: getStrapiMedia(it.file) || it.href || "#",
                  }))
                : g.items;
              const nativeSections = Array.isArray(g.doc_subgroups) && g.doc_subgroups.length > 0
                ? g.doc_subgroups.map((sg) => ({
                    id: sg.subgroup_id || sg.title,
                    title: sg.title || "",
                    items: Array.isArray(sg.items)
                      ? sg.items.map((it) => ({
                          title: it.title || "",
                          href: getStrapiMedia(it.file) || it.href || "#",
                        }))
                      : [],
                  }))
                : g.sections;
              return {
                id: g.group_id,
                nav: g.nav,
                title: g.title,
                ...(g.text ? { text: g.text } : {}),
                ...(nativeTabs ? { tabs: nativeTabs } : {}),
                ...(nativeItems ? { items: nativeItems } : {}),
                ...(nativeSections ? { sections: nativeSections } : {}),
              };
            }),
          };
        }

        if (mediaTabSecs.length > 0) {
          out.spine = {
            ...(out.spine || {}),
            indexLabel: mediaTabSecs[0].index_label || out.spine?.indexLabel || "Media",
            pageSize: mediaTabSecs[0].page_size || out.spine?.pageSize || 6,
            tabs: mediaTabSecs.map((t) => ({
              id: t.tab_id,
              nav: t.nav,
              tag: t.tag,
              loadMoreLabel: t.load_more_label || "Load more",
              // The Press Release tab lists the Press Release collection, so a
              // release added or removed in the CMS shows up here automatically.
              // Other tabs (coverage, video) link out and stay hand-curated.
              items: t.tab_id === "press-release" && Array.isArray(strapiData.pressReleases)
                ? pressTabItems(strapiData.pressReleases)
                : Array.isArray(t.items)
                ? t.items.map((it) => ({
                    date: it.date || "",
                    title: it.title || "",
                    alt: getStrapiMediaAlt(it.image) || it.alt || it.title || "",
                    image: getStrapiMedia(it.image) || it.image_url || "",
                    href: it.href || getStrapiMedia(it.image) || it.image_url || "#",
                    ...(it.video ? { video: true } : {}),
                  }))
                : [],
            })),
          };
        }

        if (blogConfigSec) {
          out.list = {
            ...(out.list || {}),
            label: blogConfigSec.label || out.list?.label || "",
            title: blogConfigSec.title || out.list?.title || "",
            text: blogConfigSec.text || out.list?.text || "",
            pageSize: blogConfigSec.page_size || out.list?.pageSize || 6,
            ...(blogConfigSec.all_stories_label ? { allStoriesLabel: blogConfigSec.all_stories_label } : {}),
            ...(blogConfigSec.next_label ? { nextLabel: blogConfigSec.next_label } : {}),
            ...(blogConfigSec.toc_label ? { tocLabel: blogConfigSec.toc_label } : {}),
            ...(blogConfigSec.cta_label ? { ctaLabel: blogConfigSec.cta_label } : {}),
            ...(blogConfigSec.cta_href ? { ctaHref: blogConfigSec.cta_href } : {}),
            ...(blogConfigSec.newer_label ? { newerLabel: blogConfigSec.newer_label } : {}),
            ...(blogConfigSec.older_label ? { olderLabel: blogConfigSec.older_label } : {}),
            ...(blogConfigSec.more_eyebrow ? { moreEyebrow: blogConfigSec.more_eyebrow } : {}),
            ...(blogConfigSec.more_title ? { moreTitle: blogConfigSec.more_title } : {}),
            ...(blogConfigSec.share_label ? { shareLabel: blogConfigSec.share_label } : {}),
          };
        }

        if (legalSecs.length > 0) {
          out.spine = {
            ...(out.spine || {}),
            indexLabel: legalSecs[0].index_label || out.spine?.indexLabel || "On this page",
            sections: legalSecs.map((s) => {
              let blocks = Array.isArray(s.blocks) && s.blocks.length > 0 ? s.blocks : [];
              if (blocks.length === 0) {
                const paras = s.content
                  ? s.content.split(/\r?\n\s*\r?\n/).map((p) => ({ p: p.trim() })).filter((b) => b.p)
                  : [];
                const listBlock = Array.isArray(s.list_items) && s.list_items.length > 0
                  ? [{ list: s.list_items.map((li) => ({ k: li.term || "", t: li.text || "" })) }]
                  : [];
                const addrLines = s.address_lines
                  ? s.address_lines.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
                  : [];
                const addrBlock = addrLines.length > 0 || s.address_email
                  ? [{ address: addrLines, ...(s.address_email ? { email: s.address_email } : {}) }]
                  : [];
                blocks = [...paras, ...listBlock, ...addrBlock];
              }
              return {
                id: s.section_id,
                n: s.number,
                nav: s.nav,
                title: s.title,
                blocks,
              };
            }),
          };
        }

        if (relatedSec) {
          out.continue = {
            label: relatedSec.title || "Continue",
            items: Array.isArray(relatedSec.items) && relatedSec.items.length > 0
              ? relatedSec.items.map((it) => ({ title: it.title, text: it.text, href: it.href }))
              : (out.continue?.items || []),
          };
        }

        if (listingSecs.length > 0) {
          out.listingGroups = listingSecs;
        }

        if (sitemapSecs.length > 0) {
          out.sitemapGroups = sitemapSecs.map((sg) => ({
            ...sg,
            links: Array.isArray(sg.link_items) && sg.link_items.length > 0
              ? sg.link_items.map((li) => ({ label: li.label, href: li.href }))
              : sg.links,
          }));
        }

        out.seo = resolveSeo(pageWithSections.seo, out.seo);
        if (pageWithSections.heading && !out.heading) out.heading = pageWithSections.heading;
        if (pageWithSections.description && !out.description) out.description = pageWithSections.description;
        return out;
      }

      if (cmsSection && typeof cmsSection === "object" && !Array.isArray(cmsSection)) {
        const merged = { ...base };
        merged.seo = resolveSeo(pageWithSections?.seo, cmsSection.seo || base.seo);
        if (pageWithSections?.heading && !merged.heading) merged.heading = pageWithSections.heading;
        if (pageWithSections?.description && !merged.description) merged.description = pageWithSections.description;
        return merged;
      }

      // 9. General Strapi Page fallback for all other routes
      const cleanSlug = slug.replace(/^\/+|\/+$/g, "");
      const generalPage = pages.find(
        (p) =>
          p.slug === slug ||
          p.slug === cleanSlug ||
          p.slug === `/${cleanSlug}` ||
          p.slug === cleanSlug.replace(/\//g, "-")
      );
      if (generalPage && mock[slug]) {
        return {
          ...mock[slug],
          seo: resolveSeo(generalPage.seo, mock[slug]?.seo),
          ...(generalPage.heading ? { heading: generalPage.heading } : {}),
          ...(generalPage.description ? { description: generalPage.description } : {}),
        };
      }
      if (generalPage) {
        return {
          isDynamicCmsPage: true,
          slug: generalPage.slug,
          shortName: generalPage.shortName || "",
          heading: generalPage.heading || "",
          description: generalPage.description || "",
          contentSections: Array.isArray(generalPage.contentSections) ? generalPage.contentSections : [],
          seo: resolveSeo(generalPage.seo, {
            title: generalPage.heading || generalPage.shortName || cleanSlug,
            description: generalPage.description || "",
          }),
        };
      }
    }
  } catch (err) {
    console.error(`getPage("${slug}") Strapi error, falling back to API_URL/mock:`, err);
  }

  // Optional flat JSON API (API_URL), then bundled fixtures.
  const base = process.env.API_URL;
  if (base) {
    try {
      const res = await fetch(`${base}/pages/${slug}`, {
        next: { revalidate, tags: ["strapi-content"] },
      });
      if (res.ok) return await res.json();
    } catch (err) {
      console.error(`getPage("${slug}") API_URL failed:`, err);
    }
  }

  return mock[slug] ?? mock[SECTION_ALIASES[slug]] ?? null;
}

const RESERVED_DYNAMIC_SLUGS = new Set([
  "home",
  "",
  "/",
  "header",
  "footer",
  "404",
  "not-found",
  "blog-post",
  "press-release-detail",
]);

function normalizeDynamicSection(sec) {
  if (!sec || typeof sec !== "object") return sec;
  const out = { ...sec };
  if (sec.image) {
    const imgUrl = getStrapiMedia(sec.image);
    out.imageUrl = imgUrl || (typeof sec.image === "string" ? sec.image : null);
  }
  if (sec.picture) {
    const picUrl = getStrapiMedia(sec.picture);
    out.pictureUrl = picUrl || (typeof sec.picture === "string" ? sec.picture : null);
  }
  if (sec.video) {
    const vidUrl = getStrapiMedia(sec.video);
    out.videoUrl = vidUrl || (typeof sec.video === "string" ? sec.video : null);
  }
  return out;
}

export async function getDynamicPageBySlug(rawSlug, { revalidate = 0 } = {}) {
  const clean = String(rawSlug || "").replace(/^\/+|\/+$/g, "");
  if (!clean || RESERVED_DYNAMIC_SLUGS.has(clean.toLowerCase())) {
    return null;
  }

  try {
    const strapiData = await getStrapiContent({ revalidate });
    const pages = strapiData?.pages || [];
    const candidates = [clean, `/${clean}`, clean.toLowerCase(), `/${clean.toLowerCase()}`];
    let matched =
      pages.find(
        (p) =>
          p.slug &&
          !RESERVED_DYNAMIC_SLUGS.has(String(p.slug).toLowerCase()) &&
          candidates.includes(String(p.slug).toLowerCase())
      ) || null;

    // Fallback direct query if total Strapi pages exceeds pageSize=100
    if (!matched) {
      const strapiUrl = (process.env.STRAPI_URL || "http://localhost:1337").replace(/\/+$/, "");
      const q = new URLSearchParams();
      q.append("filters[slug][$eq]", clean);
      const res = await fetch(`${strapiUrl}/api/pages?${q.toString()}`, {
        cache: "no-store",
      }).catch(() => null);
      if (res && res.ok) {
        const json = await res.json();
        const first = Array.isArray(json?.data) ? json.data[0] : null;
        if (first) {
          matched = { id: first.id, ...(first.attributes || first) };
        }
      }
    }

    if (!matched) return null;

    const rawSections = Array.isArray(matched.contentSections) ? matched.contentSections : [];
    return {
      id: matched.id,
      slug: clean,
      shortName: matched.shortName || "",
      heading: matched.heading || "",
      description: matched.description || "",
      seo: resolveSeo(matched.seo, {
        title: matched.heading || matched.shortName || clean,
        description: matched.description || "",
      }),
      contentSections: rawSections.map(normalizeDynamicSection),
    };
  } catch (err) {
    console.error(`getDynamicPageBySlug("${clean}") error:`, err);
    return null;
  }
}

// ---------------------------------------------------------------------------
// SEO footer — the collapsible keyword / FAQ block under the site footer.
// It is per-page content, so the root layout resolves it from the pathname.
// ---------------------------------------------------------------------------

const SEO_FOOTER_COMPONENT = "sections.seo-footer";

export function slugFromPathname(pathname) {
  const clean = String(pathname || "").split("?")[0].replace(/^\/+|\/+$/g, "");
  return clean || "home";
}

// Several routes read a CMS entry whose slug does not match the URL
// (/about-emaar is served from the entry slugged "about"). Try the URL slug
// first, then the legacy one, so the block is found wherever it was filled in.
const LEGACY_SLUGS = {
  "about-emaar": "about",
  "about-emaar/awards": "awards",
  "about-emaar/emaar-foundation": "foundation",
  "about-emaar/environmental-policy": "environmentalPolicy",
  "contact-us": "contact",
  "investor-relations": "investor",
  "privacy-policy": "privacyPolicy",
  "terms-and-conditions": "terms",
  "html-sitemap": "htmlSitemap",
};

function strapiFetchOptions(revalidate) {
  // Same caching as getStrapiContent: fresh in development, ISR in production.
  return process.env.NODE_ENV === "development"
    ? { cache: "no-store" }
    : { next: { revalidate, tags: ["strapi-content"] } };
}

const STRAPI_BASE = () => (process.env.STRAPI_URL || "http://localhost:1337").replace(/\/+$/, "");

// Page entries for a URL, fetched once per request and shared by the SEO
// footer and the custom head code. The page API's populate middleware returns
// the full tree (seo, faqs, link_groups), so no populate params are needed.
const fetchPageRows = cache(async (pathname, revalidate = 300) => {
  const slug = slugFromPathname(pathname);
  const candidates = [slug, LEGACY_SLUGS[slug]].filter(Boolean);
  const query = new URLSearchParams();
  candidates.forEach((c, i) => query.append(`filters[slug][$in][${i}]`, c));
  try {
    const res = await fetch(`${STRAPI_BASE()}/api/pages?${query.toString()}`, strapiFetchOptions(revalidate));
    if (!res.ok) return [];
    const json = await res.json();
    return (Array.isArray(json?.data) ? json.data : []).map((row) => row?.attributes || row);
  } catch (error) {
    console.error("fetchPageRows failed:", error.message);
    return [];
  }
});

export async function getSeoFooter(pathname, { revalidate = 300 } = {}) {
  const rows = await fetchPageRows(pathname, revalidate);
  // Duplicate entries exist for some URLs; take whichever actually has one.
  const sec = rows
    .map((p) => (p?.contentSections || []).find((c) => c?.__component === SEO_FOOTER_COMPONENT))
    .find(Boolean);
  if (!sec) return null;

  const faqs = (Array.isArray(sec.faqs) ? sec.faqs : [])
    .map((f) => ({ question: f?.question || "", answer: f?.answer || "" }))
    .filter((f) => f.question && f.answer);

  const linkGroups = (Array.isArray(sec.link_groups) ? sec.link_groups : [])
    .map((g) => ({
      title: g?.title || "",
      links: (Array.isArray(g?.links) ? g.links : [])
        .map((l) => ({ label: l?.label || "", href: l?.href || "" }))
        .filter((l) => l.label && l.href),
    }))
    .filter((g) => g.links.length > 0);

  if (faqs.length === 0 && linkGroups.length === 0 && !sec.body) return null;

  return {
    collapsible: sec.collapsible !== false,
    openByDefault: Boolean(sec.open_by_default),
    openLabel: sec.open_label || "Show more",
    closeLabel: sec.close_label || "Show less",
    faqTitle: sec.faq_title || "FAQs:",
    faqs,
    linkGroups,
    body: sec.body || "",
  };
}

// Blog posts and press releases are not Page entries; their SEO lives on the
// article / press-release itself.
const DETAIL_ROUTES = [
  { prefix: "blog/", api: "articles" },
  { prefix: "press-release-listing/", api: "press-releases" },
];

async function fetchDetailHeadCode(slug, revalidate) {
  const route = DETAIL_ROUTES.find((r) => slug.startsWith(r.prefix) && slug.length > r.prefix.length);
  if (!route) return null;
  const itemSlug = slug.slice(route.prefix.length);
  const query = new URLSearchParams({ "filters[slug][$eq]": itemSlug, "populate[seo]": "*" });
  try {
    const res = await fetch(`${STRAPI_BASE()}/api/${route.api}?${query.toString()}`, strapiFetchOptions(revalidate));
    if (!res.ok) return null;
    const json = await res.json();
    const item = Array.isArray(json?.data) ? json.data[0] : null;
    return (item?.attributes || item)?.seo?.head_code || null;
  } catch (error) {
    console.error("fetchDetailHeadCode failed:", error.message);
    return null;
  }
}

// Raw head_code from the CMS for this URL, or null.
export async function getHeadCode(pathname, { revalidate = 300 } = {}) {
  const slug = slugFromPathname(pathname);
  const detail = await fetchDetailHeadCode(slug, revalidate);
  if (detail) return detail;
  const rows = await fetchPageRows(pathname, revalidate);
  return rows.map((p) => p?.seo?.head_code).find((v) => typeof v === "string" && v.trim()) || null;
}
