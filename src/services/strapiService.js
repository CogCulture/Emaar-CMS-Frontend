const STRAPI_URL = process.env.STRAPI_URL || "http://localhost:1337";

export async function getStrapiContent({ revalidate = 0 } = {}) {
  // revalidate: 0 means "fetch fresh" in dev; for static builds fall back to ISR
  // so pages can be prerendered instead of failing as dynamic routes.
  const fetchOptions =
    process.env.NODE_ENV === "development"
      ? { cache: "no-store" }
      : {
          next: {
            revalidate: revalidate > 0 ? revalidate : 60,
            tags: ["strapi-content"],
          },
        };
  try {
    const [secRes, setRes, pagesRes, artRes, pressRes, projRes] = await Promise.all([
      fetch(`${STRAPI_URL}/api/site-sections?pagination[pageSize]=100`, fetchOptions),
      fetch(
        `${STRAPI_URL}/api/site-setting?populate[default_og_image]=*&populate[enquiry_modal][populate]=*&populate[cookie_config]=*&populate[header_search][populate]=*`,
        fetchOptions
      ),
      fetch(
        `${STRAPI_URL}/api/pages?populate[contentSections][populate][items][populate]=*&populate[contentSections][populate][tiles][populate]=*&populate[contentSections][populate][stats][populate]=*&populate[contentSections][on][sections.property-location][populate][map_image]=*&populate[contentSections][populate][nav_items][populate][columns][populate][links]=*&populate[contentSections][populate][nav_items][populate][feature][populate]=*&populate[seo]=*&pagination[pageSize]=100`,
        fetchOptions
      ),
      fetch(`${STRAPI_URL}/api/articles?populate=*&pagination[pageSize]=100`, fetchOptions).catch(() => null),
      fetch(
        `${STRAPI_URL}/api/press-releases?populate[image]=*&populate[contacts][populate]=*&populate[seo][populate]=*&pagination[pageSize]=100`,
        fetchOptions
      ).catch(() => null),
      fetch(`${STRAPI_URL}/api/projects?populate=*&pagination[pageSize]=100`, fetchOptions).catch(() => null),
    ]);

    let sections = {};
    if (secRes.ok) {
      const secJson = await secRes.json();
      if (Array.isArray(secJson.data)) {
        for (const item of secJson.data) {
          const attr = item.attributes || {};
          const key = attr.section_key;
          if (!key) continue;
          const data = attr.data;
          if (Array.isArray(data)) {
            sections[key] = data;
          } else {
            sections[key] = {
              id: item.id,
              key: attr.section_key,
              title: attr.title || "",
              subtitle: attr.subtitle || "",
              badge: attr.badge || "",
              content: attr.content || "",
              cta_text: attr.cta_text || "",
              cta_link: attr.cta_link || "",
              image: attr.image || "",
              ...(data && typeof data === "object" ? data : {}),
            };
          }
        }
      }
    }

    let settings = {};
    if (setRes.ok) {
      const setJson = await setRes.json();
      const attr = setJson.data?.attributes || {};
      settings = {
        brand_title: attr.brand_title || "",
        site_logo: attr.site_logo || "",
        site_logo_alt: attr.site_logo_alt || "",
        hero_video: attr.hero_video || "",
        hero_video_type: attr.hero_video_type || "",
        hero_search_placeholder: attr.hero_search_placeholder || "",
        contact_phone: attr.contact_phone || "",
        contact_email: attr.contact_email || "",
        site_url: attr.site_url || "",
        title_template: attr.title_template || "",
        default_description: attr.default_description || "",
        skip_link_label: attr.skip_link_label || "",
        default_og_image: attr.default_og_image || null,
        enquiry_modal: attr.enquiry_modal || null,
        cookie_config: attr.cookie_config || null,
        header_search: attr.header_search || null,
        ...(attr.raw_settings && typeof attr.raw_settings === "object" ? attr.raw_settings : {}),
      };
    }

    let pages = [];
    if (pagesRes.ok) {
      const pJson = await pagesRes.json();
      if (Array.isArray(pJson.data)) {
        pages = pJson.data.map((p) => ({
          id: p.id,
          ...(p.attributes || {}),
        }));
      }
    }

    let articles = null;
    if (artRes && artRes.ok) {
      const aJson = await artRes.json();
      if (Array.isArray(aJson.data)) {
        articles = aJson.data.map((a) => ({ id: a.id, ...(a.attributes || {}) }));
      }
    }

    let pressReleases = null;
    if (pressRes && pressRes.ok) {
      const prJson = await pressRes.json();
      if (Array.isArray(prJson.data)) {
        pressReleases = prJson.data.map((p) => ({ id: p.id, ...(p.attributes || {}) }));
      }
    }

    let projects = null;
    if (projRes && projRes.ok) {
      const projJson = await projRes.json();
      if (Array.isArray(projJson.data)) {
        projects = projJson.data.map((p) => ({ id: p.id, ...(p.attributes || {}) }));
      }
    }

    return { sections, settings, pages, articles, pressReleases, projects };
  } catch (err) {
    console.warn("Strapi service unavailable, using defaults:", err.message);
    return null;
  }
}
