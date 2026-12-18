// FILE: src/components/listing/ProjectListingSection.jsx
"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { inferCity, matchesCatalogFilters, projectHref } from "@/data/projects";
import MediaCredit from "@/components/MediaCredit";

const PAD = "px-[clamp(20px,4vw,64px)]";
const EYEBROW = "font-nav text-[10px] font-semibold uppercase tracking-[0.25em] text-[#1c1a17]/65";
const BTN =
  "inline-flex h-[60px] items-center justify-center border px-6 text-center font-nav text-[11px] font-bold uppercase tracking-[0.2em] transition-colors";
const BTN_DARK = `${BTN} border-[#111] bg-[#111] text-white hover:bg-[#2b2b2e]`;
const BTN_LINE = `${BTN} border-[#111]/40 bg-transparent text-[#111] hover:border-[#111]`;

const FILTER_KEYS = ["type", "city", "price"];
const EMPTY_FILTERS = { type: "any", city: "any", price: "any" };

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

const ShowIcon = () => (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <rect x="1" y="2" width="14" height="5" stroke="currentColor" strokeWidth="1.2" />
    <rect x="1" y="9" width="14" height="5" stroke="currentColor" strokeWidth="1.2" />
  </svg>
);
const GridIcon = () => (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <rect x="1" y="1" width="6" height="6" stroke="currentColor" strokeWidth="1.2" />
    <rect x="9" y="1" width="6" height="6" stroke="currentColor" strokeWidth="1.2" />
    <rect x="1" y="9" width="6" height="6" stroke="currentColor" strokeWidth="1.2" />
    <rect x="9" y="9" width="6" height="6" stroke="currentColor" strokeWidth="1.2" />
  </svg>
);

function detailHref(item) {
  if (item.href) return item.href;
  if (item.hasDetail === false) {
    return `/contact-us?project=${encodeURIComponent(item.name || item.slug)}`;
  }
  return projectHref(item.slug);
}

/* ---------------------------------- cards --------------------------------- */

function Card({ item, labels }) {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const text = item.description || item.launchDescription || item.tagline || "";
  const long = text.length > 110;
  const kind = item.category === "commercial" ? labels.commercial : labels.residential;

  return (
    <li data-testid="listing-item" className="h-full">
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
          <p className={`${EYEBROW} m-0`}>{item.city ? `${kind} · ${item.city}` : kind}</p>
          <h3 className="m-0 mt-3 font-serif text-[28px] font-light leading-[1.2] text-[#111]">{item.name}</h3>
          {item.priceFrom && (
            <p className="m-0 mt-2 font-nav text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6f6553]">
              {item.priceFrom}
            </p>
          )}
          {text && (
            <p className={`m-0 mt-4 text-[15px] leading-[1.8] text-[#6b675f] ${open ? "" : "line-clamp-3"}`}>
              {text}
            </p>
          )}
          {long && (
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              className={`${EYEBROW} mt-4 self-start border-b border-[#1c1a17]/40 pb-1 text-left`}
            >
              {open ? labels.seeLess : labels.seeMore}
            </button>
          )}

          <div className="mt-auto grid grid-cols-2 gap-3 pt-8">
            <Link href={labels.registerHref} className={BTN_DARK}>
              {labels.register}
            </Link>
            <Link href={detailHref(item)} className={BTN_LINE}>
              {labels.explore}
              <span className="sr-only"> {item.name}</span>
            </Link>
          </div>
        </div>
      </article>
    </li>
  );
}

/* -------------------------------- showcase -------------------------------- */

function Pic({ item, soldOutLabel, className = "" }) {
  return (
    <div className={`relative aspect-[4/3] w-full overflow-hidden bg-[#e9e3d6] ${className}`}>
      {item.image ? (
        <Image src={item.image} alt={item.name} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
      ) : (
        <span className="absolute inset-0 grid place-items-center font-serif text-[22px] font-light text-[#1c1a17]/35">
          {item.name}
        </span>
      )}
      <MediaCredit text={item.imageCredit} />
      {item.soldOut && (
        <span className="absolute left-0 top-6 bg-[#111] px-4 py-2 font-nav text-[10px] font-bold uppercase tracking-[0.2em] text-white">
          {soldOutLabel}
        </span>
      )}
    </div>
  );
}

