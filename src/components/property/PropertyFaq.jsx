// FILE: src/components/property/PropertyFaq.jsx
import SectionEyebrow from "@/components/property/SectionEyebrow";

export default function PropertyFaq({ data, name }) {
  const items = Array.isArray(data?.items) ? data.items : [];
  if (items.length === 0) return null;

  return (
    <section
      id="faq"
      aria-label={`${name} frequently asked questions`}
      data-testid="property-faq"
      className="scroll-mt-[var(--hdr-h)] bg-[#F6F2EA] px-[clamp(20px,4vw,64px)] py-10 md:py-16"
    >
      <SectionEyebrow>{data.eyebrow || "FAQ"}</SectionEyebrow>

      {data.title && (
        <h2 className="mt-4 text-2xl font-semibold leading-tight text-[#111112]">{data.title}</h2>
      )}
      {data.lede && (
        <p className="mt-3 max-w-[720px] text-[15px] leading-[1.75] text-[#5c5346]">{data.lede}</p>
      )}

      <div className="mt-8 divide-y divide-[#1111111a] border-y border-[#1111111a]">
        {items.map((item, index) => (
          <details key={index} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-[20px] font-light text-[#111]">
              <span>{item.question}</span>
              <span
                aria-hidden="true"
                className="font-nav text-[18px] text-[#6b675f] transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="m-0 mt-3 max-w-[820px] text-[15px] leading-[1.8] text-[#6b675f]">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
