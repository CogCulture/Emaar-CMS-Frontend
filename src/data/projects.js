// FILE: src/data/projects.js

export const projectHref = (slug) => `/properties/${slug}`;

const IMG_DIR = "/images/projects/";

// Files ka folder: public/images/projects/
// Left side: project slug. Right side: folder mein exact filename.
const PROJECT_IMAGES = {
  elara: "elara.jpg",
  "emaar-serenity-hills": "Serenity-hills.webp",
  "casa-venero": "Casa-Venero.webp",
  "urban-oasis-phase-4": "urban-oasis.webp",
  "urban-oasis": "urban-oasis.webp",
  "the-88": "The-88.webp",
  amaris: "Amaris.webp",
  "urban-ascent": "Urban-Ascent.webp",
  "elite-oasis": "elite-oasis.webp",
  "emaar-digihomes": "Digihomes.webp",
  "india-business-centre": "Business-centre.webp",
  "emaar-business-district-83": "Business-square.webp",
  "emaar-continental-city-2": "emaar-continental-city-phase-ii.jpg",
  "emaar-continental-city": "emaar-continental-city-phase-i.jpg",
  "savana": "Savana-Jaipur-Greens.jpg",
"gomti-greens-plots":"GomtiGreensBanner-706x385.jpg"
};

// Project ki image PROJECT_IMAGES se aati hai.
// Mapping absent ho to default filename <slug>.webp hai.
// Kisi entry mein 8th argument doge to woh filename priority lega.
const p = (
  category,
  status,
  slug,
  name,
  tagline = "",
  type = "",
  soldOut = false,
  image = PROJECT_IMAGES[slug] ?? `${slug}.webp`
) => ({
  category,
  status,
  slug,
  name,
  tagline,
  type,
  soldOut,
  image: image ? `${IMG_DIR}${image}` : "",
});

export const CATEGORIES = ["residential", "commercial"];
export const STATUSES = ["ongoing", "completed"];

export const GROUPS = {
  "residential/ongoing": {
    title: "Residential: Ongoing",
    lede: "Explore our current residential launches across Delhi NCR, Mohali, Lucknow, Indore and Jaipur, from apartments and villas to plotted developments.",
  },
  "residential/completed": {
    title: "Residential: Completed",
    lede: "Communities we have delivered and the last few homes and plots still available in them.",
  },
  "commercial/ongoing": {
    title: "Commercial: Ongoing",
    lede: "Business districts and office spaces currently open for investment.",
  },
  "commercial/completed": {
    title: "Commercial: Completed",
    lede: "Our delivered commercial destinations, built for business and retail.",
  },
};