function Showcase({ item, flip, labels }) {
  return (
    <article className="grid items-center gap-8 border-t border-[#11111124] py-12 lg:grid-cols-2 lg:gap-[5vw]">
      <Pic item={item} soldOutLabel={labels.soldOut} className={flip ? "lg:order-2" : ""} />
      <div>
        <p className={`${EYEBROW} m-0 flex items-center gap-3`}>
          <span>{item.soldOut ? labels.soldOut : labels.available}</span>
          {item.city && <span className="opacity-60">· {item.city}</span>}
        </p>
        <h3 className="m-0 mt-4 font-serif text-[32px] font-light leading-[1.15] text-[#111] sm:text-[40px]">
          {item.name}
        </h3>
        {(item.tagline || item.description) && (
          <p className="m-0 mt-4 max-w-[560px] text-[15px] leading-[1.8] text-[#6b675f]">
            {item.tagline || item.description}
          </p>
        )}
        {item.priceFrom && (
          <p className="m-0 mt-3 font-nav text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6f6553]">
            {item.priceFrom}
          </p>
        )}
        <Link href={detailHref(item)} className={`${BTN_LINE} mt-9`}>
          {labels.explore} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}

function GridCard({ item, labels }) {
  return (
    <li>
      <Link href={detailHref(item)} className="group block">
        <Pic item={item} soldOutLabel={labels.soldOut} />
        <h3 className="m-0 mt-5 font-serif text-[22px] font-light text-[#111]">{item.name}</h3>
        <p className={`${EYEBROW} mt-3 inline-flex items-center gap-2`}>
          {labels.explore} <span aria-hidden="true">→</span>
        </p>
      </Link>
    </li>
  );
}

/* --------------------------------- section -------------------------------- */

export default function ProjectListingSection({ config = {}, items = [], initialFilters = EMPTY_FILTERS }) {
  const labels = {
    home: config.home_label || "Home",
    breadcrumb: config.breadcrumb_label || config.title || "Properties",
    tabAll: config.tab_all_label || "All",
    tabNew: config.tab_new_label || "Newly launched",
    tabAvailable: config.tab_available_label || "Now available",
    tabOngoing: config.tab_ongoing_label || "Ongoing",
    tabCompleted: config.tab_completed_label || "Completed",
    statNew: config.stat_new_label || "Newly launched",
    statAvailable: config.stat_available_label || "Now available",
    statTotal: config.stat_total_label || "Total",
    statTotalFiltered: config.stat_total_filtered_label || "Matching projects",
    filterType: config.filter_type_label || "Property Type",
    filterCity: config.filter_city_label || "City",
    filterPrice: config.filter_price_label || "Price Range",
    filterAny: config.filter_any_label || "Any",
    reset: config.filter_reset_label || "Reset filters",
    filterEmpty: config.filter_empty_label || "No projects match the selected filters.",
    aria: config.filter_aria_label || "Filter projects",
    residential: config.residential_label || "Residential",
    commercial: config.commercial_label || "Commercial",
    available: config.available_label || "Available",
    soldOut: config.sold_out_label || "Sold out",
    showcase: config.showcase_label || "Showcase",
    grid: config.grid_label || "Grid",
    explore: config.explore_label || "Explore",
    register: config.register_label || "Register interest",
    registerHref: config.register_href || "/contact-us",
    seeMore: config.see_more_label || "See more",
    seeLess: config.see_less_label || "See less",
    empty: config.empty_label || "Nothing to show here yet.",
  };

  const tabMode = config.tabs || "none";
  const [filters, setFilters] = useState({ ...EMPTY_FILTERS, ...initialFilters });
  const [tab, setTab] = useState("all");
  const [view, setView] = useState("showcase");

  useEffect(() => {
    setFilters({ ...EMPTY_FILTERS, ...initialFilters });
  }, [initialFilters.type, initialFilters.city, initialFilters.price]); // eslint-disable-line react-hooks/exhaustive-deps

  const hasActiveFilter = FILTER_KEYS.some((k) => filters[k] && filters[k] !== "any");

  const groups = useMemo(() => {
    const cityOptions = new Map(DEFAULT_OPTIONS.city.map((o) => [o.value, o]));
    for (const it of items) {
      const { city, citySlug } = inferCity(it);
      if (city && citySlug && !cityOptions.has(citySlug)) cityOptions.set(citySlug, { value: citySlug, label: city });
    }
    return [
      { key: "type", label: labels.filterType, options: DEFAULT_OPTIONS.type },
      { key: "city", label: labels.filterCity, options: Array.from(cityOptions.values()) },
      { key: "price", label: labels.filterPrice, options: DEFAULT_OPTIONS.price },
    ];
  }, [items, labels.filterType, labels.filterCity, labels.filterPrice]);

  const syncUrl = (next) => {
    if (typeof window === "undefined") return;
    const qs = new URLSearchParams(window.location.search);
    for (const k of FILTER_KEYS) {
      if (next[k] && next[k] !== "any") qs.set(k, next[k]);
      else qs.delete(k);
    }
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

  const matching = useMemo(() => items.filter((i) => matchesCatalogFilters(i, filters)), [items, filters]);

  const isAvailable = (i) => matchesCatalogFilters(i, { status: "now-selling" });
  const byStatus = (s) => matching.filter((i) => String(i.status || "").toLowerCase() === s);

  const tabs =
    tabMode === "launch"
      ? [
          { id: "all", label: labels.tabAll, list: matching },
          { id: "new", label: labels.tabNew, list: matching.filter((i) => matchesCatalogFilters(i, { status: "just-launched" })) },
          { id: "available", label: labels.tabAvailable, list: matching.filter(isAvailable) },
        ]
      : tabMode === "status"
        ? [
            { id: "all", label: labels.tabAll, list: matching },
            { id: "ongoing", label: labels.tabOngoing, list: byStatus("ongoing") },
            { id: "completed", label: labels.tabCompleted, list: byStatus("completed") },
          ]
        : [{ id: "all", label: labels.tabAll, list: matching }];

  const current = tabs.find((t) => t.id === tab) ?? tabs[0];
  const list = current.list;

  const stats = [
    [matching.filter((i) => matchesCatalogFilters(i, { status: "just-launched" })).length, labels.statNew],
    [matching.filter(isAvailable).length, labels.statAvailable],
    [matching.length, hasActiveFilter ? labels.statTotalFiltered : labels.statTotal],
  ];

  const showcaseView = config.layout === "showcase";

  return (
    <section className={`${PAD} pb-20 text-[#1c1a17] sm:pb-24`} data-testid="project-listing">
      {config.show_breadcrumb && (
        <nav aria-label="Breadcrumb" className={`${EYEBROW} pt-10 sm:pt-14`}>
          <Link href="/" className="hover:text-[#111]">
            <span aria-hidden="true" className="mr-3">←</span>
            {labels.home}
          </Link>
          <span aria-hidden="true" className="mx-3 opacity-50">/</span>
          <span className="text-[#6f6553]">{labels.breadcrumb}</span>
        </nav>
      )}

      {(config.kicker || config.title || config.lede) && (
        <div className="pt-12">
          {config.kicker && (
            <p className={`${EYEBROW} m-0 flex items-center gap-5`}>
              <span>{config.kicker}</span>
              <span aria-hidden="true" className="h-px flex-1 bg-[#11111124]" />
            </p>
          )}
          {config.title && (
            <h2 className="m-0 mt-6 font-serif text-[40px] font-light leading-[1.1] text-[#111] sm:text-[clamp(44px,4.6vw,76px)]">
              {config.title}
            </h2>
          )}
          {config.lede && (
            <p className="m-0 mt-6 max-w-[820px] text-[16px] leading-[1.9] text-[#6b675f] sm:text-[18px]">
              {config.lede}
            </p>
          )}
        </div>
      )}

      {config.show_stats && (
        <dl className="m-0 mt-10 grid max-w-[620px] grid-cols-2 gap-x-10 gap-y-8 border-t border-[#11111124] pt-8 sm:grid-cols-3">
          {stats.map(([n, l]) => (
            <div key={l}>
              <dd className="m-0 font-serif text-[44px] font-light leading-none text-[#111] sm:text-[52px]">{n}</dd>
              <dt className={`${EYEBROW} mt-4`}>{l}</dt>
            </div>
          ))}
        </dl>
      )}

      {(tabMode !== "none" || config.show_filters) && (
        <div className="mt-12 flex flex-wrap items-end justify-between gap-6">
          {tabMode !== "none" && (
            <div role="tablist" aria-label={labels.aria} className="flex w-full flex-wrap border border-[#11111124] bg-white lg:w-fit">
              {tabs.map((t) => {
                const on = t.id === tab;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setTab(t.id)}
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
          )}

          {config.show_filters && (
            <div
              role="group"
              aria-label={labels.aria}
              data-testid="listing-filters"
              className="ml-auto flex w-full flex-wrap items-end gap-3 lg:w-auto lg:flex-nowrap lg:justify-end"
            >
              {groups.map((g) => (
                <label key={g.key} className="flex min-w-[150px] flex-1 flex-col gap-2 lg:w-[170px] lg:min-w-0 lg:flex-none">
                  <span className={EYEBROW}>{g.label}</span>
                  <select
                    value={g.options.some((o) => o.value === filters[g.key]) ? filters[g.key] : "any"}
                    onChange={(e) => update(g.key, e.target.value)}
                    data-testid={`listing-filter-${g.key}`}
                    className="h-[64px] border border-[#11111124] bg-white px-4 font-nav text-[12px] uppercase tracking-[0.12em] text-[#111] focus:border-[#111] focus:outline-none"
                  >
                    {g.options.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.value === "any" ? labels.filterAny : o.label}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={reset}
                  data-testid="listing-filter-reset"
                  className="h-[64px] border border-[#111]/40 px-5 font-nav text-[10px] font-bold uppercase tracking-[0.2em] text-[#111] transition-colors hover:border-[#111] hover:bg-[#111] hover:text-white"
                >
                  {labels.reset}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {showcaseView && list.length > 0 && (
        <div className="mt-10 flex gap-2" role="group" aria-label="View">
          {[["showcase", labels.showcase, ShowIcon], ["grid", labels.grid, GridIcon]].map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => setView(id)}
              className={`inline-flex h-[44px] items-center gap-2 border px-4 font-nav text-[10px] font-bold uppercase tracking-[0.18em] transition-colors ${
                view === id ? "border-[#111] bg-[#111] text-white" : "border-[#11111124] text-[#111]/60 hover:text-[#111]"
              }`}
            >
              <Icon /> {label}
            </button>
          ))}
        </div>
      )}

      {list.length === 0 ? (
        <p className="mt-10 text-[15px] text-[#1c1a17]/70">{hasActiveFilter ? labels.filterEmpty : labels.empty}</p>
      ) : showcaseView ? (
        view === "showcase" ? (
          <div className="mt-6">
            {list.map((it, i) => (
              <Showcase key={it.slug} item={it} flip={i % 2 === 1} labels={labels} />
            ))}
          </div>
        ) : (
          <ul className="m-0 mt-10 grid list-none grid-cols-1 gap-7 p-0 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {list.map((it) => (
              <GridCard key={it.slug} item={it} labels={labels} />
            ))}
          </ul>
        )
      ) : (
        <ul className="m-0 mt-10 grid list-none grid-cols-1 gap-7 p-0 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {list.map((it, i) => (
            <Card key={`${it.slug}-${i}`} item={it} labels={labels} />
          ))}
        </ul>
      )}
    </section>
  );
}
