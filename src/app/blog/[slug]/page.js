import { notFound } from "next/navigation";
import { getPosts, getPostBySlug } from "@/services/blogService";
import { getPage } from "@/services/pageService";
import BlogArticle from "@/components/blog/BlogArticle";
import { pageTitle } from "@/utils/title";
import { breadcrumbJsonLd, jsonLdHtml } from "@/utils/breadcrumb";

const DEFAULT_PARENT = [
  { label: "Home", href: "/" },
  { label: "Emaar Blogs", href: "/blog" },
];

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};
  return {
    title: pageTitle(post.seo?.title || post.title),
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      images: post.image ? [post.image] : [],
      publishedTime: post.date,
    },
  };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const [all, blogPage] = await Promise.all([getPosts(), getPage("blog")]);
  const i = all.findIndex((p) => p.slug === post.slug);
  const older = all[i + 1] ?? null;
  const newer = i > 0 ? all[i - 1] : null;
  const more = all.filter((p) => p.slug !== post.slug).slice(0, 3);

  // The post's trail = the Blog page's CMS breadcrumb (with its last item
  // linked to /blog) + this post, so one CMS edit changes both pages.
  const parentCrumbs = Array.isArray(blogPage?.masthead?.breadcrumb) && blogPage.masthead.breadcrumb.length > 0
    ? blogPage.masthead.breadcrumb.map((c, idx, arr) => ({
        label: c.label,
        href: c.href || (idx === arr.length - 1 ? "/blog" : undefined),
      }))
    : DEFAULT_PARENT;
  const trail = [...parentCrumbs, { label: post.title, href: `/blog/${post.slug}` }];
  const breadcrumbLd = breadcrumbJsonLd(trail, `/blog/${post.slug}`);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: post.image,
    datePublished: post.date,
    publisher: { "@type": "Organization", name: "Emaar India" },
  };

  return (
    <main id="main-content" data-testid="blog-post-page" className="w-full bg-[#f6f3ec] pt-[var(--hdr-h)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }} />
      {breadcrumbLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(breadcrumbLd) }} />}
      <BlogArticle post={post} breadcrumb={trail} older={older} newer={newer} more={more} labels={blogPage?.list} />
    </main>
  );
}