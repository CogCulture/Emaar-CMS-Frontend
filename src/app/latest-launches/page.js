// FILE: src/app/latest-launches/page.js
import { getLaunches, getLaunchesPage } from "@/services/launchService";
import { getProjects } from "@/services/projectService";
import { getPage } from "@/services/pageService";
import { launchesPage } from "@/data/launches";
import LatestLaunches from "@/components/launches/LatestLaunches";
import { pageTitle } from "@/utils/title";

export async function generateMetadata() {
  const page = await getLaunchesPage();
  return {
    title: pageTitle(page?.seo?.title || "Latest Launches"),
    description: page?.seo?.description || page?.lede || launchesPage.lede,
    alternates: { canonical: "/latest-launches" },
  };
}

const FILTER_KEYS = ["type", "city", "price", "status"];

// Hero search / header search link here with ?type=&city=&price=&status=
function readFilters(sp) {
  return Object.fromEntries(
    FILTER_KEYS.map((k) => {
      const v = Array.isArray(sp?.[k]) ? sp[k][0] : sp?.[k];
      return [k, typeof v === "string" && v.trim() ? v.trim().toLowerCase() : "any"];
    })
  );
}

export default async function LatestLaunchesPage({ searchParams }) {
  const sp = (await searchParams) || {};
  const [items, page, allCatalog, header] = await Promise.all([
    getLaunches(),
    getLaunchesPage(),
    getProjects().catch(() => []),
    getPage("header", { revalidate: 300 }).catch(() => null),
  ]);

  return (
    <main id="main-content" data-testid="latest-launches-page" className="w-full bg-[#f6f3ec] pt-[var(--hdr-h)]">
      <LatestLaunches
        page={page}
        items={items}
        allCatalog={allCatalog}
        searchFilters={header?.searchFilters || null}
        initialFilters={readFilters(sp)}
      />
    </main>
  );
}
