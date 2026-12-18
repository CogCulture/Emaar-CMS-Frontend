// FILE: src/components/CustomHead.jsx
// Renders a page's CMS head_code (already parsed and filtered) inside <head>.
export default function CustomHead({ head }) {
  if (!head) return null;
  return (
    <>
      {head.metas.map((m, i) => (
        <meta key={`cm-${i}`} {...m} />
      ))}
      {head.links.map((l, i) => (
        <link key={`cl-${i}`} {...l} />
      ))}
      {head.jsonLd.map((json, i) => (
        <script key={`cj-${i}`} type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
      ))}
    </>
  );
}
