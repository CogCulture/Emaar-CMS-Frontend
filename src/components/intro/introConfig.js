export const INTRO_EVENT = "emaar:intro-fly";

export const T = {
  logoIn: 800,
  lineAt: 800,
  lineDur: 900,
  textAt: 1200,
  textDur: 800,
  retreatAt: 2900,
  retreatDur: 700,
  flyAt: 3100,
  flyDur: 1200,
  fadeAt: 4100,
  fadeDur: 1300,
};

const state = { done: false };

export const isIntroDone = () => state.done;

export const markIntroDone = () => {
  if (state.done) return;

  state.done = true;

  window.dispatchEvent(new Event("emaar:intro-done"));
};

export function shouldPlayIntro(isHome = true) {
  if (!isHome || typeof window === "undefined") return false;

  if (state.done) return false;

  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return false;
    }
  } catch {}

  return true;
}

export function subscribeIntroDone(notify) {
  window.addEventListener("emaar:intro-done", notify);

  return () => {
    window.removeEventListener("emaar:intro-done", notify);
  };
}
