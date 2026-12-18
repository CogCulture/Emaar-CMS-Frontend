import "@fontsource-variable/source-sans-3";
import "./globals.css";

import Header from "@/components/Header";
import Footer from "@/components/footer";
import MobileDock from "@/components/MobileDock";
import CookieBanner from "@/components/CookieBanner";
import { EnquiryProvider } from "@/components/EnquiryModal";
import { getPage } from "@/services/pageService";

import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";

config.autoAddCss = false;

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.emaarindia.com";

export async function generateMetadata() {
  const header = await getPage("header", { revalidate: 300 }).catch(() => null);
  const siteUrl = header?.siteMeta?.siteUrl || SITE_URL;
  const brandTitle = header?.siteMeta?.brandTitle || "Emaar India";
  const titleTemplate = header?.siteMeta?.titleTemplate || `%s | ${brandTitle}`;
  const defaultDesc =
    header?.siteMeta?.defaultDescription ||
    "Emaar India is a leading real estate developer with residential, commercial and lifestyle projects.";
  const ogImage = header?.siteMeta?.defaultOgImage;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: brandTitle,
      template: titleTemplate,
    },
    description: defaultDesc,
    openGraph: {
      type: "website",
      siteName: brandTitle,
      locale: "en_IN",
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children, seo }) {
  const [header, footer] = await Promise.all([
    getPage("header", { revalidate: 300 }),
    getPage("footer", { revalidate: 300 }),
  ]);

  if (!header || !footer) {
    throw new Error("Header/footer data missing from API");
  }

  const siteUrl = header.siteMeta?.siteUrl || SITE_URL;
  const brandTitle = header.siteMeta?.brandTitle || "Emaar India";
  const skipLabel = header.siteMeta?.skipLinkLabel || "Skip to content";
  const rawLogoSrc = header.logo?.src || "";
  const fullLogoUrl = rawLogoSrc.startsWith("http") ? rawLogoSrc : `${siteUrl}${rawLogoSrc}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: brandTitle,
    url: siteUrl,
    logo: fullLogoUrl,
    sameAs: footer.social.map((item) => item.href),
  };

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      style={{ "--font-source-sans": '"Source Sans 3 Variable"' }}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />

        <EnquiryProvider config={header.enquiryModal}>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-white focus:px-4 focus:py-2 focus:text-black"
          >
            {skipLabel}
          </a>
          <Header data={header} />
          {children}
          <Footer data={footer} cookieConfig={header.cookieConfig} />
          {seo}
          <MobileDock header={header} footer={footer} cookieConfig={header.cookieConfig} />
          <CookieBanner config={header.cookieConfig} />
        </EnquiryProvider>
      </body>
    </html>
  );
}