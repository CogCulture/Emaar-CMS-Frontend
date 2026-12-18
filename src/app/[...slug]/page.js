import CmsPage, { cmsPageMetadata } from "@/components/CmsPage";

export const dynamic = "force-dynamic";

const joinSlug = (slug) => (Array.isArray(slug) ? slug.join("/") : slug);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const joined = joinSlug(slug);
  return cmsPageMetadata(joined, `/${joined}`);
}

export default async function DynamicCmsPage({ params, searchParams }) {
  const { slug } = await params;
  return <CmsPage slug={joinSlug(slug)} searchParams={searchParams} />;
}
