// FILE: src/components/projects/listingPage.js
// Residential aur Commercial dono ke pages yahin se chalte hain (server component, "use client" nahi hai).
import { notFound } from "next/navigation";
import { getProjects } from "@/services/projectService";
import { getPage } from "@/services/pageService";
import { GROUPS } from "@/data/projects";
import ProjectsListing from "@/components/projects/ProjectsListing";

export function listingMetadata(category, status) {
  const g = GROUPS[`${category}/${status}`];
  if (!g) return {};
  return {
    title: `${g.title} Properties`,
    description: g.lede,
    alternates: { canonical: `/properties/${category}/${status}` },
  };
}

export async function ListingPage({ category, status }) {
  const key = `${category}/${status}`;
  const fallbackGroup = GROUPS[key];
  if (!fallbackGroup) notFound();

  const [items, cmsPage] = await Promise.all([
    getProjects({ category, status }),
    getPage(`properties/${category}`),
  ]);

  const cmsGroups = Array.isArray(cmsPage?.listingGroups) ? cmsPage.listingGroups : [];
  const cmsGroup = cmsGroups.find((g) => g.category === category && g.status === status) || cmsGroups[0];
  const group = {
    title: cmsGroup?.title || fallbackGroup.title,
    lede: cmsGroup?.lede || fallbackGroup.lede,
    exploreLabel: cmsGroup?.explore_label || "Explore",
    availableLabel: cmsGroup?.available_label || "Available",
    soldOutLabel: cmsGroup?.sold_out_label || "Sold out",
    showcaseLabel: cmsGroup?.showcase_label || "Showcase",
    gridLabel: cmsGroup?.grid_label || "Grid",
    emptyLabel: cmsGroup?.empty_label || "No properties found.",
    homeLabel: cmsGroup?.home_label || "Home",
    propertiesLabel: cmsGroup?.properties_label || "Properties",
  };

  const tabs = Object.entries(GROUPS).map(([k, v]) => ({
    label: v.title.replace(": ", " "),
    href: `/properties/${k}`,
    active: k === key,
  }));

  return (
    <main id="main-content" data-testid="properties-listing-page" className="w-full bg-[#f6f3ec] pt-[var(--hdr-h)]">
      <ProjectsListing
        title={group.title}
        lede={group.lede}
        tabs={tabs}
        items={items}
        exploreLabel={group.exploreLabel}
        availableLabel={group.availableLabel}
        soldOutLabel={group.soldOutLabel}
        showcaseLabel={group.showcaseLabel}
        gridLabel={group.gridLabel}
        emptyLabel={group.emptyLabel}
        homeLabel={group.homeLabel}
        propertiesLabel={group.propertiesLabel}
      />
    </main>
  );
}