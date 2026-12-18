"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import StageSection from "@/components/StageSection";

import {
  isIntroDone,
  subscribeIntroDone,
} from "../intro/introConfig";

export default function Hero({ data, children }) {
  const { video, mobileVideo, poster, mobilePoster } = data;

  // Loader complete hone ka wait
  const ready = useSyncExternalStore(
    subscribeIntroDone,
    isIntroDone,
    () => false
  );

  const desktop = useRef(null);
  const mobile = useRef(null);
  const active = useRef(null);
  const userPaused = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(true);
  const [reveal, setReveal] = useState(0);

  // Loader complete hone ke baad video play
  useEffect(() => {
    if (!ready) return;

    const media = window.matchMedia("(min-width: 48rem)");

    function selectVideo() {
      const next =
        media.matches || !mobile.current
          ? desktop.current
          : mobile.current;

      if (next === active.current) return;

      active.current?.pause();

      active.current = next;

      if (!userPaused.current) {
        next.play().catch(() => {
          if (active.current === next && next.paused) {
            setPlaying(false);
          }
        });
      }
    }

    selectVideo();

    media.addEventListener("change", selectVideo);

    return () => {
      media.removeEventListener("change", selectVideo);

      active.current?.pause();

      active.current = null;
    };
  }, [ready, video, mobileVideo]);

  // Button automatically hide after 3.5 seconds
  useEffect(() => {
    if (!playing) return;

    const timer = setTimeout(() => {
      setVisible(false);
    }, 3500);

    return () => clearTimeout(timer);
  }, [playing, reveal]);

  // Hero click par button show
  function showControl() {
    setVisible(true);
    setReveal((count) => count + 1);
  }

  // Video play and pause
  function togglePlayback() {
    const el = active.current;

    if (!el) return;

    showControl();

    userPaused.current = !el.paused;

    if (el.paused) {
      el.play().catch(() => setPlaying(false));
    } else {
      el.pause();
    }
  }

  const playback = {
    muted: true,
    loop: true,
    playsInline: true,
    preload: "auto",

    onPlaying: (event) => {
      if (event.currentTarget !== active.current) return;

      setPlaying(true);
      showControl();
    },

    onPause: (event) => {
      if (event.currentTarget === active.current) {
        setPlaying(false);
      }
    },
  };

  return (
    <StageSection
      id="top"
      aria-label={data.alt}
      className="h-svh"
    >
      <h1 className="sr-only">{data.title}</h1>

      {/* Hero Video */}
      <div
        onClick={showControl}
        className="absolute inset-0 will-change-transform"
        style={{
          transform:
            "translate3d(0, calc(var(--cover, 0) * 60px), 0) scale(calc(1.05 - var(--cover, 0) * 0.03))",
        }}
      >
        {/* Mobile Video */}
        {mobileVideo && (
          <video
            ref={mobile}
            className="h-full w-full object-cover md:hidden"
            src={mobileVideo}
            poster={mobilePoster ?? poster}
            {...playback}
          />
        )}

        {/* Desktop Video */}
        <video
          ref={desktop}
          className={`h-full w-full object-cover ${
            mobileVideo ? "hidden md:block" : ""
          }`}
          src={video}
          poster={poster}
          {...playback}
        />
      </div>

      {/* Center Play / Pause Button */}
      {ready && (
        <button
          type="button"
          aria-label={playing ? "Pause video" : "Play video"}
          onClick={togglePlayback}
          className={`
            absolute left-1/2 top-1/2 z-[1]
            grid size-[44px] md:size-[56px]
            -translate-x-1/2 -translate-y-1/2
            place-items-center rounded-full
            bg-black/50 text-white backdrop-blur-sm
            transition-opacity duration-300
            focus-visible:opacity-100
            focus-visible:outline-2
            focus-visible:outline-white
            motion-reduce:transition-none
            ${
              visible || !playing
                ? "opacity-100"
                : "pointer-events-none opacity-0"
            }
          `}
        >
          <svg
  aria-hidden="true"
  width="17"
  height="17"
  viewBox="0 0 24 24"
  fill="currentColor"
>
            {playing ? (
              // Pause Icon
              <path d="M4 3h5v18H4zM15 3h5v18h-5z" />
            ) : (
              // Play Icon
              <path d="M6 2.5v19L21 12z" />
            )}
          </svg>
        </button>
      )}

      {/* Existing Dynamic Search Bar */}
      {children}
    </StageSection>
  );
}
