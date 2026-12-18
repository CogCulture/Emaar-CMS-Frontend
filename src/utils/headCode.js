// FILE: src/utils/headCode.js
// Turns the CMS "head_code" box (raw HTML pasted by editors) into a safe,
// structured list of tags for <head>.
//
// Allowed: <meta name|property ... content>, <link rel=... href>,
//          <script type="application/ld+json">.
// Dropped: every other tag, any other <script>, event handlers, and the
//          tags each page already generates (canonical, description, ...),
//          so the box cannot run JavaScript or duplicate built-in SEO tags.

import { structuredDataScript } from "@/utils/structuredData";

const MAX_INPUT = 200 * 1024;

// Already output from the URL or the SEO fields; a second copy would conflict.
const BUILT_IN_META = new Set([
  "description",
  "keywords",
  "og:title",
  "og:description",
  "og:image",
  "og:url",
]);
const ALLOWED_LINK_REL = new Set([
  "alternate",
  "prev",
  "next",
  "author",
  "publisher",
  "me",
  "preconnect",
  "dns-prefetch",
]);

const ENTITIES = { "&amp;": "&", "&quot;": '"', "&#39;": "'", "&apos;": "'", "&lt;": "<", "&gt;": ">" };
const decode = (v) => v.replace(/&(amp|quot|#39|apos|lt|gt);/g, (m) => ENTITIES[m] || m);

function attrs(tagSource) {
  const out = {};
  const re = /([a-zA-Z_:][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
  let m;
  while ((m = re.exec(tagSource))) {
    out[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4] ?? "");
  }
  return out;
}

const safeHref = (href) => /^(https?:\/\/|\/)/i.test(String(href || "").trim());
const safeKey = (v) => /^[\w:.-]{1,100}$/.test(v);

export function parseHeadCode(input) {
  const result = { metas: [], links: [], jsonLd: [], skipped: [] };
  if (typeof input !== "string" || !input.trim()) return result;

  const html = input.slice(0, MAX_INPUT).replace(/<!--[\s\S]*?-->/g, "");

  // JSON-LD blocks first, then remove every <script>…</script> so nothing
  // inside one can be mistaken for a <meta> or <link>.
  const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
  let m;
  while ((m = scriptRe.exec(html))) {
    const type = (attrs(m[1]).type || "").toLowerCase().trim();
    if (type !== "application/ld+json") {
      result.skipped.push("script (only application/ld+json is allowed)");
      continue;
    }
    const json = structuredDataScript(m[2]);
    if (json) result.jsonLd.push(json);
    else result.skipped.push("ld+json block with invalid JSON");
  }
  const rest = html.replace(scriptRe, "");

  for (const tag of rest.match(/<meta\b[^>]*>/gi) || []) {
    const a = attrs(tag);
    const key = a.name ? "name" : a.property ? "property" : null;
    const value = key ? a[key].trim() : "";
    if (!key || !safeKey(value) || typeof a.content !== "string") {
      result.skipped.push(`meta ${value || "(unnamed)"}`);
      continue;
    }
    if (BUILT_IN_META.has(value.toLowerCase())) {
      result.skipped.push(`meta ${value} (set by the SEO fields)`);
      continue;
    }
    result.metas.push({ [key]: value, content: a.content.slice(0, 2000) });
  }

  for (const tag of rest.match(/<link\b[^>]*>/gi) || []) {
    const a = attrs(tag);
    const rel = (a.rel || "").toLowerCase().trim();
    if (rel === "canonical") {
      result.skipped.push("link canonical (set automatically per page)");
      continue;
    }
    if (!ALLOWED_LINK_REL.has(rel) || !safeHref(a.href)) {
      result.skipped.push(`link ${rel || "(no rel)"}`);
      continue;
    }
    result.links.push({
      rel,
      href: a.href.trim(),
      ...(a.hreflang && safeKey(a.hreflang) ? { hrefLang: a.hreflang } : {}),
      ...(a.title ? { title: a.title.slice(0, 200) } : {}),
    });
  }

  return result;
}
