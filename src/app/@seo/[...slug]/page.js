// FILE: src/app/@seo/[...slug]/page.js
import SeoSlot from "@/components/SeoSlot";

export default async function SeoSlotPage({ params }) {
  const { slug } = await params;
  const parts = Array.isArray(slug) ? slug : [slug].filter(Boolean);
  return <SeoSlot pathname={"/" + parts.map(decodeURIComponent).join("/")} />;
}
