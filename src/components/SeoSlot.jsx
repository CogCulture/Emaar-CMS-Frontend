// FILE: src/components/SeoSlot.jsx
// Per-route SEO content (CMS SEO footer + head_code), rendered by the @seo
// parallel route. It lives there and not in the root layout because the root
// layout is not re-rendered on client-side navigation; the slot is, so the
// content always matches the current URL and the footer remounts collapsed.
import { getSeoFooter, getHeadCode } from "@/services/pageService";
import { parseHeadCode } from "@/utils/headCode";
import CustomHead from "@/components/CustomHead";
import SeoFooter from "@/components/SeoFooter";

export default async function SeoSlot({ pathname }) {
  const [seoFooter, headCode] = await Promise.all([
    getSeoFooter(pathname).catch(() => null),
    getHeadCode(pathname).catch(() => null),
  ]);

  return (
    <>
      <CustomHead head={parseHeadCode(headCode)} />
      <SeoFooter key={pathname} data={seoFooter} />
    </>
  );
}
