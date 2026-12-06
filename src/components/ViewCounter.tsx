import { useEffect, useRef, useState } from "react";
import "./styles/ViewCounter.css";

const SESSION_KEY = "portfolio_view_counted";

/** Real visitor count from /api/views. Hides itself if the API is unavailable (e.g. local dev). Pass show={false} to count silently. */
const ViewCounter = ({ show = true }: { show?: boolean }) => {
  const [target, setTarget] = useState<number | null>(null);
  const [shown, setShown] = useState(0);
  const rafRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    const alreadyCounted = sessionStorage.getItem(SESSION_KEY) === "1";
    fetch("/api/views", { method: alreadyCounted ? "GET" : "POST" })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data: { count?: number }) => {
        if (cancelled || typeof data.count !== "number") return;
        sessionStorage.setItem(SESSION_KEY, "1");
        setTarget(data.count);
      })
      .catch(() => {
        // local dev has no /api, so show a sample number to preview the styling (stripped from production builds)
        if (import.meta.env.DEV && !cancelled) setTarget(1284);
      });
    return () => { cancelled = true; };
  }, []);

  // count-up animation (instant for reduced motion)
  useEffect(() => {
    if (target === null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(target); return; }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 1400);
      setShown(Math.round((1 - Math.pow(1 - t, 3)) * target));
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target]);

  // `show={false}` keeps counting visits in the background without rendering the section
  if (!show || target === null) return null;
  return (
    <section className="visitors-section section-container" id="visitors" aria-label="Visitor count">
      <div className="visitors-card">
        <p className="visitors-eyebrow">
          <span className="view-counter-dot" aria-hidden="true" /> Live visitors
        </p>
        <p className="visitors-number" aria-label={`${target.toLocaleString()} visitors so far`}>
          {shown.toLocaleString()}
        </p>
        <p className="visitors-caption">people have visited this portfolio</p>
      </div>
    </section>
  );
};

export default ViewCounter;
