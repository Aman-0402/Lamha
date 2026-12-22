import { useEffect, useRef, useState } from "react";
import { PLACE } from "./site";

const KEY = "lamha-intro";
/** Seconds in the film: the name settles between these two moments, and the tagline follows. */
const SETTLE = [3.6, 5.0];
const TAGLINE = 5.1;

/** Once per visit, and not with reduced motion. `?intro` forces it. */
function wanted() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return new URLSearchParams(location.search).has("intro") || !sessionStorage.getItem(KEY);
  } catch {
    return false;
  }
}

/** Decided once, so the 3D behind knows whether the visitor is about to watch the film. */
export const showsIntro = wanted();

/** True when the visitor asked the browser to save data, so no film is fetched. */
const savingData = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * A watch is put together in the dark: the strap closes into a ring, the case drops into it, the hands wind round to ten past ten and
 * a streak of light crosses the glass. The name settles in below. The film is a video drawn from the site's own 3D model
 * (src/home3d/film.ts). If it cannot play, a drawn dial with a sweeping hand brings the name in instead.
 */
export default function Intro() {
  const [open, setOpen] = useState(showsIntro);
  const [drawn, setDrawn] = useState(savingData);
  const [tagline, setTagline] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const name = useRef<HTMLParagraphElement>(null);
  const playing = useRef(false);

  const close = () => {
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {
      /* private mode: the intro will just show again */
    }
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    document.documentElement.classList.add("intro");
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    addEventListener("keydown", key);
    return () => {
      removeEventListener("keydown", key);
      document.documentElement.classList.remove("intro");
    };
  }, [open]);

  // The film: start it, follow it (the name settles with the film's clock), and give up on it if it does not start soon.
  useEffect(() => {
    if (!open || drawn || leaving) return;
    const film = video.current!;
    film.muted = true;
    film.play().catch(() => setDrawn(true));
    let frame = requestAnimationFrame(function follow() {
      const k = clamp((film.currentTime - SETTLE[0]) / (SETTLE[1] - SETTLE[0]));
      if (name.current) {
        name.current.style.letterSpacing = `${(1 - k) ** 2 * 0.6}em`;
        name.current.style.opacity = String(Math.min(1, k * 2.5));
      }
      setTagline(film.currentTime >= TAGLINE);
      frame = requestAnimationFrame(follow);
    });
    const slow = setTimeout(() => !playing.current && setDrawn(true), 2500);
    const stuck = setTimeout(() => setLeaving(true), 10000);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(slow);
      clearTimeout(stuck);
    };
  }, [open, drawn, leaving]);

  useEffect(() => {
    if (!open || !drawn) return;
    const timer = setTimeout(() => setLeaving(true), 2800);
    return () => clearTimeout(timer);
  }, [open, drawn]);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(close, 500);
    return () => clearTimeout(timer);
  }, [leaving]);

  if (!open) return null;
  return (
    <div className="intro-screen" data-leaving={leaving || undefined} role="status" aria-label={`Loading ${PLACE.name}`}>
      {drawn ? (
        <div className="intro-drawn">
          <svg viewBox="0 0 200 200" aria-hidden fill="none" stroke="#c9a24b" strokeWidth="5" strokeLinecap="round">
            <circle cx="100" cy="100" r="86" className="i-ring" />
            <path d="M100 30v16M100 154v16M30 100h16M154 100h16" />
            <path d="M100 100V62" strokeWidth="7" />
            <path d="M100 100 128 100" strokeWidth="7" />
            <path d="M100 100V40" stroke="#e0483a" strokeWidth="3" className="i-sweep" />
          </svg>
          <p className="intro-name">{PLACE.name}</p>
        </div>
      ) : (
        <div className="intro-stage">
          <video
            ref={video}
            src={`${import.meta.env.BASE_URL}intro.mp4`}
            muted
            playsInline
            preload="auto"
            aria-hidden
            onPlaying={() => (playing.current = true)}
            onEnded={() => setLeaving(true)}
            onError={() => setDrawn(true)}
          />
          <div className="intro-words" aria-hidden>
            <p className="intro-name" ref={name}>{PLACE.name}</p>
            <p className="intro-tag" data-on={tagline || undefined}>{PLACE.tagline}</p>
          </div>
        </div>
      )}
      <button type="button" onClick={close}>Skip</button>
    </div>
  );
}