export const projects = [
  // Residential / Ongoing
  p("residential", "ongoing", "elara", "Elara", "", "3 BHK Luxury Residences"),
  p("residential", "ongoing", "emaar-serenity-hills", "Serenity Hills"),
  p("residential", "ongoing", "casa-venero", "Casa Venero", "Your haven of pure leisure.", "Luxury Villas"),
  p("residential", "ongoing", "urban-oasis-phase-4", "Urban Oasis – Phase-4", "Your tranquil modern life starts here.", "2 BHK Apartments"),
  p("residential", "ongoing", "urban-oasis", "Urban Oasis", "Reside in prominence. Revel in nature.", "3 and 4 BHK Luxury Apartments", true),
  p("residential", "ongoing", "the-88", "The 88", "Your address to flourish", "2 & 3 BHK Residences"),
  p("residential", "ongoing", "amaris", "Amaris", "A meaningful life starts here."),
  p("residential", "ongoing", "emaar-continental-city-2", "Emaar Continental City – Phase II", "The next step living", "Residential Plots"),
  p("residential", "ongoing", "emaar-continental-city", "Emaar Continental City – Phase I", "The next step living", "Residential Plots"),
  p("residential", "ongoing", "urban-ascent", "Urban Ascent", "Rise above the ordinary", "3 & 4 BHK Residences"),
  p("residential", "ongoing", "elite-oasis", "Elite Oasis", "An oasis of luxury", "3 & 4 BHK Residences"),
  p("residential", "ongoing", "savana", "Jaipur Greens Savana", "Live elevated. Live more.", "Residential Plots"),
  p("residential", "ongoing", "gomti-greens-plots", "Gomti Greens – Plots", "Everything you desire for contemporary living and more!", "Residential Plots"),

  // Residential / Completed
  p("residential", "completed", "gurgaon-greens", "Gurgaon Greens", "A harmonious lifestyle nestled in nature awaits you", "3 BHK & 4 BHK Apartments", true),
  p("residential", "completed", "imperial-gardens", "Imperial Gardens", "Live in the lap of nature", "3 BHK Apartments", true),
  p("residential", "completed", "emerald-hills-plots", "Emerald Hills Plots", "A plot for life", "Residential Plots", true),
  p("residential", "completed", "the-bungalows-mohali-hills", "The Bungalows", "Homes that evolve with your aspirations", "Bungalows", true),
  p("residential", "completed", "the-terraces", "The Terraces", "Be a part of an inspired dream", "Independent Villa Floors", true),
  p("residential", "completed", "the-villas", "The Villas", "A signature lifestyle for the privileged few", "5 Bedroom Signature Villas", true),
  p("residential", "completed", "the-views-mohali-hills", "The Views", "The epitome of community living opens its doors to you", "2, 3 & 4 BHK Apartments & Penthouses", true),
  p("residential", "completed", "mohali-hills-residential-plots", "Mohali Hills Residential Plots", "Elevate your way of life", "Residential Plots"),
  p("residential", "completed", "mohali-hills-plots", "Mohali Hills-Plots", "The world of leisure and beauty", "Residential Plots", true),
  p("residential", "completed", "marbella-villas", "Marbella Villas", "Signature villas for a coveted lifestyle", "4 & 5 BHK Villas", true),
  p("residential", "completed", "marbella-plots", "Marbella Plots", "Life on your terms", "Residential Plots", true),
  p("residential", "completed", "emaar-digihomes", "DigiHomes, Gurugram", "Luxury homes that listen", "2 BHK & 3 BHK Smart Homes", true),
  p("residential", "completed", "emerald-hills", "Emerald Hills Plots", "Your lifestyle. Your space.", "Residential Plots"),

  // Commercial / Ongoing
  p("commercial", "ongoing", "india-business-centre", "Emaar India Business Centre"),
  p("commercial", "ongoing", "emaar-business-district-83", "Emaar Business District 83", "A thriving location. A great investment.", "Shop cum Office"),

  // Commercial / Completed
  p("commercial", "completed", "emaar-business-district-114nxt", "Emaar Business District 114 NXT", "Invest. Build. Grow.", "Shop cum Office", true),
  p("commercial", "completed", "emaar-business-district-75a", "Emaar Business District 75A", "A thriving location. A great investment.", "Shop cum Office", true),
  p("commercial", "completed", "emaar-business-district-89", "Emaar Business District 89 NXT", "Rise. Beyond. Limits.", "Shop cum Office", true),
  p("commercial", "completed", "ebd114", "Emaar Business District 114", "Shop. Meet. Rise.", "Shop cum Office", true),
  p("commercial", "completed", "emaar-business-district-65nxt", "Emaar Business District 65NXT", "Shop. Meet. Rise.", "Shop cum Office", true),
  p("commercial", "completed", "ebd65", "Emaar Business District 65", "Shop. Meet. Rise.", "Shop cum Office", true),
  p("commercial", "completed", "emerald-plaza", "Emerald Plaza", "For the workaholics and the shopaholics", "Ready Commercial Spaces", true),
  p("commercial", "completed", "the-palm-square", "The Palm Square", "A business avenue encouraging you to take on the world!", "Commercial Office Spaces", true),
  p("commercial", "completed", "capital-tower-2", "Capital Tower 2", "A must-have address for thriving businesses", "Commercial Spaces", true),
  p("commercial", "completed", "capital-tower", "Capital Tower 1", "A must-have address for thriving businesses", "Commercial Spaces", true),
  p("commercial", "completed", "central-plaza", "Central Plaza", "A lucrative opportunity awaits the entrepreneur", "Commercial Spaces", true),
  p("commercial", "completed", "emerald-floors", "Emerald Floors", "Your lifestyle. Your space.", "3 BHK Luxury Villa Floors", true),
];
// ---------------------------------------------------------------------------
// Catalog filter helpers (shared by header search, hero search and the
// latest-launches page). Pure functions only: this file is imported by
// client components, so nothing here may touch fetch/process.env.
// ---------------------------------------------------------------------------

