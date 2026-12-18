import Link from "next/link";
import { getPage } from "@/services/pageService";

export default async function NotFound() {
  const page = await getPage("property-404").catch(() => null);
  const mh = page?.masthead || {};
  const eyebrow = mh.railLabel || "404 — Page Not Found";
  const title = mh.title || page?.heading || "Property Not Found";
  const text =
    mh.lede ||
    page?.description ||
    "The property you are looking for is not available or the link may be incorrect.";
  const backLabel = mh.back?.label || "Back to Home";
  const backHref = mh.back?.href || "/";

  return (
    <main className="flex min-h-[70vh] w-full flex-col items-center justify-center gap-6 bg-[#f6f3ec] px-4 pt-[var(--hdr-h)] text-center text-[#100f0d]">
      <p className="font-nav text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7a746b]">
        {eyebrow}
      </p>
      <h1 className="font-serif text-[clamp(32px,4vw,52px)] font-normal leading-[1.1]">
        {title}
      </h1>
      <p className="max-w-md font-sans text-[15px] font-light leading-relaxed text-[#524e47]">
        {text}
      </p>
      <Link
        href={backHref}
        className="inline-flex min-h-12 items-center justify-center border border-[#100f0d] bg-[#100f0d] px-7 py-3.5 font-nav text-[11px] font-semibold uppercase tracking-[0.17em] text-white transition-colors hover:bg-transparent hover:text-[#100f0d]"
      >
        {backLabel}
      </Link>
    </main>
  );
}
