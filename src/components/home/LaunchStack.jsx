import Image from "next/image";
import Link from "next/link";

import StageSection from "@/components/StageSection";
import LaunchVideo from "@/components/LaunchVideo";
import { EnquiryButton } from "@/components/EnquiryModal";

export default function LaunchStack({ data }) {
  const {
    kicker,
    title,
    lede,
    cue,
    nextId,
    exploreLabel = "Explore",
    registerLabel = "Register",
    priceLabel = "Starting From",
    currency = "₹",
    items = [],
  } = data;

  const cueTarget = nextId ?? (items.length ? "launch-first" : undefined);

  return (
    <>
     {/* Intro */}
<StageSection
  aria-label={title}
  className="grid min-h-svh place-items-center bg-[radial-gradient(ellipse_65%_55%_at_50%_50%,#15120e,#090807_55%,#000)]"
>
  <div className="w-full px-6 pb-[70px] pt-[88px] text-center lg:pb-[calc(88px+10svh)]">
    <div className="mx-auto max-w-[94vw]">

      {/* Section Label */}
      <p
        className="
          m-0
          font-nav
          text-[11px]
          font-bold
          uppercase
          leading-[16px]
          tracking-[0.24em]
          text-[#aaa8a5]
        "
      >
        {kicker}
      </p>

      {/* Main Heading */}
      <h2
        className="
          mb-0
          mt-[22px]
          text-balance
          font-serif
          text-[clamp(28px,3.4vw,58px)]
          font-medium
          leading-[1.14]
          text-[#f5f4ef]
        "
      >
        {title}
      </h2>

      {/* Description */}
<p
  className="
    mx-auto
    mb-0
    mt-[1.5rem]
    w-[min(40rem,92%)]
    font-sans
    text-[clamp(14.5px,1.15vw,16.5px)]
    font-normal
    leading-[1.62]
    tracking-[0.004em]
    text-[#faf9f6]
  "
>
  {lede}
</p>

      {/* Scroll To Explore */}
      {cueTarget && (
        <a
          href={`#${cueTarget}`}
          className="
            mt-8
            inline-flex
            flex-col
            items-center
            gap-3
            align-top
            font-nav
            text-[11px]
            font-semibold
            uppercase
            leading-[16px]
            tracking-[0.18em]
            text-[#85837f]
            transition-colors
            hover:text-white
            focus-visible:text-white
          "
        >
          {cue}

          <span
            aria-hidden="true"
            className="relative block h-[33px] w-px overflow-hidden bg-white/10"
          >
            <span className="launch-cue-line absolute inset-0 bg-white/15" />
          </span>
        </a>
      )}

    </div>
  </div>
</StageSection>

      {/* Launch panels */}
      {items.map((project, index) => (
        <StageSection
          as="article"
          key={project.slug}
          id={index === 0 ? "launch-first" : undefined}
          aria-label={project.name}
          data-testid="launch-panel"
          className="h-svh"
        >
          {/* Background media */}
          <div className="absolute inset-0">
            {project.video ? (
              <LaunchVideo
                src={project.video}
                poster={project.image}
                label={`${project.name} film`}
              />
            ) : (
              <picture className="absolute inset-0 block">
                {project.mobileImage && (
                  <source
                    media="(width < 640px)"
                    srcSet={project.mobileImage}
                  />
                )}

                <Image
                  src={project.image}
                  alt={[project.name, project.city].filter(Boolean).join(", ")}
                  fill
                  sizes="100vw"
                  quality={80}
                  loading={index === 0 ? "eager" : "lazy"}
                  draggable={false}
                  className="object-cover"
                />
              </picture>
            )}
          </div>

          {/* Overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent lg:bg-gradient-to-r lg:from-black/60 lg:via-black/15 lg:to-transparent"
          />

          {/* Project content */}

          <div className="absolute inset-0 flex items-end px-6 pb-[calc(var(--dock-h,64px)+3.5rem)] sm:px-12 lg:items-center lg:px-[5vw] lg:pb-0">
            <div className="w-full max-w-[680px] text-white">
              <h3 className="m-0 font-serif text-[32px] font-light leading-[1.05] sm:text-[48px] lg:text-[56px]">
                {project.name}
              </h3>

              <p className="mb-0 mt-5 font-nav text-[11px] font-semibold uppercase tracking-[0.25em] text-white/90 sm:mt-6">
                {project.city}
              </p>

              <p className="mb-0 mt-3 text-[15px] font-normal leading-[1.5] text-white sm:text-[16px]">
                {project.type}
                {project.config && (
                  <>
                    <span className="mx-2 text-white/55">/</span>
                    {project.config}
                  </>
                )}
              </p>

              {/* Starting price */}
              <div className="mt-5 sm:mt-6">
                <p className="m-0 font-nav text-[10px] font-semibold uppercase tracking-[0.23em] text-white/85">
                  {project.priceLabel ?? priceLabel}
                </p>
                <p className="mb-0 mt-1.5 text-[18px] font-normal leading-tight text-white">
                  {(() => {
                    const curr = project.currency ?? currency;
                    const price = project.priceFrom ?? "XXXX";
                    return curr ? `${curr} ${price}` : price;
                  })()}
                </p>
              </div>

              {/* Explore opens the project page. Register opens Get in touch. */}
              <div className="mt-6 flex flex-wrap items-center gap-4 sm:mt-7">
                <Link
                  href={project.href}
                  data-testid="launch-explore"
                  className="group inline-flex min-h-11 items-center gap-2 font-nav text-[11px] font-semibold uppercase tracking-[0.18em] text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  <span className="border-b border-white/70 pb-0.5 transition-colors group-hover:border-white">
                    {exploreLabel}
                  </span>

                  <svg
                    aria-hidden="true"
                    width="12"
                    height="10"
                    viewBox="0 0 12 10"
                    fill="none"
                    className="transition-transform group-hover:translate-x-0.5"
                  >
                    <path
                      d="M1 5h9M6.5 1.5 10 5 6.5 8.5"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>

                  <span className="sr-only"> {project.name}</span>
                </Link>

                <EnquiryButton
                  source={`launch-${project.slug}`}
                  data-testid="launch-register"
                  className="inline-flex min-h-11 items-center justify-center border border-white/80 bg-transparent px-5 font-nav text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  {registerLabel}
                  <span className="sr-only"> for {project.name}</span>
                </EnquiryButton>
              </div>
            </div>
          </div>
        </StageSection>
      ))}
    </>
  );
}
