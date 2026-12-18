// FILE: src/utils/breadcrumb.js
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.emaarindia.com";

const absolute = (href) => {
  try {
    return new URL(href, SITE_URL).toString();
  } catch {
    return null;
  }
};

// schema.org BreadcrumbList from a [{ label, href }] trail. Every item gets an
// absolute URL (Google rejects relative ones); the last item falls back to
// `currentPath` since visible trails usually leave the current page unlinked.
export function breadcrumbJsonLd(trail, currentPath) {
  const items = (trail || []).filter((c) => c?.label);
  if (items.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => {
      const href = c.href || (i === items.length - 1 ? currentPath : null);
      const item = href ? absolute(href) : null;
      return { "@type": "ListItem", position: i + 1, name: c.label, ...(item ? { item } : {}) };
    }),
  };
}

export function jsonLdHtml(data) {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
