const rawStrapiUrl = process.env.NEXT_PUBLIC_STRAPI_URL || "";
const isLocalhost = !rawStrapiUrl || rawStrapiUrl.includes("localhost") || rawStrapiUrl.includes("127.0.0.1");

function formatUploadUrl(url) {
  if (!url) return null;
  const normalizedUrl = url.startsWith("uploads/") ? `/${url}` : url;

  if (/^(https?:)?\/\//i.test(normalizedUrl)) {
    const uploadPath = normalizedUrl.match(
      /^(?:https?:)?\/\/[^/]+(\/uploads\/[^?#]*)(\?[^#]*)?(#.*)?$/i
    );
    if (isLocalhost && uploadPath) {
      return `${uploadPath[1]}${uploadPath[2] || ""}${uploadPath[3] || ""}`;
    }
    return normalizedUrl;
  }

  if (normalizedUrl.startsWith("/uploads/")) {
    if (isLocalhost) {
      return normalizedUrl;
    }
    return `${rawStrapiUrl.replace(/\/+$/, "")}${normalizedUrl}`;
  }

  return normalizedUrl;
}

/**
 * Resolves any image/video URL:
 * - If it's a Strapi v4 media object ({ data: { attributes: { url } } }) -> formats upload URL
 * - If it's a string starting with /uploads -> formats upload URL
 * - If it's already an absolute URL (http...) -> returns as is
 * - If it's a local static asset (/images/...) -> returns as is
 */
export function getStrapiMedia(mediaInput) {
  if (!mediaInput) return null;

  // Case 1: Plain string
  if (typeof mediaInput === "string") {
    return formatUploadUrl(mediaInput);
  }

  // Case 2: Strapi v4 single media relation: { data: { attributes: { url } } }
  const attrUrl = mediaInput.data?.attributes?.url;
  if (attrUrl) {
    return formatUploadUrl(attrUrl);
  }

  // Case 3: Strapi flat media object: { url: "/uploads/..." }
  if (mediaInput.url) {
    return formatUploadUrl(mediaInput.url);
  }

  return null;
}

/**
 * The credit line for an image, taken from the media item's `caption` in the
 * Strapi Media Library. Set it once per image and it travels wherever that
 * image is used. Returns null when there is no caption.
 */
export function getStrapiMediaCaption(mediaInput) {
  if (!mediaInput || typeof mediaInput === "string") return null;
  const caption =
    mediaInput.data?.attributes?.caption ??
    mediaInput.caption ??
    null;
  const text = typeof caption === "string" ? caption.trim() : "";
  return text || null;
}

/**
 * The image's "Alternative text" from the Strapi Media Library, or null.
 * Callers fall back to the item's title so no content image ships with empty alt.
 */
export function getStrapiMediaAlt(mediaInput) {
  if (!mediaInput || typeof mediaInput === "string") return null;
  const alt = mediaInput.data?.attributes?.alternativeText ?? mediaInput.alternativeText ?? null;
  const text = typeof alt === "string" ? alt.trim() : "";
  return text || null;
}
