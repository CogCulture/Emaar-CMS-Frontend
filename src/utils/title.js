// FILE: src/utils/title.js
// The root layout's title template appends " | Emaar India". Page titles must
// not carry the brand themselves, or it shows twice. CMS editors often type it
// in, so strip a trailing brand suffix wherever a title is built.
const BRAND_SUFFIX = /\s*[|\-–—:]\s*Emaar(\s+India)?(\s+Limited)?\s*$/i;

export function pageTitle(title) {
  if (typeof title !== "string") return title;
  const clean = title.replace(BRAND_SUFFIX, "").trim();
  return clean || title.trim();
}
