// FILE: src/app/properties/residential/page.js
// Real route because /properties/[slug] (property detail) would otherwise claim
// this URL before the [...slug] catch-all sees it. Content comes from the
// Strapi page with slug "properties/residential".
import CmsPage, { cmsPageMetadata } from "@/components/CmsPage";

const SLUG = "properties/residential";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return cmsPageMetadata(SLUG, "/properties/residential");
}

export default function Page({ searchParams }) {
  return <CmsPage slug={SLUG} searchParams={searchParams} />;
}
