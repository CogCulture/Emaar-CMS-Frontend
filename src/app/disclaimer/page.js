import PolicyMasthead from "@/components/environmental-policy/PolicyMasthead";
import PolicyBody from "@/components/environmental-policy/PolicyBody";
import { getPage } from "@/services/pageService";

const fallbackSeo = {
  title: "Disclaimer",
  description:
    "Emaar India does not charge any fees or commissions for employment opportunities or job placements.",
};

const fallbackMasthead = {
  breadcrumb: [
    { label: "Home", href: "/" },
    { label: "Disclaimer" },
  ],
  back: { label: "Back To Home", href: "/" },
  title: "Disclaimer",
  // lede aur image nahi
};

const fallbackBody = {
  paragraphs: [
    "Emaar India does not charge any fees/commissions for employment opportunities or job placements. We are committed towards maintaining a transparent and fair hiring process. Any request for payment or personal financial information in connection with job applications is not affiliated with Emaar India. We urge the interested candidates to be cautious and not entertain such requests.",
  ],
};

export async function generateMetadata() {
  const page = await getPage("disclaimer");
  const seo = page?.seo || fallbackSeo;
  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: "/disclaimer" },
    openGraph: { title: seo.title, description: seo.description, images: seo.image ? [seo.image] : [] },
  };
}

export default async function DisclaimerPage() {
  const page = await getPage("disclaimer");
  const masthead = page?.masthead || fallbackMasthead;
  const body = page?.body || fallbackBody;

  return (
    <main id="main-content" data-testid="disclaimer-page" className="w-full bg-[#f6f3ec] pt-[var(--hdr-h)]">
      <PolicyMasthead data={masthead} />
      <PolicyBody data={body} />
    </main>
  );
}
