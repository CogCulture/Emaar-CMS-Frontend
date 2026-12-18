// FILE: src/utils/structuredData.js
// Custom JSON-LD entered per page in the CMS (seo.structured_data).
//
// The field is a Strapi `json` field, so Strapi already rejects malformed JSON
// on save — but a page must never break on bad data, so everything here fails
// closed and returns null.

const MAX_BYTES = 100 * 1024;

function parse(value) {
  if (!value) return null;
  if (typeof value === "object") return value;
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

// Returns a string ready for a <script type="application/ld+json"> tag, or null.
export function structuredDataScript(value) {
  const data = parse(value);
  if (!data) return null;

  // Accept a single node or an array of nodes; drop anything else.
  const nodes = (Array.isArray(data) ? data : [data]).filter(
    (n) => n && typeof n === "object" && !Array.isArray(n)
  );
  if (nodes.length === 0) return null;

  let json;
  try {
    json = JSON.stringify(nodes.length === 1 ? nodes[0] : nodes);
  } catch {
    return null; // circular or otherwise unserialisable
  }
  if (!json || json.length > MAX_BYTES) return null;

  // Escape so the payload can never close the script tag or open a comment.
  return json
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
