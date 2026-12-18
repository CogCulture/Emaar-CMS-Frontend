// FILE: src/components/SeoFooter.jsx
"use client";

import { useId, useState } from "react";
import Link from "next/link";

const CREAM = "text-[#f6f3ec]";
const MUTED = "text-[#f6f3ec]/60";
const RULE = "border-[#f6f3ec]/12";
const HEADING = `m-0 font-serif text-[26px] font-light leading-[1.2] ${CREAM} sm:text-[30px]`;
const BODY = `m-0 text-[14px] leading-[1.75] ${MUTED} sm:text-[15px]`;

function Chevron({ up }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={`transition-transform duration-300 ${up ? "" : "rotate-180"}`}
    >
      <path d="M3.5 10L8 5.5L12.5 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Light markdown: blank-line blocks, "#/##/###" headings and "- " lists.
function RichText({ content }) {
  const blocks = String(content || "")
    .split(/\r?\n\s*\r?\n/)
    .map((b) => b.trim())
    .filter(Boolean);
  if (blocks.length === 0) return null;

  return (
    <div className="space-y-4">
      {blocks.map((block, idx) => {
        if (block.startsWith("### ")) {
          return <h4 key={idx} className={`m-0 pt-3 font-serif text-[18px] font-normal ${CREAM}`}>{block.slice(4)}</h4>;
        }
        if (block.startsWith("## ")) {
          return <h3 key={idx} className={`m-0 pt-4 font-serif text-[22px] font-light ${CREAM}`}>{block.slice(3)}</h3>;
        }
        if (block.startsWith("# ")) {
          return <h3 key={idx} className={`m-0 pt-4 font-serif text-[26px] font-light ${CREAM}`}>{block.slice(2)}</h3>;
        }
        const lines = block.split(/\r?\n/);
        if (lines.every((l) => /^[-*]\s+/.test(l.trim()))) {
          return (
            <ul key={idx} className={`${BODY} m-0 list-disc space-y-2 pl-5`}>
              {lines.map((l, li) => (
                <li key={li}>{l.trim().replace(/^[-*]\s+/, "")}</li>
              ))}
            </ul>
          );
        }
        return <p key={idx} className={BODY}>{block}</p>;
      })}
    </div>
  );
}

function Section({ title, children, first = false }) {
  return (
    <div className={first ? "" : `border-t ${RULE} pt-10 mt-10`}>
      {title && <h2 className={`${HEADING} mb-7`}>{title}</h2>}
      {children}
    </div>
  );
}

export default function SeoFooter({ data }) {
  const panelId = useId();
  const [open, setOpen] = useState(data?.collapsible ? Boolean(data.openByDefault) : true);

  if (!data) return null;
  const { collapsible, faqTitle, faqs, linkGroups, body, openLabel, closeLabel } = data;

  const hasFaqs = faqs.length > 0;
  const hasLinks = linkGroups.length > 0;
  const hasBody = Boolean(String(body || "").trim());
  if (!hasFaqs && !hasLinks && !hasBody) return null;

  let sectionIndex = 0;
  const nextIsFirst = () => sectionIndex++ === 0;

  return (
    <section
      aria-label="More about this page"
      data-testid="seo-footer"
      className="w-full bg-[#111112] text-[#f6f3ec]"
    >
      {collapsible && (
        <div className={`relative border-b ${RULE}`}>
          <div className="flex justify-center py-5">
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls={panelId}
              aria-label={open ? closeLabel : openLabel}
              title={open ? closeLabel : openLabel}
              data-testid="seo-footer-toggle"
              className="grid size-11 place-items-center rounded-full bg-[#f6f3ec] text-[#111112] shadow-sm transition-colors hover:bg-white"
            >
              <Chevron up={open} />
            </button>
          </div>
        </div>
      )}

      <div id={panelId} hidden={collapsible && !open}>
        <div className="px-[clamp(20px,4vw,64px)] pb-16 pt-12">
          {hasLinks &&
            linkGroups.map((group, idx) => (
              <Section key={idx} title={group.title} first={nextIsFirst()}>
                <ul className="m-0 grid list-none grid-cols-1 gap-x-10 gap-y-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
                  {group.links.map((link, li) => (
                    <li key={li}>
                      <Link
                        href={link.href}
                        className={`text-[14px] leading-[1.6] ${MUTED} underline-offset-4 transition-colors hover:text-[#f6f3ec] hover:underline`}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </Section>
            ))}

          {hasFaqs && (
            <Section title={faqTitle} first={nextIsFirst()}>
              <div data-testid="seo-footer-faqs" className={`border-t ${RULE}`}>
                {faqs.map((item, idx) => (
                  <details key={idx} className={`group border-b ${RULE}`}>
                    <summary
                      className={`flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[15px] font-semibold leading-[1.5] ${CREAM} [&::-webkit-details-marker]:hidden`}
                    >
                      <span>{item.question}</span>
                      <span
                        aria-hidden="true"
                        className="relative grid size-8 flex-none place-items-center rounded-full border border-[#f6f3ec]/30 transition-colors group-open:bg-[#f6f3ec] group-open:text-[#111112]"
                      >
                        <span className="absolute h-px w-3 bg-current" />
                        <span className="absolute h-3 w-px bg-current transition-transform duration-300 group-open:scale-y-0" />
                      </span>
                    </summary>
                    <p className={`${BODY} max-w-[900px] pb-6 pr-14`}>{item.answer}</p>
                  </details>
                ))}
              </div>
            </Section>
          )}

          {hasBody && (
            <Section first={nextIsFirst()}>
              <RichText content={body} />
            </Section>
          )}
        </div>
      </div>
    </section>
  );
}
