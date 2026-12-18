import { notFound } from "next/navigation";
import Image from "next/image";
import { getPropertyBySlug } from "@/services/propertyService";

import PropertyHero from "@/components/property/PropertyHero";
import PropertyOverview from "@/components/property/PropertyOverview";
import PropertyHighlights from "@/components/property/PropertyHighlights";
import PropertyGallery from "@/components/property/PropertyGallery";
import PropertyAmenities from "@/components/property/PropertyAmenities";
// import PropertyLocation from "@/components/property/PropertyLocation";
import PropertyConnectivity from "@/components/property/PropertyConnectivity";
import PropertyFaq from "@/components/property/PropertyFaq";
import SectionEyebrow from "@/components/property/SectionEyebrow";
import MediaCredit from "@/components/MediaCredit";
import { pageTitle } from "@/utils/title";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.emaarindia.com";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);

  if (!property) return {};

  const { title, description, image } = property.seo ?? {};

  return {
    title: pageTitle(title ?? property.name),
    description,
    alternates: { canonical: `/properties/${slug}` },
    openGraph: {
      title: title ?? property.name,
      description,
      images: image ? [image] : [],
    },
  };
}

export default async function PropertyPage({ params }) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);

  if (!property) notFound();

  const { location } = property;
  const mapMode = location?.mapMode === "image" ? "image" : "location";
  const mapImageUrl = mapMode === "image" ? location?.mapImage?.trim() || "" : "";
  const mapEmbedUrl = mapMode === "location" ? location?.embedUrl?.trim() || "" : "";
  const hasLocationMap = Boolean(mapImageUrl || mapEmbedUrl);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: property.name,
    description: property.seo?.description,
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: (property.breadcrumb.trail || []).map((crumb, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: crumb.label,
        item: new URL(crumb.href, SITE_URL).toString(),
      })),
    },
  };

  return (
    <main
      id="main-content"
      data-testid="property-detail-page"
      className="w-full pt-[var(--hdr-h)]"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />


      <PropertyHero
        name={property.name}
        breadcrumb={property.breadcrumb}
        hero={property.hero}
      />

      {property.overview && <PropertyOverview data={property.overview} />}

      {property.highlights?.items?.length > 0 && (
        <PropertyHighlights data={property.highlights} />
      )}

      {property.gallery?.tabs?.length > 0 && (
        <PropertyGallery data={property.gallery} />
      )}

      {property.amenities?.items?.length > 0 && (
        <PropertyAmenities data={property.amenities} />
      )}

      {/* Previous interactive map, saved for future use.
      {property.location?.origin && (
        <PropertyLocation data={property.location} />
      )}
      */}

      {hasLocationMap && (
        <section
          id="location"
          aria-label={`${property.name} location`}
          data-testid="property-location"
          className="scroll-mt-[var(--hdr-h)] bg-[#F6F2EA] px-[clamp(20px,4vw,64px)] py-10 md:py-16"
        >
          <SectionEyebrow>{location.eyebrow || "Location"}</SectionEyebrow>

          {location.mapTitle && (
            <h2 className="mt-4 text-2xl font-semibold leading-tight text-[#111112]">
              {location.mapTitle}
            </h2>
          )}

          {mapMode === "image" ? (
            <div className="relative mt-6 h-[320px] w-full bg-white md:h-[450px]">
              <Image
                src={mapImageUrl}
                alt={`${property.name} location map`}
                fill
                sizes="100vw"
                className="object-contain"
              />
              <MediaCredit text={location.mapImageCredit} />
            </div>
          ) : (
            <>
              {location.openUrl && (
                <a
                  href={location.openUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex font-nav text-[11px] font-semibold uppercase tracking-[0.12em] underline underline-offset-4"
                >
                  {location.openLabel || "Open in Google Maps"}
                </a>
              )}
              <iframe
                src={mapEmbedUrl}
                title={`${property.name} on Google Maps`}
                width="600"
                height="450"
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                className="mt-6 block h-[320px] w-full border-0 md:h-[450px]"
              />
            </>
          )}
        </section>
      )}

      {property.connectivity && (
        <PropertyConnectivity data={property.connectivity} />
      )}

      {property.faq && <PropertyFaq data={property.faq} name={property.name} />}
    </main>
  );
}