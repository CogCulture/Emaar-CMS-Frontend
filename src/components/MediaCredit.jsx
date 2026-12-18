// FILE: src/components/MediaCredit.jsx
// Credit line shown over the bottom-right of an image, for photo attribution.
// Drop it inside the image's existing `relative` container.

export default function MediaCredit({ text, className = "" }) {
  if (!text) return null;

  return (
    <span
      data-testid="media-credit"
      className={`pointer-events-none absolute bottom-0 right-0 z-10 max-w-full truncate bg-black/45 px-2 py-1 font-nav text-[10px] font-semibold uppercase tracking-[0.12em] text-white/95 ${className}`}
    >
      {text}
    </span>
  );
}
