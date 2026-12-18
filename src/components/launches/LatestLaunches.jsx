// FILE: src/components/launches/LatestLaunches.jsx
"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { inferCity, matchesCatalogFilters, projectHref } from "@/data/projects";
import MediaCredit from "@/components/MediaCredit";

const PAD = "px-[clamp(20px,4vw,64px)]";
const EYEBROW = "font-nav text-[10px] font-semibold uppercase tracking-[0.25em] text-[#1c1a17]/65";
const BTN =
  "inline-flex h-[60px] items-center justify-center border px-6 text-center font-nav text-[11px] font-bold uppercase tracking-[0.2em] transition-colors";
const BTN_DARK = `${BTN} border-[#111] bg-[#111] text-white hover:bg-[#2b2b2e]`;
const BTN_LINE = `${BTN} border-[#111]/40 bg-transparent text-[#111] hover:border-[#111]`;

function Card({ item, registerLabel = "Register interest", registerHref = "/contact-us", exploreLabel = "Explore", seeMoreLabel = "See more", seeLessLabel = "See less", residentialLabel = "Residential", commercialLabel = "Commercial" }) {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const long = (item.description || "").length > 110;
  const kind = item.category === "commercial" ? commercialLabel : residentialLabel;
  const label = item.city ? `${kind} · ${item.city}` : kind;

  return (
    <li data-testid="launch-item" className="h-full">
      <article className="flex h-full flex-col border border-[#11111112] bg-[#fcfbf9]">
        <div className="relative aspect-[8/5] w-full overflow-hidden bg-[#e9e3d6]">
          {item.image && !failed ? (
            <img
              src={item.image}
              alt={item.name}
              loading="lazy"
              onError={() => setFailed(true)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <span className="absolute inset-0 grid place-items-center font-serif text-[22px] font-light text-[#1c1a17]/35">
              {item.name}
            </span>
          )}
          <MediaCredit text={item.imageCredit} />
        </div>

        <div className="flex flex-1 flex-col px-6 pb-7 pt-7 sm:px-9">
          <p className={`${EYEBROW} m-0`}>{label}</p>
          <h2 className="m-0 mt-3 font-serif text-[28px] font-light leading-[1.2] text-[#111]">{item.name}</h2>
          {item.priceFrom && (
            <p className="m-0 mt-2 font-nav text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6f6553]">
              {item.priceFrom}
            </p>
          )}
          {item.description && (
            <p className={`m-0 mt-4 text-[15px] leading-[1.8] text-[#6b675f] ${open ? "" : "line-clamp-3"}`}>
              {item.description}
            </p>
          )}
          {long && (
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              className={`${EYEBROW} mt-4 self-start border-b border-[#1c1a17]/40 pb-1 text-left`}
            >
              {open ? seeLessLabel : seeMoreLabel}
            </button>
          )}

          <div className="mt-auto grid grid-cols-2 gap-3 pt-8">
            <Link href={registerHref} className={BTN_DARK}>
              {registerLabel}
            </Link>
            <Link href={item.href || projectHref(item.slug)} className={BTN_LINE}>
              {exploreLabel}<span className="sr-only"> {item.name}</span>
            </Link>
          </div>
        </div>
      </article>
    </li>
  );
}

const DEFAULT_OPTIONS = {
  type: [
    { value: "any", label: "Any" },
    { value: "residential", label: "Residential" },
    { value: "commercial", label: "Commercial" },
  ],
  city: [
    { value: "any", label: "Any" },
    { value: "delhi-ncr", label: "Delhi NCR" },
    { value: "lucknow", label: "Lucknow" },
    { value: "mohali", label: "Mohali" },
    { value: "jaipur", label: "Jaipur" },
    { value: "indore", label: "Indore" },
    { value: "alibag", label: "Alibag" },
  ],
  price: [
    { value: "any", label: "Any" },
    { value: "under-1", label: "Under ₹1 Cr" },
    { value: "1-2", label: "₹1 - 2 Cr" },
    { value: "2-5", label: "₹2 - 5 Cr" },
    { value: "5-plus", label: "₹5 Cr+" },
  ],
};

const EMPTY_FILTERS = { type: "any", city: "any", price: "any", status: "any" };

const tabForStatus = (status) =>
  status === "just-launched" ? "new" : status === "now-selling" ? "available" : "all";

export default function LatestLaunches({ page, items = [], allCatalog = [], searchFilters = null, initialFilters = EMPTY_FILTERS }) {
  const { cta = {} } = page;
  const [filters, setFilters] = useState({ ...EMPTY_FILTERS, ...initialFilters });
  const [tab, setTab] = useState(tabForStatus(initialFilters.status));

  // Client-side navigation to a new ?query (e.g. hero search from header) re-syncs state.
  useEffect(() => {
    setFilters({ ...EMPTY_FILTERS, ...initialFilters });
    setTab(tabForStatus(initialFilters.status));
  }, [initialFilters.type, initialFilters.city, initialFilters.price, initialFilters.status]); // eslint-disable-line react-hooks/exhaustive-deps

  const labels = {
    any: cta.filterAnyLabel || "Any",
    type: cta.filterTypeLabel || "Property Type",
    city: cta.filterCityLabel || "City",
    price: cta.filterPriceLabel || "Price Range",
    reset: cta.filterResetLabel || "Reset filters",
    empty: cta.filterEmptyLabel || "No launches match the selected filters.",
    aria: cta.filterAriaLabel || "Filter launches",
  };

  // Launches first, then every other project — used once any filter is active,
  // so a hero search for "Mohali" finds Mohali projects even if none is a launch.
  const pool = useMemo(() => {
    const map = new Map(items.map((i) => [i.slug, i]));
    for (const c of allCatalog) if (c?.slug && !map.has(c.slug)) map.set(c.slug, c);
    return Array.from(map.values());
  }, [items, allCatalog]);

  const groups = useMemo(() => {
    const cms = (key) => {
      const g = (searchFilters || []).find((x) => x.key === key);
      return g?.options?.length ? g : null;
    };
    const cityOptions = new Map((cms("city")?.options || DEFAULT_OPTIONS.city).map((o) => [o.value, o]));
    for (const it of pool) {
      const { city, citySlug } = inferCity(it);
      if (city && citySlug && !cityOptions.has(citySlug)) cityOptions.set(citySlug, { value: citySlug, label: city });
    }
    return [
      { key: "type", label: cms("type")?.label || labels.type, options: cms("type")?.options || DEFAULT_OPTIONS.type },
      { key: "city", label: cms("city")?.label || labels.city, options: Array.from(cityOptions.values()) },
      { key: "price", label: cms("price")?.label || labels.price, options: cms("price")?.options || DEFAULT_OPTIONS.price },
    ];
  }, [searchFilters, pool, labels.type, labels.city, labels.price]);

  const syncUrl = (next) => {
    const qs = new URLSearchParams();
    for (const k of Object.keys(EMPTY_FILTERS)) if (next[k] && next[k] !== "any") qs.set(k, next[k]);
    const q = qs.toString();
    window.history.replaceState(null, "", q ? `${window.location.pathname}?${q}` : window.location.pathname);
  };

  const update = (key, value) => {
    const next = { ...filters, [key]: value };
    setFilters(next);
    syncUrl(next);
  };

  const reset = () => {
    setFilters(EMPTY_FILTERS);
    setTab("all");
    syncUrl(EMPTY_FILTERS);
  };

  // "just-launched" / "now-selling" are shown as tabs; any other status
  // (e.g. "coming-soon") narrows the list directly.
  const statusIsTab = filters.status === "just-launched" || filters.status === "now-selling";
  const listFilters = {
    type: filters.type,
    city: filters.city,
    price: filters.price,
    status: statusIsTab ? "any" : filters.status,
  };
  const hasActiveFilter = Object.values(filters).some((v) => v && v !== "any");

  const base = useMemo(
    () => (hasActiveFilter ? pool : items).filter((i) => matchesCatalogFilters(i, listFilters)),
    [hasActiveFilter, pool, items, filters.type, filters.city, filters.price, filters.status] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const fresh = base.filter((i) => matchesCatalogFilters(i, { status: "just-launched" }));
  const available = base.filter((i) => matchesCatalogFilters(i, { status: "now-selling" }));

  const tabs = [
    { id: "all", label: cta.tabAllLabel || "All launches", list: base },
    { id: "new", label: cta.tabNewLabel || "Newly launched", list: fresh },
    { id: "available", label: cta.tabAvailableLabel || "Now available", list: available },
  ];
  const current = tabs.find((t) => t.id === tab) ?? tabs[0];

  const stats = [
    [fresh.length, cta.statNewLabel || "Newly launched"],
    [available.length, cta.statAvailableLabel || "Now available"],
    [base.length, hasActiveFilter ? cta.statTotalFilteredLabel || "Total projects" : cta.statTotalLabel || "Total launches"],
  ];

  return (
    <>
      <div className={`${PAD} pb-20 text-[#1c1a17] sm:pb-24`}>
        <nav aria-label="Breadcrumb" className={`${EYEBROW} pt-10 sm:pt-14`}>
          <Link href="/" className="hover:text-[#111]">
            <span aria-hidden="true" className="mr-3">←</span>{page.homeLabel || "Home"}
          </Link>
          <span aria-hidden="true" className="mx-3 opacity-50">/</span>
          <span className="text-[#6f6553]">{page.breadcrumb?.[page.breadcrumb.length - 1]?.label || "Latest launches"}</span>
        </nav>

        <p className={`${EYEBROW} m-0 mt-16 flex items-center gap-5 sm:mt-20`}>
          <span>{page.eyebrow}</span>
          <span aria-hidden="true" className="h-px flex-1 bg-[#11111124]" />
        </p>
        <h1 className="m-0 mt-6 font-serif text-[40px] font-light leading-[1.1] text-[#111] sm:text-[clamp(44px,4.6vw,76px)]">
          {page.title}
        </h1>

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-[7vw]">
          <p className="m-0 max-w-[820px] text-[16px] leading-[1.9] text-[#6b675f] sm:text-[18px]">{page.lede}</p>
          <dl className="m-0 grid grid-cols-2 gap-x-10 gap-y-8 border-t border-[#11111124] pt-8">
            {stats.map(([n, l]) => (
              <div key={l}>
                <dd className="m-0 font-serif text-[44px] font-light leading-none text-[#111] sm:text-[52px]">{n}</dd>
                <dt className={`${EYEBROW} mt-4`}>{l}</dt>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-12 flex flex-wrap items-end justify-between gap-6">
          <div role="tablist" aria-label="Launch filter" className="flex w-full flex-wrap border border-[#11111124] bg-white lg:w-fit">
            {tabs.map((t) => {
              const on = t.id === tab;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => {
                    setTab(t.id);
                    if (filters.status !== "any") {
                      const next = { ...filters, status: "any" };
                      setFilters(next);
                      syncUrl(next);
                    }
                  }}
                  className={`flex h-[64px] flex-1 items-center justify-center gap-3 whitespace-nowrap px-6 font-nav text-[11px] font-bold uppercase tracking-[0.18em] transition-colors sm:flex-none sm:px-9 ${
                    on ? "bg-[#111] text-white" : "text-[#111]/60 hover:text-[#111]"
                  }`}
                >
                  {t.label}
                  <span className="text-[10px] opacity-60">{t.list.length}</span>
                </button>
              );
            })}
          </div>

          <div role="group" aria-label={labels.aria} data-testid="launch-filters" className="ml-auto flex w-full flex-wrap items-end gap-3 lg:w-auto lg:flex-nowrap lg:justify-end">
            {groups.map((g) => (
              <label key={g.key} className="flex min-w-[150px] flex-1 flex-col gap-2 lg:w-[170px] lg:min-w-0 lg:flex-none">
                <span className={EYEBROW}>{g.label}</span>
                <select
                  value={g.options.some((o) => o.value === filters[g.key]) ? filters[g.key] : "any"}
                  onChange={(e) => update(g.key, e.target.value)}
                  data-testid={`launch-filter-${g.key}`}
                  className="h-[64px] border border-[#11111124] bg-white px-4 font-nav text-[12px] uppercase tracking-[0.12em] text-[#111] focus:border-[#111] focus:outline-none"
                >
                  {g.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.value === "any" ? labels.any : o.label}
                    </option>
                  ))}
                </select>
              </label>
            ))}
            {hasActiveFilter && (
              <button
                type="button"
                onClick={reset}
                data-testid="launch-filter-reset"
                className="h-[64px] border border-[#111]/40 px-5 font-nav text-[10px] font-bold uppercase tracking-[0.2em] text-[#111] transition-colors hover:border-[#111] hover:bg-[#111] hover:text-white"
              >
                {labels.reset}
              </button>
            )}
          </div>
        </div>

        {current.list.length === 0 ? (
          <p className="mt-10 text-[15px] text-[#1c1a17]/70">
            {hasActiveFilter ? labels.empty : cta.emptyLabel || "No launches in this list yet."}
          </p>
        ) : (
          <ul className="m-0 mt-10 grid list-none grid-cols-1 gap-6 p-0 md:grid-cols-2 xl:grid-cols-3">
            {current.list.map((it) => (
              <Card
                key={it.slug}
                item={it}
                registerLabel={cta?.cardRegisterLabel || "Register interest"}
                registerHref={cta?.cardRegisterHref || "/contact-us"}
                exploreLabel={cta?.cardExploreLabel || "Explore"}
                seeMoreLabel={cta?.seeMoreLabel || "See more"}
                seeLessLabel={cta?.seeLessLabel || "See less"}
                residentialLabel={cta?.residentialLabel || "Residential"}
                commercialLabel={cta?.commercialLabel || "Commercial"}
              />
            ))}
          </ul>
        )}
      </div>

      {/* Register band */}
      <section className={`${PAD} bg-[#e5e0d8] py-20 text-[#1c1a17] sm:py-28`}>
        <div className="grid items-end gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-[6vw]">
          <div className="max-w-[900px]">
            <p className={`${EYEBROW} m-0 flex items-center gap-5`}>
              <span>{cta.eyebrow}</span>
              <span aria-hidden="true" className="h-px flex-1 bg-[#11111124]" />
            </p>
            <h2 className="m-0 mt-6 font-serif text-[36px] font-light leading-[1.1] text-[#111] sm:text-[clamp(40px,4.4vw,72px)]">
              {cta.title}
            </h2>
            <p className="m-0 mt-6 max-w-[820px] text-[16px] leading-[1.9] text-[#6b675f]">{cta.text}</p>
          </div>
          <div className="flex flex-wrap gap-4 lg:justify-end">
            <Link href={cta.primary.href} className={`${BTN_DARK} px-8`}>
              {cta.primary.label}
            </Link>
            <Link href={cta.secondary.href} className={`${BTN_LINE} px-8`}>
              {cta.secondary.label}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}