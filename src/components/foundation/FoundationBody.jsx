export default function FoundationBody({ data }) {
  const { intro, paragraphs = [] } = data;

  return (
    <section className="mx-auto w-full max-w-[1320px] px-5 pb-20 md:px-16">
      <div className="w-full">
        {intro && (
          <p className="m-0 mb-6 font-serif text-[20px] font-light leading-[1.45] text-[#111] sm:text-[24px]">
            {intro}
          </p>
        )}
        {paragraphs.map((p, i) => (
          <p
            key={i}
            className="m-0 mb-4 text-[14px] leading-[1.8] sm:text-[16px] text-[#6b675f] last:mb-0"
          >
            {p}
          </p>
        ))}
      </div>
    </section>
  );
}