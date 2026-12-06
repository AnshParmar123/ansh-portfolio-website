import { useEffect, useMemo, useRef, useState } from "react";
import "./styles/Loading.css";
import { useLoading } from "../context/loadingContext";

/**
 * Liquid loader — same flowing lime/pink/violet language as the page background.
 * A big name rises in, a counter climbs, then a circular "hole" opens from the centre
 * and the live page is revealed through it.
 *
 * Readiness is the page's real state (document load + fonts), not the old character-model
 * progress signal (that model is no longer mounted, which used to force an 8s fallback wait).
 */

const VISITED_KEY = "portfolio_visited";
const repeat =
  typeof window !== "undefined" && window.sessionStorage.getItem(VISITED_KEY) === "1";

const MIN_SHOW = repeat ? 1200 : 4200; // minimum time the loader is on screen
const MAX_WAIT = repeat ? 2500 : 6500; // never hold longer than this
const FLASH = repeat ? 200 : 700; // "100%" beat before the reveal
const REVEAL = 1300; // hole-opening animation
const NAME = "ANSH PARMAR".split("");

const pageReady = () =>
  new Promise<void>((resolve) => {
    const fonts = (document as Document & { fonts?: { ready: Promise<unknown> } }).fonts?.ready;
    const load = new Promise<void>((r) =>
      document.readyState === "complete" ? r() : addEventListener("load", () => r(), { once: true })
    );
    Promise.all([load, fonts ?? Promise.resolve()]).then(() => resolve());
  });

type Phase = "charging" | "flash" | "reveal";

const Loading = ({ percent }: { percent: number }) => {
  const { setIsLoading } = useLoading();
  const [phase, setPhase] = useState<Phase>("charging");
  const [shown, setShown] = useState(0);
  const barRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef(false);
  const readyRef = useRef(false);
  const percentRef = useRef(percent);
  percentRef.current = percent;
  const reduced = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    []
  );

  useEffect(() => {
    window.sessionStorage.setItem(VISITED_KEY, "1");
  }, []);

  // keep the page from scrolling behind the loader
  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => { html.style.overflow = prev; };
  }, []);

  useEffect(() => {
    pageReady().then(() => { readyRef.current = true; });
  }, []);

  // counter + progress bar + phase machine, all on one rAF clock
  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    let finished = false;
    const tick = (now: number) => {
      const el = now - start;
      const ready = readyRef.current || percentRef.current >= 100 || el > MAX_WAIT;
      const dur = skipRef.current ? 0 : MIN_SHOW;
      const t = Math.min(1, el / Math.max(dur, 1));
      const eased = 1 - Math.pow(1 - t, 3);
      // visual value rises with time; it holds at 99 until the page is really ready
      const value = ready && t >= 1 ? 100 : Math.min(99, Math.round(eased * 99));
      setShown(value);
      if (barRef.current) barRef.current.style.transform = `scaleX(${value / 100})`;
      if (value >= 100 && !finished) {
        finished = true;
        setPhase("flash");
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (phase === "flash") {
      const t = window.setTimeout(() => setPhase("reveal"), FLASH);
      return () => window.clearTimeout(t);
    }
    if (phase === "reveal") {
      const t = window.setTimeout(() => setIsLoading(false), reduced ? 350 : REVEAL);
      return () => window.clearTimeout(t);
    }
  }, [phase, reduced, setIsLoading]);

  const skip = () => {
    skipRef.current = true;
  };

  return (
    <div className={`ld ld-${phase}${reduced ? " ld-reduced" : ""}`} role="status" aria-live="polite" aria-label="Loading portfolio">
      <div className="ld-blobs" aria-hidden="true">
        <span className="ld-blob ld-b1" />
        <span className="ld-blob ld-b2" />
        <span className="ld-blob ld-b3" />
      </div>
      <div className="ld-grain" aria-hidden="true" />
      <div className="ld-ring" aria-hidden="true" />

      <div className="ld-top">
        <span className="ld-mark">AP<i>.</i></span>
        {phase === "charging" && (
          <button type="button" className="ld-skip" onClick={skip}>Skip</button>
        )}
      </div>

      <div className="ld-center">
        <p className="ld-eyebrow">AI / ML Engineer · Mumbai</p>
        <h1 className="ld-name" aria-label="Ansh Parmar">
          {NAME.map((ch, i) => (
            <span key={i} className="ld-letter" style={{ ["--i" as string]: i }} aria-hidden="true">
              {ch === " " ? " " : ch}
            </span>
          ))}
        </h1>
      </div>

      <div className="ld-bottom">
        <span className="ld-count" aria-hidden="true">
          {String(shown).padStart(2, "0")}<small>%</small>
        </span>
        <span className="ld-hint" aria-hidden="true">
          {phase === "charging" ? "Booting the experience" : "Ready"}
        </span>
      </div>
      <div className="ld-bar" aria-hidden="true"><div ref={barRef} className="ld-bar-fill" /></div>
    </div>
  );
};

export default Loading;