export function slugifyText(val) {
  return String(val ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const CITY_RULES = [
  { re: /\b(lucknow|gomti\s*nagar|gomti)\b/i, city: "Lucknow", citySlug: "lucknow" },
  { re: /\b(mohali|punjab|chandigarh)\b/i, city: "Mohali", citySlug: "mohali" },
  { re: /\b(alibag|alibaug)\b/i, city: "Alibag", citySlug: "alibag" },
  { re: /\b(indore)\b/i, city: "Indore", citySlug: "indore" },
  { re: /\b(jaipur)\b/i, city: "Jaipur", citySlug: "jaipur" },
  { re: /\b(gurugram|gurgaon|delhi[\s\-/]*ncr|delhi|noida|faridabad)\b/i, city: "Delhi NCR", citySlug: "delhi-ncr" },
];

function matchCity(text) {
  const s = String(text ?? "").replace(/-/g, " ").trim();
  if (!s) return null;
  for (const rule of CITY_RULES) {
    if (rule.re.test(s)) return { city: rule.city, citySlug: rule.citySlug };
  }
  return null;
}

// Explicit city wins; a generic "Delhi NCR" default loses to a more specific
// city found in the project's own name/slug/description.
export function inferCity(item = {}) {
  const explicit = matchCity(item.citySlug) || matchCity(item.city);
  const specific = matchCity(`${item.name || ""} ${item.slug || ""}`) ||
    matchCity(`${item.tagline || ""} ${item.description || ""}`);
  if (explicit) {
    return explicit.citySlug === "delhi-ncr" && specific && specific.citySlug !== "delhi-ncr"
      ? specific
      : explicit;
  }
  if (specific) return specific;
  const raw = String(item.city || "").trim();
  return raw ? { city: raw, citySlug: slugifyText(raw) } : { city: "", citySlug: "" };
}

const PRICE_BANDS = ["under-1", "1-2", "2-5", "5-plus"];

function bandFromCrore(cr) {
  if (!Number.isFinite(cr)) return "";
  if (cr < 1) return "under-1";
  if (cr < 2) return "1-2";
  if (cr <= 5) return "2-5";
  return "5-plus";
}

// Accepts a band key ("2-5") or free text ("₹1.8 Cr onwards", "95 Lakh").
export function normalizePriceBand(val) {
  const raw = String(val ?? "").trim().toLowerCase();
  if (!raw || raw.includes("xxxx")) return "";
  if (PRICE_BANDS.includes(raw)) return raw;
  if (/under|below/.test(raw)) return "under-1";
  if (/5\s*\+|5\s*cr\s*\+|above\s*5/.test(raw)) return "5-plus";
  const lakh = raw.match(/([\d.]+)\s*(?:l|lac|lacs|lakh|lakhs)\b/);
  if (lakh) return bandFromCrore(parseFloat(lakh[1]) / 100);
  const num = raw.replace(/,/g, "").match(/([\d.]+)/);
  return num ? bandFromCrore(parseFloat(num[1])) : "";
}

// Fill in the fields the filters rely on, without overwriting CMS values that
// are already in the expected shape.
export function enrichCatalogItem(item) {
  if (!item || typeof item !== "object") return item;
  const { city, citySlug } = inferCity(item);
  const priceText = item.priceFrom || item.priceBand || "";
  return {
    ...item,
    city: item.city || city,
    citySlug,
    priceBand: normalizePriceBand(item.priceBand) || normalizePriceBand(priceText),
    availability: slugifyText(item.availability),
  };
}

// `availability` is the single source of a project's sales stage.
// A just-launched project is also on sale, so it counts as now-selling.
// An unset availability falls back to the sold_out flag.
function matchesStatus(item, status) {
  const avail = slugifyText(item.availability);
  if (status === "just-launched") return avail === "just-launched";
  if (status === "coming-soon") return avail === "coming-soon";
  if (status === "now-selling") {
    if (avail === "now-selling" || avail === "just-launched") return true;
    if (avail === "coming-soon") return false;
    return !item.soldOut;
  }
  return avail === status;
}

// filters: { type, city, price, status } — "any"/empty means no constraint.
// Unknown keys are ignored so a CMS-added filter group never hides everything.
export function matchesCatalogFilters(item, filters = {}) {
  if (!item) return false;
  const want = (k) => {
    const v = filters?.[k];
    return v && v !== "any" ? String(v).toLowerCase() : "";
  };

  const type = want("type");
  if (type) {
    const cat = String(item.category || "").toLowerCase();
    const ptype = String(item.propertyType || item.type || "").toLowerCase();
    if (cat !== type && !ptype.includes(type)) return false;
  }

  const city = want("city");
  if (city && inferCity(item).citySlug !== (matchCity(city)?.citySlug || slugifyText(city))) return false;

  const price = want("price");
  if (price && (normalizePriceBand(item.priceBand) || normalizePriceBand(item.priceFrom)) !== price) return false;

  const status = want("status");
  if (status && !matchesStatus(item, status)) return false;

  return true;
}

// ---------------------------------------------------------------------------
// Listing scope (CMS-driven pages)
//
// A listing section's config decides which projects are ELIGIBLE for a page;
// the visitor-facing dropdowns then filter within that scope. Both sides use
// matchesCatalogFilters above, so the two speak the same vocabulary.
// ---------------------------------------------------------------------------

// Launches first (flagged isLaunch), then every other project once.
export function mergeCatalog(launches = [], projects = []) {
  const map = new Map();
  for (const l of launches) if (l?.slug) map.set(l.slug, { ...l, isLaunch: true });
  for (const p of projects) if (p?.slug && !map.has(p.slug)) map.set(p.slug, p);
  return Array.from(map.values());
}

const scoped = (v) => {
  const s = String(v ?? "").trim().toLowerCase();
  return s && s !== "any" ? s : "";
};

export function matchesListingScope(item, config = {}) {
  if (!item) return false;
  if (config.launches_only && !item.isLaunch) return false;

  const category = scoped(config.category);
  if (category && String(item.category || "").toLowerCase() !== category) return false;

  const status = scoped(config.status);
  if (status && String(item.status || "").toLowerCase() !== status) return false;

  // City and price reuse the visitor-facing matcher so "Gurugram" and
  // "₹2.4 Cr onwards" resolve the same way here as in the dropdowns.
  const city = scoped(config.city);
  if (city && !matchesCatalogFilters(item, { city })) return false;

  const price = scoped(config.price_band);
  if (price && !matchesCatalogFilters(item, { price })) return false;

  return true;
}

const num = (v, fallback = 100) => (typeof v === "number" && Number.isFinite(v) ? v : fallback);

export function sortCatalog(items, mode = "default") {
  const out = [...items];
  if (mode === "launch-order") {
    return out.sort((a, b) => num(a.launchOrder ?? a.order) - num(b.launchOrder ?? b.order));
  }
  if (mode === "newest") {
    return out.sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
  }
  if (mode === "ongoing-first") {
    const rank = (x) => (String(x.status || "").toLowerCase() === "ongoing" ? 0 : 1);
    return out.sort((a, b) => rank(a) - rank(b) || num(a.order) - num(b.order));
  }
  return out.sort((a, b) => num(a.order) - num(b.order));
}

// Which projects a CMS listing section should show, in display order.
export function resolveListing(catalog = [], config = {}) {
  return sortCatalog(catalog.filter((i) => matchesListingScope(i, config)), config.sort);
}
