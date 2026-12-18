import Image from "next/image";
import Link from "next/link";
import LegalSpine from "@/components/legal/LegalSpine";
import CareersForm from "@/components/careers/CareersForm";
import ProjectListingSection from "@/components/listing/ProjectListingSection";
import { resolveListing } from "@/data/projects";
import { getStrapiMedia } from "@/utils/media";

function renderParagraphs(text) {
  if (!text) return [];
  return String(text)
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function resolveMedia(val) {
  if (!val) return null;
  if (typeof val === "string") return val;
  return getStrapiMedia(val) || null;
}

function renderMasthead(section, fallbackTitle, fallbackDesc, slug, { showBreadcrumb = true } = {}) {
  const breadcrumb =
    Array.isArray(section?.breadcrumb) && section.breadcrumb.length > 0
      ? section.breadcrumb.map((b) => ({
          label: b.label,
          ...(b.href ? { href: b.href } : {}),
        }))
      : [
          { label: "Home", href: "/" },
          { label: section?.title || fallbackTitle || slug },
        ];

  const backLabel = section?.back_label || "Back To Home";
  const backHref = section?.back_href || "/";
  const title = section?.title || fallbackTitle || "";
  const lede = section?.lede || section?.text || fallbackDesc || "";
  const imageSrc = section?.imageUrl || resolveMedia(section?.image);
  const actions = Array.isArray(section?.actions) ? section.actions : [];

  return (
    <section className="mx-auto w-full max-w-[1320px] px-5 pb-10 pt-10 md:px-16">
      {showBreadcrumb && (
        <nav aria-label="Breadcrumb" data-testid="dynamic-page-breadcrumb">
          <ol className="m-0 flex list-none flex-wrap items-center gap-x-[10px] gap-y-[10px] p-0 text-[12px] font-semibold uppercase leading-[1.5] tracking-[0.18em] text-[#6a6a6d]">
            {breadcrumb.map((b, i) => {
              const last = i === breadcrumb.length - 1;
              return (
                <li key={i} className="contents">
                  {b.href && !last ? (
                    <Link
                      href={b.href}
                      className="inline-flex min-h-[44px] items-center text-[#6f6553] transition-colors duration-300 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
                    >
                      {b.label}
                    </Link>
                  ) : (
                    <span aria-current="page" className="inline-flex items-center">
                      {b.label}
                    </span>
                  )}
                  {!last && (
                    <span aria-hidden="true" className="opacity-50">
                      /
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      )}

      <div className="mt-4 flex flex-col gap-[18px] md:mt-16">
        {(section?.back_label || section?.back_href || (!section && title)) && (
          <Link
            href={backHref}
            className="inline-flex min-h-11 w-fit items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-900"
          >
            <svg viewBox="0 0 14 12" fill="none" aria-hidden="true" className="h-3 w-3.5">
              <path d="M13 6H1m5-5L1 6l5 5" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            {backLabel}
          </Link>
        )}

        {title && (
          <h1 className="m-0 max-w-[22em] text-balance text-[clamp(34px,5vw,60px)] font-normal leading-[1.06] tracking-[-0.012em] text-neutral-900">
            {title}
          </h1>
        )}

        {lede && (
          <p className="m-0 max-w-[900px] uppercase leading-[1.68] text-[#5c5346]">
            {lede}
          </p>
        )}

        {actions.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-3">
            {actions.map((act, idx) => (
              <Link
                key={idx}
                href={act.url || "#"}
                target={act.newTab ? "_blank" : undefined}
                rel={act.newTab ? "noopener noreferrer" : undefined}
                className={
                  act.type === "secondary"
                    ? "inline-flex min-h-11 items-center border border-neutral-900 px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-900 transition hover:bg-neutral-900 hover:text-white"
                    : "inline-flex min-h-11 items-center bg-neutral-900 px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-neutral-800"
                }
              >
                {act.text || "Learn more"}
              </Link>
            ))}
          </div>
        )}
      </div>

      {imageSrc && (
        <div className="relative mt-8 aspect-[16/9] overflow-hidden bg-[#ece7dc] lg:aspect-[21/9]">
          <Image
            src={imageSrc}
            alt={section?.image_alt || title || ""}
            fill
            priority
            sizes="(min-width: 1440px) 1320px, 100vw"
            className="object-cover"
          />
        </div>
      )}
    </section>
  );
}

function RichTextBlock({ content }) {
  const blocks = renderParagraphs(content);
  if (blocks.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-[1320px] px-5 pb-12 md:px-16">
      <div className="w-full space-y-4">
        {blocks.map((block, idx) => {
          if (block.startsWith("### ")) {
            return (
              <h3 key={idx} className="m-0 pt-4 font-serif text-[20px] font-normal text-[#111]">
                {block.slice(4)}
              </h3>
            );
          }
          if (block.startsWith("## ")) {
            return (
              <h2 key={idx} className="m-0 pt-6 font-serif text-[26px] font-light text-[#111]">
                {block.slice(3)}
              </h2>
            );
          }
          if (block.startsWith("# ")) {
            return (
              <h2 key={idx} className="m-0 pt-6 font-serif text-[30px] font-light text-[#111]">
                {block.slice(2)}
              </h2>
            );
          }
          const lines = block.split(/\r?\n/);
          const isList = lines.every((l) => /^[-*]\s+/.test(l.trim()));
          if (isList) {
            return (
              <ul key={idx} className="m-0 list-disc space-y-2 pl-5 text-[14px] leading-[1.8] text-[#6b675f] sm:text-[16px]">
                {lines.map((l, li) => (
                  <li key={li}>{l.trim().replace(/^[-*]\s+/, "")}</li>
                ))}
              </ul>
            );
          }
          return (
            <p key={idx} className="m-0 text-[14px] leading-[1.8] text-[#6b675f] sm:text-[16px]">
              {block}
            </p>
          );
        })}
      </div>
    </section>
  );
}

export default function DynamicStrapiPage({ page, catalog = [], listingFilters = {} }) {
  const sections = Array.isArray(page.contentSections) ? page.contentSections : [];
  const hasExplicitMasthead = sections.some((s) =>
    ["sections.page-masthead", "sections.about-masthead", "sections.contact-masthead", "sections.hero"].includes(
      s.__component
    )
  );
  const hasAnyHeadingSection = sections.some((s) =>
    ["sections.heading", "sections.thank-you", "sections.listing-intro"].includes(s.__component)
  );

  // Render auto-masthead only if page.heading or page.description is explicitly entered in CMS,
  // OR if the page has zero sections yet (so an empty draft/new page is not blank).
  const shouldRenderAutoMasthead =
    !hasExplicitMasthead &&
    (Boolean(page.heading) || Boolean(page.description) || (!hasAnyHeadingSection && sections.length === 0));

  const legalSections = sections.filter((s) => s.__component === "sections.legal-section");
  const renderedLegalOnce = { done: false };

  return (
    <main id="main-content" data-testid="dynamic-cms-page" className="w-full bg-[#f6f3ec] pt-[var(--hdr-h)]">
      {shouldRenderAutoMasthead &&
        renderMasthead(
          null,
          page.heading || (sections.length === 0 ? page.shortName : ""),
          page.description,
          page.slug
        )}

      {sections.map((sec, idx) => {
        const key = `${sec.__component}-${sec.id || idx}`;

        switch (sec.__component) {
          case "sections.page-masthead":
          case "sections.about-masthead":
          case "sections.contact-masthead":
            return <div key={key}>{renderMasthead(sec, page.heading || page.shortName, page.description, page.slug)}</div>;

          case "sections.hero": {
            const vidUrl = resolveMedia(sec.desktop_video) || sec.video_url || null;
            const posterUrl = resolveMedia(sec.desktop_poster) || resolveMedia(sec.poster) || null;
            return (
              <section key={key} className="relative w-full overflow-hidden bg-[#111] py-24 text-white md:py-32">
                {vidUrl ? (
                  <video
                    autoPlay
                    muted
                    loop
                    playsInline
                    poster={posterUrl || undefined}
                    className="absolute inset-0 h-full w-full object-cover opacity-55"
                  >
                    <source src={vidUrl} type="video/mp4" />
                  </video>
                ) : posterUrl ? (
                  <Image src={posterUrl} alt={sec.alt || sec.title || ""} fill className="object-cover opacity-55" />
                ) : null}
                <div className="relative mx-auto max-w-[1320px] px-5 md:px-16">
                  {sec.title && (
                    <h1 className="m-0 max-w-[18em] text-[clamp(34px,5vw,60px)] font-normal leading-[1.06] tracking-[-0.012em]">
                      {sec.title}
                    </h1>
                  )}
                  {sec.description && (
                    <p className="m-0 mt-4 max-w-[680px] text-[16px] leading-[1.7] text-white/85">
                      {sec.description}
                    </p>
                  )}
                </div>
              </section>
            );
          }

          case "sections.page-body": {
            const paragraphs = renderParagraphs(sec.paragraphs);
            if (!sec.intro && paragraphs.length === 0) return null;
            return (
              <section key={key} className="mx-auto w-full max-w-[1320px] px-5 pb-16 pt-4 md:px-16">
                <div className="w-full">
                  {sec.intro && (
                    <p className="m-0 mb-6 font-serif text-[20px] font-light leading-[1.45] text-[#111] sm:text-[24px]">
                      {sec.intro}
                    </p>
                  )}
                  {paragraphs.map((p, i) => (
                    <p key={i} className="m-0 mb-4 text-[14px] leading-[1.8] text-[#6b675f] last:mb-0 sm:text-[16px]">
                      {p}
                    </p>
                  ))}
                </div>
              </section>
            );
          }

          case "sections.heading":
            return (
              <section key={key} className="mx-auto w-full max-w-[1320px] px-5 pb-10 pt-8 md:px-16">
                {sec.heading && (
                  <h2 className="m-0 font-serif text-[clamp(26px,3.5vw,44px)] font-light leading-[1.15] text-[#111]">
                    {sec.heading}
                  </h2>
                )}
                {sec.description && (
                  <p className="m-0 mt-3 max-w-[780px] text-[15px] leading-[1.75] text-[#6b675f]">
                    {sec.description}
                  </p>
                )}
              </section>
            );

          case "sections.rich-text":
            return <RichTextBlock key={key} content={sec.content} />;

          case "sections.features":
          case "sections.feature-columns-group":
          case "sections.feature-rows-group": {
            const feats = Array.isArray(sec.feature)
              ? sec.feature
              : Array.isArray(sec.features)
                ? sec.features
                : [];
            if (!sec.heading && !sec.description && feats.length === 0) return null;
            return (
              <section key={key} className="mx-auto w-full max-w-[1320px] px-5 pb-16 pt-6 md:px-16">
                {sec.heading && (
                  <h2 className="m-0 mb-3 font-serif text-[clamp(24px,3vw,36px)] font-light text-[#111]">
                    {sec.heading}
                  </h2>
                )}
                {sec.description && (
                  <p className="m-0 mb-8 max-w-[720px] text-[15px] leading-[1.75] text-[#6b675f]">
                    {sec.description}
                  </p>
                )}
                {feats.length > 0 && (
                  <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                    {feats.map((f, fIdx) => (
                      <div key={fIdx} className="border-t border-[#1111111a] pt-6">
                        {(f.title || f.name) && (
                          <h3 className="m-0 font-serif text-[22px] font-light text-[#111]">
                            {f.title || f.name}
                          </h3>
                        )}
                        {f.description && (
                          <p className="m-0 mt-3 text-[15px] leading-[1.75] text-[#6b675f]">{f.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          }

          case "sections.faq-section": {
            const faqs = Array.isArray(sec.items) ? sec.items : [];
            return (
              <section key={key} className="mx-auto w-full max-w-[1320px] px-5 pb-16 pt-6 md:px-16">
                {sec.title && (
                  <h2 className="m-0 mb-2 font-serif text-[clamp(24px,3vw,36px)] font-light text-[#111]">
                    {sec.title}
                  </h2>
                )}
                {sec.lede && (
                  <p className="m-0 mb-8 max-w-[720px] text-[15px] leading-[1.75] text-[#6b675f]">{sec.lede}</p>
                )}
                {faqs.length > 0 && (
                  <div className="divide-y divide-[#1111111a] border-y border-[#1111111a]">
                    {faqs.map((faqItem, fIdx) => (
                      <details key={fIdx} className="group py-5">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-[20px] font-light text-[#111]">
                          <span>{faqItem.question || faqItem.q}</span>
                          <span className="font-nav text-[18px] text-[#6b675f] transition group-open:rotate-45">+</span>
                        </summary>
                        <p className="m-0 mt-3 max-w-[820px] text-[15px] leading-[1.8] text-[#6b675f]">
                          {faqItem.answer || faqItem.a}
                        </p>
                      </details>
                    ))}
                  </div>
                )}
              </section>
            );
          }

          case "sections.document-group": {
            const docItems = Array.isArray(sec.doc_items) && sec.doc_items.length > 0
              ? sec.doc_items.map((it) => ({ title: it.title, href: resolveMedia(it.file) || it.href || "#" }))
              : Array.isArray(sec.items)
                ? sec.items
                : [];
            return (
              <section key={key} className="mx-auto w-full max-w-[1320px] px-5 pb-16 pt-6 md:px-16">
                {sec.title && (
                  <h2 className="m-0 mb-2 font-serif text-[clamp(24px,3vw,36px)] font-light text-[#111]">
                    {sec.title}
                  </h2>
                )}
                {sec.text && (
                  <p className="m-0 mb-6 max-w-[720px] text-[15px] leading-[1.75] text-[#6b675f]">{sec.text}</p>
                )}
                {docItems.length > 0 && (
                  <div className="divide-y divide-[#1111111a] border-y border-[#1111111a]">
                    {docItems.map((doc, dIdx) => (
                      <div key={dIdx} className="flex items-center justify-between gap-4 py-4">
                        <span className="text-[15px] text-[#111]">{doc.title}</span>
                        {doc.href && doc.href !== "#" && (
                          <a
                            href={doc.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-nav text-[10px] font-semibold uppercase tracking-[0.2em] text-[#111] underline underline-offset-4 hover:opacity-65"
                          >
                            View PDF
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          }

          case "sections.careers-section": {
            const formData = {
              id: sec.form_id || "apply",
              title: sec.form_title || "Apply now",
              text: sec.form_text || "",
              departments: Array.isArray(sec.departments) ? sec.departments.map((d) => ({ value: d.value, label: d.label })) : [],
              locations: Array.isArray(sec.locations) ? sec.locations.map((l) => l.label || l.value) : [],
              maxFileMb: sec.max_file_mb || 5,
              privacyHref: sec.privacy_href || "/privacy-policy",
              successTitle: sec.success_title || "Thank you for applying",
              successText: sec.success_text || "Our talent team has received your application and will be in touch.",
            };
            return (
              <section key={key} className="mx-auto w-full max-w-[1320px] px-5 pb-20 pt-6 md:px-16">
                {sec.quote_text && (
                  <blockquote className="m-0 mb-8 border-l-2 border-[#111] pl-6 font-serif text-[22px] font-light leading-[1.45] text-[#111]">
                    {sec.quote_text}
                    {sec.quote_name && (
                      <footer className="mt-3 font-nav text-[11px] uppercase tracking-[0.18em] text-[#6b675f]">
                        {sec.quote_name}{sec.quote_role ? ` — ${sec.quote_role}` : ""}
                      </footer>
                    )}
                  </blockquote>
                )}
                {sec.body && (
                  <p className="m-0 mb-8 max-w-[780px] text-[15px] leading-[1.8] text-[#6b675f]">{sec.body}</p>
                )}
                <CareersForm data={formData} />
              </section>
            );
          }

          case "sections.legal-section": {
            if (renderedLegalOnce.done) return null;
            renderedLegalOnce.done = true;
            const spineData = {
              indexLabel: legalSections[0]?.index_label || "On this page",
              sections: legalSections.map((s, sIdx) => {
                let blocks = Array.isArray(s.blocks) && s.blocks.length > 0 ? s.blocks : [];
                if (blocks.length === 0) {
                  const paras = renderParagraphs(s.content).map((p) => ({ p }));
                  const listBlock =
                    Array.isArray(s.list_items) && s.list_items.length > 0
                      ? [{ list: s.list_items.map((li) => ({ k: li.term || "", t: li.text || "" })) }]
                      : [];
                  const addrLines = s.address_lines
                    ? s.address_lines.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
                    : [];
                  const addrBlock =
                    addrLines.length > 0 || s.address_email
                      ? [{ address: addrLines, ...(s.address_email ? { email: s.address_email } : {}) }]
                      : [];
                  blocks = [...paras, ...listBlock, ...addrBlock];
                }
                return {
                  id: s.section_id || `section-${sIdx + 1}`,
                  n: s.number || String(sIdx + 1).padStart(2, "0"),
                  nav: s.nav || s.title || `Section ${sIdx + 1}`,
                  title: s.title || "",
                  blocks,
                };
              }),
            };
            return <LegalSpine key={key} data={spineData} />;
          }

          case "sections.project-listing": {
            return (
              <ProjectListingSection
                key={key}
                config={sec}
                items={resolveListing(catalog, sec)}
                initialFilters={listingFilters}
              />
            );
          }

          case "sections.launches":
          case "sections.developments":
          case "sections.communities":
          case "sections.press":
          case "sections.media-tab":
          case "sections.about-businesses":
          case "sections.about-leadership":
          case "sections.about-awards":
          case "sections.featured-awards":
          case "sections.contact-offices":
          case "sections.contact-reach":
          case "sections.contact-teams": {
            const list = Array.isArray(sec.items) ? sec.items : [];
            if (!sec.title && list.length === 0) return null;
            return (
              <section key={key} className="mx-auto w-full max-w-[1320px] px-5 pb-16 pt-6 md:px-16">
                {sec.title && (
                  <h2 className="m-0 mb-2 font-serif text-[clamp(24px,3vw,36px)] font-light text-[#111]">
                    {sec.title}
                  </h2>
                )}
                {sec.lede && (
                  <p className="m-0 mb-8 max-w-[760px] text-[15px] leading-[1.75] text-[#6b675f]">{sec.lede}</p>
                )}
                {list.length > 0 && (
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {list.map((it, iIdx) => {
                      const cardImg = resolveMedia(it.image) || it.image_url || null;
                      return (
                        <div key={iIdx} className="border-t border-[#1111111a] pt-5">
                          {cardImg && (
                            <div className="relative mb-4 aspect-[16/10] overflow-hidden bg-[#ece7dc]">
                              <Image src={cardImg} alt={it.alt || it.title || it.name || ""} fill className="object-cover" />
                            </div>
                          )}
                          {(it.title || it.name || it.label || it.office) && (
                            <h3 className="m-0 font-serif text-[20px] font-light text-[#111]">
                              {it.title || it.name || it.label || it.office}
                            </h3>
                          )}
                          {(it.text || it.description || it.role || it.address || it.subtitle || it.location) && (
                            <p className="m-0 mt-2 text-[14px] leading-[1.7] text-[#6b675f]">
                              {it.text || it.description || it.role || it.address || it.subtitle || it.location}
                            </p>
                          )}
                          {(it.href || it.url || it.link) && (
                            <Link
                              href={it.href || it.url || it.link}
                              className="mt-3 inline-block font-nav text-[10px] font-semibold uppercase tracking-[0.2em] text-[#111] underline underline-offset-4"
                            >
                              {it.cta || "Explore"}
                            </Link>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          }

          case "sections.legacy":
          case "sections.about-record": {
            const stats = Array.isArray(sec.stats) ? sec.stats : [];
            return (
              <section key={key} className="mx-auto w-full max-w-[1320px] px-5 pb-16 pt-6 md:px-16">
                {sec.title && (
                  <h2 className="m-0 mb-3 font-serif text-[clamp(24px,3vw,36px)] font-light text-[#111]">{sec.title}</h2>
                )}
                {(sec.lede || sec.content || sec.note) && (
                  <p className="m-0 mb-8 max-w-[780px] text-[15px] leading-[1.75] text-[#6b675f]">
                    {sec.lede || sec.content || sec.note}
                  </p>
                )}
                {stats.length > 0 && (
                  <div className="grid grid-cols-2 gap-6 border-y border-[#1111111a] py-8 md:grid-cols-4">
                    {stats.map((st, sIdx) => (
                      <div key={sIdx}>
                        <div className="font-serif text-[clamp(28px,3.5vw,42px)] font-light text-[#111]">
                          {st.value || st.number}
                        </div>
                        <div className="mt-1 font-nav text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6b675f]">
                          {st.label || st.title}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          }

          case "sections.large-video":
          case "sections.showcase":
          case "sections.converse": {
            const vid = resolveMedia(sec.video) || resolveMedia(sec.showcase_video) || resolveMedia(sec.converse_video) || sec.video_url || null;
            const poster = resolveMedia(sec.poster) || resolveMedia(sec.video_poster) || null;
            return (
              <section key={key} className="mx-auto w-full max-w-[1320px] px-5 pb-16 pt-6 md:px-16">
                {sec.title && (
                  <h2 className="m-0 mb-2 font-serif text-[clamp(24px,3vw,36px)] font-light text-[#111]">{sec.title}</h2>
                )}
                {(sec.description || sec.subtitle || sec.lede) && (
                  <p className="m-0 mb-6 max-w-[760px] text-[15px] leading-[1.75] text-[#6b675f]">
                    {sec.description || sec.subtitle || sec.lede}
                  </p>
                )}
                {vid && (
                  <div className="overflow-hidden bg-black">
                    <video controls playsInline poster={poster || undefined} className="aspect-[16/9] w-full object-cover">
                      <source src={vid} type="video/mp4" />
                    </video>
                  </div>
                )}
                {sec.cta_label && sec.cta_link && (
                  <Link
                    href={sec.cta_link}
                    className="mt-6 inline-flex min-h-11 items-center bg-neutral-900 px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-neutral-800"
                  >
                    {sec.cta_label}
                  </Link>
                )}
              </section>
            );
          }

          case "sections.related-links": {
            const items = Array.isArray(sec.items) ? sec.items : [];
            if (items.length === 0) return null;
            return (
              <section key={key} className="mx-auto w-full max-w-[1320px] px-5 pb-20 pt-8 md:px-16">
                {sec.title && (
                  <p className="m-0 mb-6 font-nav text-[10px] font-semibold uppercase tracking-[0.3em] text-[#1c1a17]/65">
                    {sec.title}
                  </p>
                )}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                  {items.map((item, iIdx) => (
                    <Link
                      key={iIdx}
                      href={item.href || "#"}
                      className="group block border-t border-[#11111124] pt-5 transition-colors hover:border-[#111]"
                    >
                      <h3 className="m-0 font-serif text-[22px] font-light text-[#111] group-hover:opacity-70">
                        {item.title}
                      </h3>
                      {item.text && (
                        <p className="m-0 mt-2 text-[14px] leading-[1.7] text-[#6b675f]">{item.text}</p>
                      )}
                    </Link>
                  ))}
                </div>
              </section>
            );
          }

          case "sections.bottom-actions": {
            const btns = Array.isArray(sec.buttons) ? sec.buttons : [];
            return (
              <section key={key} className="mx-auto w-full max-w-[1320px] px-5 pb-16 pt-4 md:px-16">
                {sec.title && (
                  <h2 className="m-0 font-serif text-[28px] font-light text-[#111]">{sec.title}</h2>
                )}
                {sec.description && (
                  <p className="m-0 mt-3 max-w-[700px] text-[15px] leading-[1.75] text-[#6b675f]">
                    {sec.description}
                  </p>
                )}
                {btns.length > 0 && (
                  <div className="mt-6 flex flex-wrap gap-3">
                    {btns.map((b, bIdx) => (
                      <Link
                        key={bIdx}
                        href={b.url || "#"}
                        className="inline-flex min-h-11 items-center bg-neutral-900 px-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-neutral-800"
                      >
                        {b.text || "Explore"}
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            );
          }

          default: {
            const title = sec.title || sec.heading || sec.name || "";
            const bodyText = sec.text || sec.description || sec.content || sec.body || sec.quote || "";
            if (!title && !bodyText) return null;
            return (
              <section key={key} className="mx-auto w-full max-w-[1320px] px-5 pb-12 md:px-16">
                {title && (
                  <h2 className="m-0 font-serif text-[26px] font-light text-[#111]">{title}</h2>
                )}
                {bodyText && (
                  <p className="m-0 mt-3 text-[15px] leading-[1.8] text-[#6b675f]">{bodyText}</p>
                )}
              </section>
            );
          }
        }
      })}
    </main>
  );
}
